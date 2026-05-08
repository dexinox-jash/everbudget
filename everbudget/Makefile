# Everbudget Makefile

.PHONY: help install dev build up down logs clean

# Default target
help:
	@echo "Everbudget - Available Commands:"
	@echo "  make install    - Install all dependencies"
	@echo "  make dev        - Start development environment"
	@echo "  make build      - Build production images"
	@echo "  make up         - Start all services"
	@echo "  make down       - Stop all services"
	@echo "  make logs       - View logs"
	@echo "  make clean      - Remove containers and volumes"
	@echo "  make test       - Run tests"
	@echo "  make lint       - Run linter"

# Install dependencies
install:
	cd client && npm install
	cd server && npm install

# Development mode
dev:
	docker-compose up

# Build production images
build:
	docker-compose -f docker-compose.yml build

# Start services
up:
	docker-compose up -d

# Stop services
down:
	docker-compose down

# View logs
logs:
	docker-compose logs -f

# Clean up
clean:
	docker-compose down -v
	docker system prune -f

# Run tests
test:
	cd client && npm test
	cd server && npm test

# Run linter
lint:
	cd client && npm run lint
	cd server && npm run lint

# Database migrations
migrate:
	docker-compose exec server npx prisma migrate dev

# Database seed
seed:
	docker-compose exec server npx prisma db seed
