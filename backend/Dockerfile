# backend/Dockerfile
FROM python:3.12-slim

WORKDIR /app/backend

# Install system dependencies if needed
RUN apt-get update && apt-get install -y sqlite3 && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
# Create a requirements.txt with: flask, flask-cors
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5055

# CMD ["python", "main.py"]
# backend/Dockerfile (modified CMD)
# CMD ["gunicorn", "--bind", "0.0.0.0:5055", "main:app", "--workers", "4", "--reload"]
CMD ["python", "-m", "flask", "run", "--port", "5055", "--no-reload", "--no-debugger"] 
# python '-m' 'flask' 'run' '--port' '5055' '--no-reload' '--no-debugger'  