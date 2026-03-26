# 🛡️ CGV Guard

> Analysez automatiquement les Conditions Générales de Vente et protégez vos droits numériques.

**CGV Guard** est une plateforme complète composée d'une extension Chrome, d'un backend API et d'une plateforme web permettant d'analyser, scorer et historiser les CGV des sites web en temps réel.

---

## 👥 Équipe

| Membre | Rôle |
|---|---|
| Ahmed | Backend |
| Dylan | Backend |
| Christophe | Frontend |
| Yann | Frontend |
| Yoann | Frontend & Extension Chrome |

---

## 🏗️ Architecture

```
hackathon/
├── backend-fastapi/     ← API Python FastAPI + IA Claude
├── extension/           ← Extension Chrome (Manifest V3)
├── frontend/            ← Plateforme web React + Vite
├── docker/              ← Dockerfiles & config Nginx
├── docker-compose.yml   ← Orchestration des services
└── seed.sql             ← Données initiales BDD
```

### Flux de données

```
Utilisateur
    │
    │ Visite une page avec CGV
    ▼
Extension Chrome  ──── POST /analyze ────▶  Backend API
    │                                            │
    │ Affiche résumé                        Analyse NLP (Claude)
    │ dans le popup                              │
    │                                       Stocke en BDD
    │                                            │
    ◀──────────── Résultat JSON ─────────────────

Utilisateur
    │
    │ Clique "Voir l'historique"
    ▼
Plateforme Web  ──── GET /sites ────▶  Backend API
                                            │
                                       Lit la BDD
                                            │
               ◀──── Liste + scores ────────
```

---

## 🚀 Installation & Démarrage

### Prérequis

