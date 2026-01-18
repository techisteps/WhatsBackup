import os
import shutil
import hashlib
import zipfile
import sqlite3
import re
import time
from pathlib import Path

# Folder Configuration
BASE_DIR = Path(".")
INBOX, PROCESS, ARCHIVE, MEDIA_ROOT, DB_DIR = [BASE_DIR / d for d in ["inbox", "process", "archive", "media", "db"]]
METASTORE_PATH = DB_DIR / "metastore.sqlite"

for d in [PROCESS, ARCHIVE, MEDIA_ROOT, DB_DIR]: d.mkdir(exist_ok=True)

def safe_move(src, dst, retries=5, delay=1):
    """Retries moving to handle background Windows locks."""
    for i in range(retries):
        try:
            shutil.move(str(src), str(dst))
            return
        except PermissionError:
            if i < retries - 1: time.sleep(delay)
            else: raise

def get_file_md5(file_path):
    hash_md5 = hashlib.md5()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            hash_md5.update(chunk)
    return hash_md5.hexdigest()

def setup_metastore():
    print("Setting up metastore...")
    with sqlite3.connect(METASTORE_PATH) as conn:
        conn.execute('''CREATE TABLE IF NOT EXISTS chats_files (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        file_name TEXT, hash TEXT, process_ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')

def ingest_to_sqlite(zip_path, file_hash):
    db_path = DB_DIR / f"{file_hash}.sqlite"
    
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(PROCESS)
        all_members = zip_ref.namelist()
    
    # FIX: Get the first string from the list of txt files
    txt_files = [
    f for f in all_members 
    # if f.lower().endswith('.txt') and f.lower().startswith('WhatsApp Chat with')
    if f.lower().endswith('.txt')
]

    print(f"Found txt files: {txt_files}")
    if not txt_files:
        raise ValueError("No valid chat txt file found in the zip.")

    if txt_files:
        chat_filename = txt_files[0]  # Access the string in the list
        chat_txt_path = PROCESS / chat_filename

        print(f"Processing: {chat_txt_path}")
        
        with sqlite3.connect(db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp TEXT, sender TEXT, content TEXT)')
            
            # Robust patterns for multiline and system messages
            pattern_full = r'^(\d{1,2}/\d{1,2}/\d{2,4},?\s\d{1,2}:\d{2})\s-\s([^:]+):\s(.*)$'
            pattern_sys  = r'^(\d{1,2}/\d{1,2}/\d{2,4},?\s\d{1,2}:\d{2})\s-\s(.*)$'
            
            last_row_id = None
            with open(chat_txt_path, 'r', encoding='utf-8') as f:
                for line in f:
                    # line = line.strip()
                    if not line: continue
                    
                    m_full = re.match(pattern_full, line)
                    if m_full:
                        cursor.execute("INSERT INTO messages (timestamp, sender, content) VALUES (?, ?, ?)", m_full.groups())
                        last_row_id = cursor.lastrowid
                        continue
                    
                    m_sys = re.match(pattern_sys, line)
                    if m_sys:
                        ts, content = m_sys.groups()
                        cursor.execute("INSERT INTO messages (timestamp, sender, content) VALUES (?, ?, ?)", (ts, None, content))
                        last_row_id = cursor.lastrowid
                        continue
                    
                    # Multiline support
                    if last_row_id:
                        cursor.execute("UPDATE messages SET content = content || '\n' || ? WHERE id = ?", (line, last_row_id))

    # Organized Media & Cleanup
    for item in all_members:
        file_proc = PROCESS / item
        if file_proc.exists():
            if file_proc.is_dir():
                shutil.rmtree(file_proc)
            elif not item.lower().endswith('.txt') and not item.lower().startswith('Whatsapp Chat with '):
                dest = MEDIA_ROOT / file_proc.name
                if dest.exists(): os.remove(file_proc)
                else: safe_move(file_proc, dest)
            else:
                os.remove(file_proc)

if __name__ == "__main__":
    setup_metastore()
    for zip_file in sorted(list(INBOX.glob("*.zip"))):
        current_hash = get_file_md5(zip_file)
        
        with sqlite3.connect(METASTORE_PATH) as conn:
            exists = conn.execute("SELECT 1 FROM chats_files WHERE file_name=? AND hash=?", (zip_file.name, current_hash)).fetchone()
        
        if exists:
            print(f"Skipping already processed file: {zip_file.name}")
            safe_move(zip_file, ARCHIVE / zip_file.name)
            continue

        target = PROCESS / zip_file.name
        safe_move(zip_file, target)
        
        try:
            ingest_to_sqlite(target, current_hash)
            with sqlite3.connect(METASTORE_PATH) as conn:
                conn.execute("INSERT INTO chats_files (file_name, hash) VALUES (?, ?)", (zip_file.name, current_hash))
            safe_move(target, ARCHIVE / zip_file.name)
            print(f"Successfully processed: {zip_file.name}")
        except Exception as e:
            print(f"Error processing {zip_file.name}: {e}")
