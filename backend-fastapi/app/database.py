import os
from dotenv import load_dotenv
from sqlmodel import SQLModel, create_engine, Session
from crud.category_crud import create_category, get_category_by_name

load_dotenv()


DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL, echo=True)

def create_db_and_tables():
    from models import clause, analyse_request, analyse_response, analyse, category, policy, site
    import models
    SQLModel.metadata.create_all(engine)
    seed_categories()


def get_session():
    with Session(engine) as session:
        yield session

def seed_categories():
    initial_categories = [
        "E-commerce",
        "Réseaux Sociaux",
        "Actualités",
        "Outils SaaS",
        "Blog",
        "Institutionnel"
    ]

    with Session(engine) as session:
        for name in initial_categories:
            # On utilise votre fonction existante pour vérifier l'existence
            existing = get_category_by_name(session, name)
            
            if not existing:
                create_category(session, name)