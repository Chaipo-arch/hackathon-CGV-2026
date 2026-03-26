from sqlmodel import Session, select
from typing import Optional, List
from models.site import Site

def create_site(
    session: Session,
    url_policies: str,
    name: str,
    category_id: int
) -> Site:
    existing_site = session.query(Site).filter(Site.url_policies == url_policies).first()
    if existing_site:
        return existing_site
    site = Site(url_policies=url_policies, name=name, category_id=category_id)
    session.add(site)
    session.commit()
    session.refresh(site)
    return site


def get_site_by_id(session: Session, site_id: int) -> Optional[Site]:
    return session.get(Site, site_id)


def get_site_by_url(session: Session, url: str) -> Optional[Site]:
    statement = select(Site).where(Site.url_policies == url)
    return session.exec(statement).first()


def get_sites_by_category(session: Session, category_id: int) -> List[Site]:
    statement = select(Site).where(Site.category_id == category_id)
    return session.exec(statement).all()


def get_all_sites(session: Session) -> List[Site]:
    return session.exec(select(Site)).all()


def update_site(
    session: Session,
    site_id: int,
    name: Optional[str] = None,
    url_policies: Optional[str] = None,
    category_id: Optional[int] = None
) -> Optional[Site]:
    site = session.get(Site, site_id)
    if not site:
        return None
    if name is not None:
        site.name = name
    if url_policies is not None:
        site.url_policies = url_policies
    if category_id is not None:
        site.category_id = category_id
    session.add(site)
    session.commit()
    session.refresh(site)
    return site


def delete_site(session: Session, site_id: int) -> bool:
    site = session.get(Site, site_id)
    if not site:
        return False
    session.delete(site)
    session.commit()
    return True