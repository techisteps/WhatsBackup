docker compose down


docker compose up --remove-orphans --watch --build


fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression


uv venv .venv


---- docker compose attach ubuntu-shell /bin/bash


-=-=-=-=-=-=-


## Build the Docker image
```bash
# docker compose -f .\docker-compose-test.yml build
docker compose -f .\docker-compose-test.yml up -d --build
```
## Connet to the container in one powershell window to start frontend
```bash
docker exec -it ubuntu-container bash

# Inside container run below commands
cd frontend
npm run dev
```

## Connet to the container in another powershell window to start backend
```bash
docker exec -it ubuntu-container bash

# Inside container run below commands
cd backend
source .venv/bin/activate
python /app/backend/main.py
```

## Stop the container and remove any orphaned volumes
```bash
docker compose -f .\docker-compose-test.yml down --remove-orphans
```