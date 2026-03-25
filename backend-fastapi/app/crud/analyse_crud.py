from sqlmodel import Session, select
from typing import Optional, List
from datetime import datetime, timezone

from models.analyse import Analyse


def create_analyse(session: Session, site_id: int, score: int) -> Analyse:
    analyse = Analyse(
        site_id=site_id,
        score=score,
        date_analyse=datetime.now(timezone.utc)
    )
    session.add(analyse)
    session.commit()
    session.refresh(analyse)
    return analyse


def get_analyse_by_id(session: Session, analyse_id: int) -> Optional[Analyse]:
    return session.get(Analyse, analyse_id)


def get_analyses_by_site(session: Session, site_id: int) -> List[Analyse]:
    statement = select(Analyse).where(Analyse.site_id == site_id)
    return session.exec(statement).all()


def get_latest_analyse_by_site(session: Session, site_id: int) -> Optional[Analyse]:
    statement = (
        select(Analyse)
        .where(Analyse.site_id == site_id)
        .order_by(Analyse.date_analyse.desc())
        .limit(1)
    )
    return session.exec(statement).first()


def get_all_analyses(session: Session, offset: int = 0, limit: int = 100) -> List[Analyse]:
    statement = select(Analyse).offset(offset).limit(limit)
    return session.exec(statement).all()


def update_analyse_score(session: Session, analyse_id: int, new_score: int) -> Optional[Analyse]:
    analyse = session.get(Analyse, analyse_id)
    if not analyse:
        return None
    analyse.score = new_score
    session.add(analyse)
    session.commit()
    session.refresh(analyse)
    return analyse


def delete_analyse(session: Session, analyse_id: int) -> bool:
    analyse = session.get(Analyse, analyse_id)
    if not analyse:
        return False
    session.delete(analyse)
    session.commit()
    return True