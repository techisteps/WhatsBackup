import os
import sqlite3

DB_FOLDER = os.path.join(os.getcwd(), 'db')
def get_db_connection(db_name): 
    """Creates a connection to a specific sqlite database file."""
    db_path = os.path.join(DB_FOLDER, f"{db_name}.sqlite")
    
    if not os.path.exists(db_path):
        return None
    
    # conn = sqlite3.connect(db_path)
    conn = sqlite3.connect(db_path, isolation_level=None, check_same_thread=False)
    conn.row_factory = sqlite3.Row  # Enables access by column name
    return conn