# NOODO V1 — Gestion Financière Simple (PWA)

Plateforme web de gestion financière déclarative pour femmes commerçantes, entrepreneures (modèle QUALISER) et au foyer au Burkina Faso.

## Architecture
- `noodo-backend/` : API REST Java 17+ / Spring Boot 3 + PostgreSQL
- `noodo-frontend/` : Application Web PWA Angular
- `docs/` : Contrat d'API et documentation technique

## Démarrage rapide (Local)

### 1. Lancer la base de données PostgreSQL
```bash
docker-compose up -d
```

### 2. Lancer le Backend (Spring Boot)
```bash
cd noodo-backend
./mvnw spring-boot:run
```
*Documentation Swagger disponible sur : `http://localhost:8080/swagger-ui.html`*

### 3. Lancer le Frontend (Angular)
```bash
cd noodo-frontend
npm install
ng serve
```
*Application accessible sur : `http://localhost:4200`*
