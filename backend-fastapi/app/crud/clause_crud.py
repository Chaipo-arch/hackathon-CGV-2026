from sqlmodel import Session, select
from typing import Optional, List
from models.clause import Clause, ClauseType


def create_clause(
    session: Session,
    analyse_id: int,
    type: ClauseType,  # typage correct
    content: str,
    severity: str,
    score_impact: int
) -> Clause:
    clause = Clause(
        analyse_id=analyse_id,
        type=type,
        content=content,
        severity=severity,
        score_impact=score_impact
    )
    session.add(clause)
    session.commit()
    session.refresh(clause)
    return clause


def get_clause_by_id(session: Session, clause_id: int) -> Optional[Clause]:
    return session.get(Clause, clause_id)


def get_clauses_by_analyse(session: Session, analyse_id: int) -> List[Clause]:
    statement = select(Clause).where(Clause.analyse_id == analyse_id)
    return session.exec(statement).all()


def get_clauses_by_severity(session: Session, analyse_id: int, severity: str) -> List[Clause]:
    statement = select(Clause).where(
        Clause.analyse_id == analyse_id,
        Clause.severity == severity
    )
    return session.exec(statement).all()

def get_all_clauses(session: Session) -> List[Clause]:
    return session.exec(select(Clause)).all()

def delete_clauses_by_analyse(session: Session, analyse_id: int) -> int:
    clauses = get_clauses_by_analyse(session, analyse_id)
    for clause in clauses:
        session.delete(clause)
    session.commit()
    return len(clauses)


def delete_clause(session: Session, clause_id: int) -> bool:
    clause = session.get(Clause, clause_id)
    if not clause:
        return False
    session.delete(clause)
    session.commit()
    return True