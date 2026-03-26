import urllib.parse
import requests
from bs4 import BeautifulSoup

def extraire_domaine(url):
    """Extrait le hostname d'une URL."""
    parsed_url = urllib.parse.urlparse(url)
    domaine = parsed_url.netloc
    # Optionnel : enlever le 'www.' si présent
    if domaine.startswith("www."):
        domaine = domaine[4:]
    return domaine

def recuperer_nom_site(domaine):
    """Tente de récupérer le nom du site via sa balise <title>."""
    url = f"https://{domaine}"
    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # On cherche d'abord le titre de la page
        if soup.title and soup.title.string:
            nom = soup.title.string.strip()
            # On nettoie souvent car les titres sont longs (ex: "Accueil - MonSite")
            return nom.split(' - ')[0].split(' | ')[0]
        
        return domaine.capitalize()
    except Exception as e:
        return f"Erreur : Impossible de joindre le site ({e})"

