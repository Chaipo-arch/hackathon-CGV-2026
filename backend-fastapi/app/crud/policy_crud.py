from sqlmodel import Session, select
from typing import Optional, List
from models.policy import Policy


def create_policy(session: Session, analyse_id: int, raw_text: str) -> Policy:
    policy = Policy(analyse_id=analyse_id, raw_text=raw_text)
    session.add(policy)
    session.commit()
    session.refresh(policy)
    return policy


def get_policy_by_id(session: Session, policy_id: int) -> Optional[Policy]:
    return session.get(Policy, policy_id)


def get_policy_by_analyse(session: Session, analyse_id: int) -> Optional[Policy]:
    statement = select(Policy).where(Policy.analyse_id == analyse_id)
    return session.exec(statement).first()

def get_all_policies(session: Session) -> List[Policy]:
    return session.exec(select(Policy)).all()

def update_policy_text(session: Session, policy_id: int, raw_text: str) -> Optional[Policy]:
    policy = session.get(Policy, policy_id)
    if not policy:
        return None
    policy.raw_text = raw_text
    session.add(policy)
    session.commit()
    session.refresh(policy)
    return policy


def delete_policy(session: Session, policy_id: int) -> bool:
    policy = session.get(Policy, policy_id)
    if not policy:
        return False
    session.delete(policy)
    session.commit()
    return True