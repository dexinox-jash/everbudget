# Development Dockerfile for React client
FROM node:20-alpine

# Install dependencies for hot reload
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose port
EXPOSE 5173

# Set environment variables
ENV VITE_API_URL=http://localhost:3001/api
ENV CHOKIDAR_USEPOLLING=true

# Start development server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
