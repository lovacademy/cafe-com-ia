"""Convert ambiguous numeric notation to spoken Brazilian Portuguese before paid TTS."""
import re
from num2words import num2words

MONTHS=("janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro")
DIGITS=("zero","um","dois","três","quatro","cinco","seis","sete","oito","nove")
def integer(s):
    s=str(s)
    if len(s)>1 and s.startswith("0"):return " ".join(DIGITS[int(c)] for c in s)
    return num2words(int(s),lang="pt_BR").replace("-"," ")
def number(s):
    if "," in s:
        a,b=s.split(",",1)
        return integer(a.replace(".",""))+" vírgula "+(" ".join(DIGITS[int(c)] for c in b) if b.startswith("0") else integer(b))
    if re.fullmatch(r"\d{1,3}(?:\.\d{3})+",s):return integer(s.replace(".",""))
    if "." in s:
        a,b=s.split(".",1)
        return integer(a)+" vírgula "+(" ".join(DIGITS[int(c)] for c in b) if b.startswith("0") else integer(b))
    return integer(s)
def version(s):
    parts=s.split(".")
    return " ponto ".join(integer(p) if i==0 else " ".join(DIGITS[int(c)] for c in p) for i,p in enumerate(parts))
def normalize(text):
    # Rewrite dates first, with a valid day/month and optional year.
    def date(m):
        d,mo,y=m.group(1),m.group(2),m.group(3)
        if not 1<=int(d)<=31 or not 1<=int(mo)<=12:return m.group()
        return ("primeiro" if int(d)==1 else integer(str(int(d))))+" de "+MONTHS[int(mo)-1]+(" de "+integer(y) if y else "")
    text=re.sub(r"(?<![\d/])(\d{1,2})/(\d{1,2})(?:/(\d{4}))?(?![\d/])",date,text)
    text=re.sub(r"(?<!\w)(\d{1,2}):(\d{2})(?!\d)",lambda m:integer(str(int(m[1])))+" horas"+(" e "+integer(str(int(m[2])))+" minutos" if int(m[2]) else ""),text)
    def money(m):
        unit,n,scale=m.group(1),m.group(2),m.group(3)
        currency={"R$":("real","reais"),"US$":("dólar","dólares"),"$":("dólar","dólares"),"€":("euro","euros")}[unit.upper()]
        if scale:return number(n)+" "+scale.lower()+" de "+currency[1]
        # Explicit cents for ordinary currency amounts, not decimal versions.
        if "," in n and len(n.split(",")[-1])==2:
            whole,cents=n.split(",");v=int(whole.replace(".",""));c=int(cents)
            parts=[]
            if v:parts.append(integer(str(v))+" "+currency[v!=1])
            if c:parts.append(integer(str(c))+(" centavo" if c==1 else " centavos"))
            return " e ".join(parts) or "zero "+currency[1]
        return number(n)+" "+currency[0 if n=="1" else 1]
    text=re.sub(r"(US\$|R\$|\$|€)\s*(\d+(?:[.,]\d+)*)(?:\s+(milhões|milhão|bilhões|bilhão|mil))?",money,text,flags=re.I)
    text=re.sub(r"(?<!\w)(\d+(?:[.,]\d+)*)\s*%",lambda m:number(m[1])+" por cento",text)
    # Explicit version notation and multi-dot semantic versions.
    text=re.sub(r"\b(versão\s+|version\s+|v(?=\d))(\d+(?:\.\d+)+)(?!\d|\.\d)",lambda m:("versão " if m[1].lower().startswith("v") else m[1])+version(m[2]),text,flags=re.I)
    text=re.sub(r"(?<![\d.])(\d+(?:\.\d+){2,})(?!\d|\.\d)",lambda m:version(m[1]),text)
    text=re.sub(r"(?<![\d.])(\d+\.\d{4,})(?!\d|\.\d)",lambda m:version(m[1]),text)
    text=re.sub(r"(?<!\w)(\d+)\s*([dD])\b",lambda m:integer(m[1])+" dê",text)
    text=re.sub(r"\b(\d+(?:[.,]\d+)*)\b",lambda m:number(m[1]),text)
    return " ".join(text.split())

ENTITIES=("ElevenLabs","Pillowfort","ChatGPT","Lovable","Codex","Claude","Muse","Gemini","Google","Meta","OpenAI","Anthropic","Microsoft","Apple","Runway","Perplexity","DeepSeek","Grok")
def subject(article):
    t=article.get("title","")
    # Prefer first named product in the actual article title, then summary.
    for source in (t,article.get("summary",""),article.get("slug","")):
        matches=[(source.lower().find(n.lower()),n) for n in ENTITIES if n.lower() in source.lower()]
        if matches:
            products=[m for m in matches if m[1] not in ("Google","Meta","OpenAI","Anthropic","Microsoft","Apple")]
            return min(products or matches)[1]
    return None
def named_transition(text,article,index):
    if not index:return text
    name=subject(article)
    if not name:return text
    # First sentence must identify its own named subject; no vague opening.
    first=re.split(r"[.!?](?=\s|$)",text,maxsplit=1)[0]
    if name.casefold() in first.casefold() and name.casefold() in text[:100].casefold():return text
    return f"Já sobre {name}, "+text
