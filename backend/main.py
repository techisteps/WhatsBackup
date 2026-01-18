import os
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS

import os
import debugpy

from api.health import health_check
from api.get_chat_list import get_chat_list

import logging
logging.basicConfig(
    level=logging.DEBUG,
    format='[%(asctime)s] %(levelname)s in %(module)s: %(message)s'
)
logger = logging.getLogger(__name__)


app = Flask(__name__)
app.debug = True
CORS(app)  # Enable CORS for frontend access on port 5050

app.logger.setLevel(logging.DEBUG) 

# Path where SQLite files are mounted via Docker volumes
DB_FOLDER = os.path.join(os.getcwd(), 'db')

def get_db_connection(db_name): 
    """Creates a connection to a specific sqlite database file."""
    db_path = os.path.join(DB_FOLDER, f"{db_name}.sqlite")
    
    if not os.path.exists(db_path):
        return None
    
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row  # Enables access by column name
    return conn

@app.route('/api/chat_list', methods=['GET'])
# @cache.uncached()
def chat_list():
    """
    Fetch list of chats available.
    Example: GET /api/chat_list
    """
    logger.debug(f"DEBUG: Fetching /chat_list at {os.path.getmtime(os.path.join(DB_FOLDER, 'metastore.sqlite'))}")
    return get_chat_list()


@app.route('/api/messages/<db_hash>', methods=['GET'])
def get_messages(db_hash):
    """
    Fetch messages for a specific 'hash' (the filename).
    Example: GET /api/messages/634367045c8801db5abcd998c7fff565
    """
    conn = get_db_connection(db_hash)
    
    if conn is None:
        return jsonify({"error": f"Database {db_hash} not found"}), 404

    try:
        # Adjust the table name and columns based on your actual SQLite schema
        cursor = conn.cursor()
        query = "SELECT id, timestamp, sender, content from messages ORDER by id ASC"
        cursor.execute(query)
        
        rows = cursor.fetchall()
        messages = [dict(row) for row in rows]
        
        return jsonify({
            "hash": db_hash,
            "count": len(messages),
            "messages": messages
        })
    except sqlite3.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@app.route('/health', methods=['GET'])
def health():
    return health_check()
    # return jsonify({"status": "healthy", "port": 5055}), 200

@app.route('/ingest', methods=['GET'])
def route_ingest():
    try:
        import runpy
        logger.debug(f"DEBUG: Ingestion process started via /ingest endpoint.")
        result = runpy.run_module("utils.utils_ingestions", run_name="__main__")    
        # logger.debug(f"DEBUG: Ingestion result: {result}")
        return jsonify({"status": "Ingestion Complete"}), 200
    except Exception as e:
        logger.error(f"ERROR: Ingestion failed: {e}")
        return jsonify({"error": str(e)}), 500


@app.after_request
def add_header(response):
    """
    Force non-cached responses for all endpoints.
    """
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate, public, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    logger.debug(f"DEBUG: Force non-cached responses for all endpoints.")
    return response

if __name__ == '__main__':
    # Only start debugger in the parent process to avoid port conflicts during hot-reload
    if os.environ.get('DEBUG_MODE') == 'true' and os.environ.get('WERKZEUG_RUN_MAIN') != 'true':
        import debugpy
        debugpy.listen(("0.0.0.0", 5678))
        print("?? Debugger listening on 5678")
        # Optional: debugpy.wait_for_client() 
    
    # use_reloader=False is REQUIRED for debugpy to work reliably
    app.run(host='0.0.0.0', port=5055, debug=True, use_reloader=True)

