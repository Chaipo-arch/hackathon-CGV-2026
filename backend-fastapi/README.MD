# 🚀 Backend - Hackathon - ALT

Cette partie se concentrera sur la description de la partie Backend du Projet. Notre backend a pour rôle de recevoir les textes de CGV depuis l'extension Chrome, de les faire analyser par une Intelligence Artificielle, et de sauvegarder l'historique des analyses.

## Structure du projet 

```
backend-fastapi
├─── app # Projet Backend principal
│    ├─── crud # Fonctions utilitaires pour les requêtes SQL et la persistance des données en base.
│    ├─── models # Modèles ORM de la Base de données (Site, Analyse, Clause, etc.)
│    ├─── routers # Contrôleurs et routes de l'API (ex: l'endpoint POST /analyze)
│    └─── services # Logique métier (Scripts d'appels à l'IA et fonctions de sauvegarde en DB)
└─── .env  # Variables d'environnement (Clé API Anthropic, URL de la base de données...)
```


## Librairies Principales

### LangChain

LangChain est un framework que l'on utilise principalement pour orchestrer nos interactions avec le modèle d'Intelligence Artificielle (Claude 3 via Anthropic). Dans ce projet, il nous permet de :
    
- Construire et structurer notre Prompt Système complexe.

- Contraindre l'IA à nous répondre dans un format JSON strict.

- Parser automatiquement la réponse texte de l'IA pour la transformer en un objet Python utilisable (grâce au JsonOutputParser).

### FastAPI

FastAPI est le framework web moderne et ultra-rapide que l'on utilise pour construire notre API REST. C'est le cœur de notre serveur. Il nous permet de :

- Créer facilement les points d'entrée (endpoints) que notre extension Chrome va interroger.

- Valider automatiquement les données reçues grâce à Pydantic (vérifier que le texte des CGV est bien envoyé).

- Générer automatiquement une documentation interactive (Swagger) de notre API, très utile pour tester nos routes pendant le développement.

### SQLModel

SQLModel est la librairie (ORM) que l'on utilise pour gérer notre base de données relationnelle. Conçue par le créateur de FastAPI, elle fusionne Pydantic et SQLAlchemy. Elle nous permet de :

- Définir nos tables SQL (Sites, Analyses, Clauses) directement sous forme de classes Python lisibles.

- Créer des relations complexes entre nos tables de manière intuitive.

- Insérer, lire et mettre à jour nos données d'analyse sans avoir à écrire la moindre ligne de code SQL brut.