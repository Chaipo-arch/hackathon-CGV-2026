from sqlmodel import Session, select
from typing import Optional, List
from models.category import Category


def create_category(session: Session, name: str) -> Category:
    category = Category(name=name)
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


def get_category_by_id(session: Session, category_id: int) -> Optional[Category]:
    return session.get(Category, category_id)


def get_category_by_name(session: Session, name: str) -> Optional[Category]:
    statement = select(Category).where(Category.name == name)
    return session.exec(statement).first()


def get_all_categories(session: Session) -> List[Category]:
    return session.exec(select(Category)).all()


def update_category(session: Session, category_id: int, name: str) -> Optional[Category]:
    category = session.get(Category, category_id)
    if not category:
        return None
    category.name = name
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


def delete_category(session: Session, category_id: int) -> bool:
    category = session.get(Category, category_id)
    if not category:
        return False
    session.delete(category)
    session.commit()
    return True