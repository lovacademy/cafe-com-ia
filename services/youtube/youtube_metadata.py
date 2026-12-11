"""YouTube metadata derived from real scene boundaries."""
import math
import re
import datetime as dt

EPISODE_002_TITLE="Lovable muda login, Codex ganha novidades e mais | Café com IA | 08/12"
EPISODE_002_LINES={
 "lovable-muda-a-configuracao-do-login-com-apple-veja-o-que-seu-app-precisa": ["Lovable muda o","login com Apple","para novos apps"],
 "codex-facilita-a-revisao-de-alteracoes-de-codigo-sem-sair-da-conversa": ["Novidade: Codex","mostra as alterações","ao lado do chat"],
 "codex-mostra-consumo-limites-e-permissoes-em-um-so-comando": ["Codex mostra consumo,","limites e permissões","no comando /status"],
}
EPISODE_002_CHAPTERS={
 "lovable-muda-a-configuracao-do-login-com-apple-veja-o-que-seu-app-precisa":"Lovable muda login com Apple",
 "codex-agora-permite-iniciar-tarefas-na-nuvem-diretamente-pelo-terminal":"Codex: tarefas na nuvem pelo terminal",
 "a-ia-que-faz-a-voz-do-seu-video-agora-tambem-edita-a-cena":"ElevenLabs: edição de vídeo",
 "codex-facilita-a-revisao-de-alteracoes-de-codigo-sem-sair-da-conversa":"Codex: alterações ao lado do chat",
 "codex-mostra-consumo-limites-e-permissoes-em-um-so-comando":"Codex: consumo, limites e permissões",
 "meta-lanca-muse-charm-ia-de-bolso":"Meta Muse Charm",
 "crie-jogos-com-a-nova-ia-do-google-pillowfort":"Google Pillowfort",
}

PROMOTION_BLOCK = """🇧🇷 GRUPO LOVABLE BRASIL
Grupo de Networking sobre Lovable
https://link.lovacademy.com.br/grupo-lovable-brasil

Ⓜ️ GANHE 1 BILHÃO DE CRÉDITOS NO MUSE IA
Resgate o código nas Configurações dentro de 48 horas
Código: 3QGUDX
https://muse.ai/joi

☕️ CAFÉ COM IA
Seu café da manhã com uma dose de IA.
https://cafecomia.cc/

➡️ QUER DESENVOLVER UM SISTEMA OU APP?
Solicite seu orçamento:
https://orcamento.lovacademy.com.br

🩷 CRIE SUA CONTA NA LOVABLE:
Ganhe 10 créditos extras criando sua conta no link abaixo
https://link.lovacademy.com.br/lovablee

📷 SIGA A LOVACADEMY NO INSTAGRAM
Conteúdos, dicas, projetos e novidades sobre Lovable e IA
https://link.lovacademy.com.br/vmx2"""

def edition_title(edition,script,pub):
    posts={p["slug"]:p for p in edition["posts"]}
    slug=script.get("cover_slug") or script["segments"][0]["slug"]
    segment=next(s for s in script["segments"] if s["slug"]==slug)
    suffix=" | Café com IA | "+pub
    # Prefer a complete editorial headline; fall back to the approved thumbnail headline.
    choices=[posts[slug]["title"],segment.get("thumbnail_title","")]
    for candidate in choices:
        candidate=" ".join(candidate.split()).rstrip(".!?")
        if candidate and len(candidate)+len(suffix)<=100:
            return candidate+suffix
    # Keep the full headline when the date/brand suffix would make it too long.
    headline=" ".join(posts[slug]["title"].split()).rstrip(".!?")
    if len(headline)<=100:return headline
    raise ValueError("Featured headline requires a shorter complete editorial title")

def stamp(seconds):
    n=int(math.floor(seconds))
    return f"{n//60:02d}:{n%60:02d}"

def build_metadata(edition,script,timeline,duration):
    posts={p["slug"]:p for p in edition["posts"]}
    expected=["opening"]+[s["slug"] for s in script["segments"]]+["closing"]
    if [x["slug"] for x in timeline]!=expected or set(expected[1:-1])!=set(posts):
        raise ValueError("Chapter coverage mismatch")
    if abs(float(timeline[-1]["end"])-duration)>.35:raise ValueError("Chapter timeline duration mismatch")
    pub=dt.datetime.fromisoformat(edition["publish_at"]).strftime("%d/%m")
    special=edition["date"]=="2026-12-07" and set(posts)==set(EPISODE_002_CHAPTERS)
    title=edition_title(edition,script,pub)
    if not 1<=len(title)<=100:raise ValueError("YouTube title length")
    points=[(0,"Abertura")]
    for scene in timeline[1:]:
        slug=scene["slug"]
        label="Encerramento" if slug=="closing" else (EPISODE_002_CHAPTERS[slug] if special else posts[slug]["title"])
        start=int(math.floor(scene["start"]))
        if start-points[-1][0]<10:
            points[-1]=(points[-1][0],points[-1][1]+" / "+label)
        elif duration-start>=10:
            points.append((start,label))
        else:
            points[-1]=(points[-1][0],points[-1][1]+" / "+label)
    chapters="\n".join(stamp(t)+" "+label for t,label in points) if len(points)>=3 else ""
    if special:
        intro="O Lovable mudou o login com Apple para novos apps, o Codex ganhou novidades no terminal e na revisão de código, e a ElevenLabs trouxe edição de vídeo ao Flows. Conheça também o Muse Charm e o Pillowfort do Google."
    else:
        # Use the actual headlines in narration order; do not invent facts.
        headlines=[" ".join(posts[s["slug"]]["title"].split()).rstrip(".!?") for s in script["segments"]]
        intro=". ".join(headlines[:4])+"."
        if len(headlines)>4:
            intro+=" Confira também as outras novidades desta edição."
    corpus=" ".join(p["title"] for p in posts.values()).casefold()
    terms=["Lovable","Codex","ElevenLabs","Muse","Pillowfort","ChatGPT","Claude","Gemini","Grok","Antigravity","NanoBanana","OpenAI","Google","Meta","xAI","Anthropic","Copilot","Microsoft","Perplexity","DeepSeek","Runway","Sora","Veo"]
    tags=["Café com IA","inteligência artificial","IA","notícias de IA"]+[x for x in terms if x.casefold() in corpus or (x=="NanoBanana" and "nano banana" in corpus)]
    hashtags="#CafeComIA #InteligenciaArtificial #IA "+" ".join("#"+x for x in tags[4:])
    head=intro+"\n\nInscreva-se e acompanhe as novidades de IA todos os dias.\n☕ https://cafecomia.cc"
    if chapters:head+="\n\nCapítulos:\n"+chapters
    description=head+"\n\n----------\n\n"+PROMOTION_BLOCK+"\n\n--------------------------\n\n"+hashtags.strip()
    if len(description.encode())>4900:raise ValueError("Metadata too long; do not truncate chapters or promotional block")
    return {"title":title,"description":description,"tags":tags,"chapters":points,"hashtags":hashtags}
