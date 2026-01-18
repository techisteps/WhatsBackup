# frontend/Dockerfile
FROM node:22-slim

WORKDIR /app/frontend

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy the rest of the code
COPY . .

EXPOSE 5173

# Using --host to allow access from outside the container
# CMD ["npm", "run", "dev", "--", "--port", "5173", "--host"]
CMD ["npm", "run", "dev"]
