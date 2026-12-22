.PHONY: build up down migrate test-back test-front lint audit
build:
	docker compose build
up:
	docker compose up -d
down:
	docker compose down
migrate:
	docker compose exec api python manage.py migrate
test-back:
	docker compose exec api pytest
test-front:
	docker compose exec web npm test
lint:
	docker compose exec api ruff check .
	docker compose exec web npm run lint
audit:
	docker compose exec api pip-audit -r requirements/base.txt
	docker compose exec web npm audit --audit-level=high
