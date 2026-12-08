"""YouTube metadata derived from real scene boundaries."""
import math
import re
import datetime as dt

EPISODE_002_TITLE="Lovable muda login, Codex ganha novidades e ElevenLabs edita vídeo | Dose Diária 08/12"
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
    title=EPISODE_002_TITLE if special else script["title"].strip()
    if not special and pub not in title:
        title=title[:100-len(pub)-3].rstrip()+" | "+pub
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
        intro="Confira as principais novidades de inteligência artificial do Café com IA: "+posts[script["cover_slug"]]["title"]+"."
    corpus=" ".join(p["title"] for p in posts.values()).casefold()
    terms=["Lovable","Codex","ElevenLabs","Muse","Pillowfort","ChatGPT","Claude","Gemini","OpenAI","Google","Meta"]
    tags=["Café com IA","inteligência artificial","IA","notícias de IA"]+[x for x in terms if x.casefold() in corpus]
    hashtags="#CafeComIA #InteligenciaArtificial #IA "+" ".join("#"+x for x in tags[4:])
    links="\n\n".join(p["title"]+"\nhttps://cafecomia.cc/noticia/"+p["slug"] for p in posts.values())
    head=intro+"\n\nInscreva-se e acompanhe as novidades de IA todos os dias.\n☕ https://cafecomia.cc"
    if chapters:head+="\n\nCapítulos:\n"+chapters
    description=head+"\n\nLeia as notícias completas:\n"+links+"\n\n"+hashtags
    if len(description.encode())>4900:
        description=head+"\n\nLeia as notícias em https://cafecomia.cc\n\n"+hashtags
    if len(description.encode())>4900:raise ValueError("Metadata too long; do not truncate chapter timestamps")
    return {"title":title,"description":description,"tags":tags,"chapters":points,"hashtags":hashtags}
