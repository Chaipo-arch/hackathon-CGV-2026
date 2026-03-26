import urllib.parse
import requests
from bs4 import BeautifulSoup

def extract_domain(url):
    parsed_url = urllib.parse.urlparse(url)
    domain = parsed_url.netloc
    if domain.startswith("www."):
        domain = domain[4:]
    return domain

def get_site_name(domain):
    url = f"https://{domain}"
    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        if soup.title and soup.title.string:
            nom = soup.title.string.strip()
            return nom.split(' - ')[0].split(' | ')[0]
        
        return domain.capitalize()
    except Exception as e:
        return f"Erreur : Impossible de joindre le site ({e})"

