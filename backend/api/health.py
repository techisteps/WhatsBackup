from flask import jsonify

def health_check():
    return jsonify({"status": "healthy", "port": 5055}), 200