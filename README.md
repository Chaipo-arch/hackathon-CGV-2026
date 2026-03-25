# 🚀 Hackathon - ALT

Les utilisateurs acceptent quotidiennement des Conditions Générales de Vente (CGV) sans les lire, méconnaissant ainsi les clauses importantes concernant :

* La collecte et l'utilisation de leurs données personnelles
* La revente de leurs informations à des tiers
* Les clauses potentiellement abusives
* Leurs droits de rétractation et de recours

---

## 🐳 Lancement avec Docker

Afin de simplifier l’installation et l’exécution du projet, celui-ci est entièrement conteneurisé avec Docker. Cela permet d’éviter toute configuration complexe sur la machine hôte.

### 📦 Prérequis

Avant de lancer le projet, il est nécessaire d’avoir installé les outils suivants :

* Docker
* Docker Compose (ou la version intégrée via la commande `docker compose`)

### Structure du projet 
```
hackathon
├─── backend-fastapi # Projet Backend
├─── docker  # Image Docker
|   ├─── frontend # image frontend
|   ├─── nginx # config nginx
|   └─── python # image backend
├─── Extension # Projet extension chrome
├─── frontend # Projet Frontend / Dashboard
├─── docker-compose.yml # fichier compose
└─── .env # variable d'environnement docker 
```
### ▶️ Démarrage du projet

Pour démarrer le projet, il suffit de cloner le dépôt puis de lancer les conteneurs Docker :

```bash
git clone <url-du-repo>
cd <nom-du-projet>
docker compose up -d
```

Cette commande va construire les images nécessaires (si besoin) puis démarrer l’ensemble des services en arrière-plan.

### 🔎 Accès à l’application

Une fois les conteneurs démarrés, l’application est accessible via :

* [http://localhost:5173](http://localhost:5173)

Tu peux également ajouter ici d’autres services si nécessaire (base de données, interface d’administration, etc.).

### 🛑 Arrêt du projet

Pour arrêter proprement les conteneurs, utilise la commande suivante :

```bash
docker compose down
```

---

## 🧱 Architecture Docker

Le projet repose sur plusieurs éléments clés :

* Un fichier `docker-compose.yml` qui définit et orchestre les différents services
* Un ou plusieurs `Dockerfile` permettant de construire les images nécessaires
* Des volumes Docker pour assurer la persistance des données (si applicable)

---

## ⚙️ Configuration

La configuration du projet peut être adaptée via :

* un fichier `.env` contenant les variables d’environnement
* ou directement dans le fichier `docker-compose.yml`

---


## 🧪 Logs et debug

Pour consulter les logs des conteneurs en temps réel, utilise :

```bash
docker compose logs -f
```

Cela permet de suivre le comportement de l’application et de diagnostiquer d’éventuels problèmes.

---

