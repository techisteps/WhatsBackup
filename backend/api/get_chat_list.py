from api.get_db_connection import get_db_connection
from flask import jsonify
import sqlite3

def get_chat_list():
    """
    Fetch messages for a specific 'hash' (the filename).
    Example: GET /api/messages/user_123
    """
    conn = get_db_connection("metastore")
    
    if conn is None:
        return jsonify({"error": f"Database metastore.sqlite not found"}), 404

    try:
        # Adjust the table name and columns based on your actual SQLite schema
        cursor = conn.cursor()
        query = "SELECT id, file_name, hash, process_ts FROM chats_files ORDER BY process_ts ASC"
        cursor.execute(query)
        
        rows = cursor.fetchall()
        messages = [dict(row) for row in rows]

        # print(f"messages: {messages}")
        
        return jsonify({
            # "id": messages[-1]['id'] if messages else 0,
            # "hash": messages[-1]['hash'] if messages else 0,
            # "file_name": messages[-1]['file_name'] if messages else 0,
            # "process_ts": messages[-1]['process_ts'] if messages else 0,
            "count": len(messages),
            "messages": messages
        })
    except sqlite3.Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()