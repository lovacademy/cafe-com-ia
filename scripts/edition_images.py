"""Shared daily-image contract; use email-compatible PNG fallback for legacy/missing assets."""
import re
from urllib.parse import urlsplit, urljoin

LABELS={"chatgpt":"ChatGPT","claude":"Claude","lovable":"Lovable","codex":"Codex","gemini":"Gemini","desenvolvimento":"Desenvolvimento","automacao":"Automação","ferramentas":"Ferramentas"}
LOCAL=re.compile(r"^/news/dose-(chatgpt|claude|lovable|codex|gemini|desenvolvimento|automacao|ferramentas)\.png$")
UNSUPPORTED=re.compile(r"\.(svgz?|avif|webp|heic|heif|bmp|tiff?)$",re.I)

def edition_image(item, site):
    topic=item.get("topic") or item["slug"].split("-")[0]
    if topic not in LABELS: topic="ferramentas"
    fallback="/news/dose-"+topic+".png"
    alt="Ilustração editorial sobre "+LABELS[topic]
    raw=item.get("image_url")
    if isinstance(raw,str):
        if LOCAL.fullmatch(raw):
            return urljoin(site+"/",raw),item.get("image_alt") or alt
        try:
            u=urlsplit(raw)
            if u.scheme=="https" and u.hostname and not u.username and not u.password and not UNSUPPORTED.search(u.path):
                return raw,item.get("image_alt") or item["title"]
        except ValueError:
            pass
    return urljoin(site+"/",fallback),alt

def publication_image(item, site):
    """Return only the publication's explicit image, never an editorial fallback."""
    raw=item.get("image_url")
    if not isinstance(raw,str) or not raw.strip():
        return None, None
    raw=raw.strip()
    if any(c.isspace() or ord(c)<32 for c in raw) or "\\" in raw:
        return None, None
    try:
        if raw.startswith("/") and not raw.startswith("//"):
            raw=urljoin(site+"/",raw)
        u=urlsplit(raw)
        if u.scheme=="https" and u.hostname and not u.username and not u.password:
            return raw,item.get("image_alt") or item["title"]
    except ValueError:
        pass
    return None,None
