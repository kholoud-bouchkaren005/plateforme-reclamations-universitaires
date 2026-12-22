# Plateforme de gestion et de suivi des r?clamations universitaires

Monorepo local avec une API Django REST, une SPA React/TypeScript et PostgreSQL. Les versions et d?cisions techniques suivent le document d?architecture de r?f?rence fourni par l??quipe.

## Pr?requis

- Docker Desktop r?cent avec Docker Compose v2 ou ult?rieur
- Git

Python, Node.js et PostgreSQL sont ex?cut?s dans les conteneurs.

## D?marrage local

Depuis la racine du d?p?t, dans PowerShell :

```powershell
Copy-Item .env.example .env
```

Modifiez dans `.env` `DJANGO_SECRET_KEY` et `POSTGRES_PASSWORD` avec des valeurs locales priv?es. Puis :

```powershell
docker compose build
docker compose up -d
docker compose exec api python manage.py migrate
docker compose exec api python manage.py createsuperuser
```

Ouvrir la SPA sur http://localhost:5173, l?API sur http://localhost:8000 et Swagger local sur http://localhost:8000/api/docs/.

Arr?t : `docker compose down`. Les volumes PostgreSQL et m?dias persistent. `docker compose down -v` efface ces volumes locaux.

## Commandes utiles

```powershell
docker compose logs -f
docker compose exec api pytest
docker compose exec api ruff check .
docker compose exec api ruff format --check .
docker compose exec web npm test
docker compose exec web npm run lint
docker compose exec web npm run typecheck
docker compose exec api python manage.py spectacular --file openapi/schema.yml --validate
```

Pour travailler s?par?ment, lancer `docker compose up -d db api` ou `docker compose up -d web`. Le Frontend utilise le proxy Vite `/api`; ses tests MSW n?exigent pas l?API.

## Structure

- `backend/`: projet Django REST et sept applications sous `backend/apps/`
- `frontend/`: application React + TypeScript + Vite
- `docker-compose.yml`: trois services locaux et r?seaux `front_net` / `back_net`
- `.env.example`: mod?le sans secret r?el
- `.github/workflows/`: contr?les CI, sans d?ploiement
- `docs/`: notes maintenues avec le code

Le socle ne contient pas encore de fonctionnalit?s m?tier. Les migrations, contrat OpenAPI et types g?n?r?s sont produits au fil de l?impl?mentation des mod?les et routes.
