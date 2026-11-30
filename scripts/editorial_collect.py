"""Read-only editorial pilot. No database, AI calls, credentials or publishing."""
import argparse
import concurrent.futures
import hashlib
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode, urljoin

MAX_BYTES = 2 * 1024 * 1024
MAX_ITEMS = 30

class Plain(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
    def handle_data(self, data):
        self.parts.append(data)

def clean(value, limit):
    parser = Plain()
    parser.feed(value or "")
    return re.sub(r"\s+", " ", unescape(" ".join(parser.parts))).strip()[:limit]

def canonical(raw, base):
    try:
        u = urlsplit(urljoin(base, raw or ""))
        if u.scheme != "https" or not u.hostname or u.username or u.password:
            return None
        query = [(k, v) for k,v in parse_qsl(u.query, keep_blank_values=True)
                 if not k.lower().startswith("utm_") and k.lower() not in ("fbclid","gclid","ref")]
        return urlunsplit((u.scheme, u.netloc.lower(), u.path or "/", urlencode(sorted(query)), ""))
    except ValueError:
        return None

def date(value):
    if not value:
        return None
    for fmt in (lambda v: datetime.strptime(v,"%Y-%m-%dT%H:%M:%S%z"),
                lambda v: datetime.strptime(v,"%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc),
                parsedate_to_datetime):
        try:
            d = fmt(value.strip())
            return d.astimezone(timezone.utc) if d.tzinfo else None
        except (ValueError, TypeError, OverflowError):
            pass
    return None

def local(tag):
    return tag.rsplit("}",1)[-1]

def field(node, names):
    for name in names:
        for el in node:
            if local(el.tag) == name:
                return "".join(el.itertext())
    return ""

def parse_feed(data, source, now, hours):
    if re.search(br"<!\s*(?:DOCTYPE|ENTITY)",data,re.I) or len(data)>MAX_BYTES:
        raise ValueError("unsafe or oversized XML")
    root = ET.fromstring(data)
    out = []
    for item in [el for el in root.iter() if local(el.tag) in ("item","entry")][:MAX_ITEMS]:
        title = clean(field(item,("title",)), 300)
        link = ""
        for el in item:
            if local(el.tag) == "link":
                if el.get("rel","alternate") == "alternate":
                    link = el.get("href") or el.text or ""
                    if link:
                        break
        url = canonical(link,source["url"]) if link else None
        published = date(field(item,("published","pubDate","date")))
        # Never treat a missing or changed timestamp as a new event.
        if not title or not url or not published or not now-timedelta(hours=hours)<=published<=now:
            continue
        out.append({"source_id":source["id"],"source_name":source["name"],"tier":source["tier"],
                    "topic_hint":source["topic"],"source_url":url,"title":title,
                    "source_excerpt":clean(field(item,("summary","description","content")),700),
                    "source_published_at":published.isoformat(),
                    "candidate_key":hashlib.sha256(url.encode("utf-8")).hexdigest()})
    return out

def collect(source, now, hours):
    try:
        req=urllib.request.Request(source["feed"],headers={"User-Agent":"CafeComIA-EditorialPilot/1.0","Accept":"application/rss+xml, application/atom+xml, text/xml, application/xml"})
        with urllib.request.urlopen(req,timeout=12) as res:
            data=res.read(MAX_BYTES+1)
        return parse_feed(data,source,now,hours), None
    except Exception as e:
        return [], {"source_id":source["id"],"error":type(e).__name__}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--sources",default=str(Path(__file__).with_name("editorial_sources.json")))
    p.add_argument("--hours",type=int,default=48,choices=range(1,169))
    args=p.parse_args()
    sources=json.loads(Path(args.sources).read_text(encoding="utf-8"))["sources"]
    feeds=[s for s in sources if s["collector"]=="rss_atom" and s["feed"]]
    now=datetime.now(timezone.utc)
    results=[]
    errors=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for items,error in pool.map(lambda s: collect(s,now,args.hours),feeds):
            results.extend(items)
            if error:
                errors.append(error)
    seen=set()
    candidates=[]
    for item in sorted(results,key=lambda i:i["source_published_at"],reverse=True):
        if item["candidate_key"] not in seen:
            seen.add(item["candidate_key"])
            candidates.append(item)
    print(json.dumps({"mode":"preview_only","checked_at":now.isoformat(),"feeds_checked":len(feeds),"errors":errors,
        "pending_adapters":[s["id"] for s in sources if not s["feed"]],"candidates":candidates},ensure_ascii=False,indent=2))
    return 1 if len(errors)==len(feeds) or not feeds else 0

if __name__=="__main__":
    sys.exit(main())
