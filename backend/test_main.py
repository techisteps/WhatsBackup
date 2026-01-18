from api.health import health_check
from api.get_chat_list import get_chat_list
from main import app
from flask import Response

def test_health_function_directly():
    with app.app_context():
        result1, result2 = health_check()
        
        # 2. Define the expected output
        expected = {
            "port": 5055,
            "status": "healthy"
        }
        
        # 3. Assert equality
        assert result1.get_json() == expected
        assert result2 == 200


def test_get_chat_list():
    with app.app_context():
        # response: Response = app.test_client().get('/api/chat_list')
        # assert response.status_code == 200
        # data = response.get_json()
        # assert "count" in data
        # assert "messages" in data

        result = get_chat_list()
        print(result)
        # assert result.status_code == 200
        data = result.get_json()
        print(data)