- Docker & Docker Compose
- Node.js ≥ 18
- Python ≥ 3.11
- Chrome (pour l'extension)

### 1. Cloner le projet

```bash
git clone https://github.com/votre-repo/hackathon.git
cd hackathon
```

### 2. Configuration des variables d'environnement

```bash
cp .env.example .env
```

Remplissez le fichier `.env` :

```env
ANTHROPIC_API_KEY=sk-ant-...
DATABASE_URL=postgresql://cgvguard:password@localhost:5432/cgvguard
POSTGRES_USER=cgvguard
POSTGRES_PASSWORD=password
POSTGRES_DB=cgvguard
```

### 3. Lancer avec Docker (recommandé)

```bash
docker-compose up --build
```

Les services seront disponibles sur :

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

### 4. Lancer en mode développement

**Backend :**
```bash
cd backend-fastapi
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend :**
```bash
cd frontend
npm install
npm run dev
```

---

## 🔌 Extension Chrome

### Installation

1. Ouvre Chrome et va sur `chrome://extensions/`
2. Active le **Mode développeur** (toggle en haut à droite)
3. Clique sur **"Charger l'extension non empaquetée"**
4. Sélectionne le dossier `extension/`

### Fonctionnalités

- ✅ Détection automatique des CGV sur la page visitée
- ✅ Analyse via URL ou upload de fichier (.txt / .pdf)
- ✅ Affichage du score et des clauses dans le popup
- ✅ Redirection vers la plateforme web pour le détail complet

---

## 🌐 Plateforme Web

### Pages disponibles

| Route | Description |
|---|---|
| `/dashboard` | Liste de tous les sites analysés avec scores |
| `/sites/:id` | Détail d'un site (clauses, score, historique) |
| `/compare` | Comparateur côte à côte de 2 sites |

### Stack technique

- React + Vite
- React Router v7
- CSS Variables (design system dark pro)
- Responsive Desktop & Mobile

---

## ⚙️ Backend API

### Stack technique

- FastAPI (Python)
- SQLModel + PostgreSQL
- LangChain + Claude (Anthropic) pour l'analyse NLP
- Pydantic pour la validation des données

### Endpoints principaux

| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Statut de l'API |
| `POST` | `/analyze/url` | Analyser une URL de CGV |
| `POST` | `/analyze/upload` | Analyser un fichier .txt ou .pdf |
| `GET` | `/sites` | Liste des sites analysés |
| `GET` | `/sites/:id` | Détail d'un site |
| `GET` | `/sites/:id/history` | Historique des analyses |
| `GET` | `/sites/:id/score` | Score et détail par catégorie |

### Format de réponse NLP

```json
{
  "site": "amazon.fr",
  "analyzed_at": "2026-03-25T10:30:00Z",
  "clauses": [
    {
      "type": "personal_data",
      "content": "Amazon collecte vos données de navigation et d'achat.",
      "severity": "high",
      "score_impact": -20
    }
  ],
  "global_score": 42,
  "rating": "red"
}
```

### Types de clauses

| Type | Description |
|---|---|
| `personal_data` | Collecte et usage des données personnelles |
| `third_party` | Revente ou partage avec des tiers |
| `abusive` | Clauses potentiellement abusives |
| `retention` | Durée de conservation des données |
| `recourse` | Droits de recours et de rétractation |

### Système de scoring

| Sévérité | Impact | Description |
|---|---|---|
| `high` | -20 pts | Clause préoccupante |
| `medium` | -10 pts | Clause à surveiller |
| `low` | -3 pts | Clause standard |

**Score final** = 100 + somme des impacts

| Rating | Seuil |
|---|---|
| 🟢 `green` | score ≥ 75 |
| 🟠 `orange` | 50 ≤ score < 75 |
| 🔴 `red` | score < 50 |

---

## 🗄️ Base de données

### Schéma principal

```
Site ──── 1-n ──── Analyse ──── 1-n ──── Clause
                      │
                     1-1
                      │
                   Policy (texte brut CGV)
```

### Initialisation

```bash
# Via Docker (automatique au démarrage)
docker-compose up

# Manuellement
psql -U cgvguard -d cgvguard -f seed.sql
```

---

## 🐳 Docker

### Services

| Service | Image | Port |
|---|---|---|
| `frontend` | Node 18 Alpine | 3000 |
| `backend` | Python 3.11 | 8000 |
| `db` | PostgreSQL 15 | 5432 |
| `nginx` | Nginx Alpine | 80 |

### Commandes utiles

```bash
# Démarrer tous les services
docker-compose up --build

# Voir les logs
docker-compose logs -f backend

# Redémarrer un service
docker-compose restart backend

# Arrêter tout
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

---

## 🌿 Branches Git

| Branche | Description |
|---|---|
| `main` | Branche principale stable |
| `frontendyo` | Frontend & Extension Chrome (Yoann) |

### Workflow

```bash
# Récupérer les dernières modifications
git pull origin main

# Travailler sur sa branche
git checkout frontendyo
git add .
git commit -m "feat: description de la modification"
git push
```

---

## 📁 Structure détaillée

### Backend (`backend-fastapi/app/`)

```
app/
├── main.py           ← Point d'entrée FastAPI, CORS, middleware
├── database.py       ← Connexion PostgreSQL, engine SQLModel
├── models/           ← Modèles SQLModel (tables BDD)
│   ├── site.py
│   ├── analyse.py
│   ├── clause.py
│   ├── policy.py
│   └── category.py
├── crud/             ← Opérations BDD (Create, Read, Update, Delete)
├── routers/          ← Routes FastAPI
│   └── analysis.py
└── services/
    └── ai_service.py ← Intégration LangChain + Claude
```

### Frontend (`frontend/app/`)

```
app/
├── app.css           ← Design system (tokens, composants CSS)
├── root.tsx          ← Layout racine React Router
├── routes.ts         ← Définition des routes
├── routes/           ← Pages de l'application
│   ├── Dashboard.jsx
│   ├── SiteDetail.jsx
│   └── Compare.jsx
├── components/       ← Composants réutilisables
│   ├── Layout.jsx
│   ├── Header.jsx
│   ├── Footer.jsx
│   ├── Navbar.jsx
│   └── Breadcrumb.jsx
├── services/
│   └── api.js        ← Appels API backend
└── data/
    └── mockData.js   ← Données mockées (dev)
```

### Extension (`extension/`)

```
extension/
├── manifest.json     ← Configuration Manifest V3
├── popup.html        ← Interface de la popup
├── popup.css         ← Styles
├── popup.js          ← Logique + appels API
├── mockData.js       ← Données mockées (dev)
├── content.js        ← Détection automatique des CGV
├── background.js     ← Service worker (badge)
└── icons/            ← Icônes 16/32/48/128px
```

---

## 📋 Checkpoints Hackathon

| Checkpoint | Heure | Objectif |
|---|---|---|
| CP1 | Jour 1 — 12h | Architecture + BDD + Wireframes + Backlog |
| CP2 | Jour 1 — 17h | Fondations techniques (popup visible, BDD connectée, page liste) |
| CP3 | Jour 2 — 17h | Flux end-to-end réel (extension → backend → affichage) |
| CP4 | Jour 3 — 12h | Feature complete (historique, scoring, comparateur) |

---

## 🔒 Sécurité

- Les clés API ne doivent **jamais** être committées — utiliser `.env`
- Le fichier `.env` est dans `.gitignore`
- Un fichier `.env.example` est fourni comme modèle

---

*CGV Guard — Hackathon 2026*
