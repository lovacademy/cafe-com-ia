"""Review a verified article and discover image leads. No database writes."""
import json, os, sys, urllib.request, urllib.error
def main():
    article=json.load(sys.stdin)
    title=str(article.get("title",""))[:180]
    source=str(article.get("source_url",""))[:2000]
    text=str(article.get("text",""))[:6000]
    if not title or not source.startswith("https://"):
        raise SystemExit("Informe título e fonte HTTPS.")
    key=os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        raise SystemExit("Configure ANTHROPIC_API_KEY como secret, nunca no código.")
    mode=os.environ.get("CAFE_CLAUDE_MODE","review")
    if mode not in ("review","images"): raise SystemExit("Modo inválido.")
    prompt=("Revise título e conteúdo jornalístico em português brasileiro, mantendo fatos, data e limites. "
            "Dê sugestões de melhoria e subtemas distintos. Não invente fatos. "
            "Se modo imagens, procure até duas vezes na web por material oficial de imprensa, imagem institucional "
            "ou acervo licenciado relevante. Retorne URL da página de origem, possível URL direta, descrição visual "
            "somente se confirmada, e condições de uso quando documentadas. Não presuma licença. "
            "Marque todas as imagens como sugestões ainda não validadas. Não publique nada.")
    payload={"model":os.environ.get("CAFE_CLAUDE_MODEL","claude-haiku-5-5"),"max_tokens":1800,"thinking":{"type":"disabled"},
             "system":prompt,
             "messages":[{"role":"user","content":json.dumps({"mode":mode,"title":title,"source_url":source,"text":text},ensure_ascii=False)}]}
    if mode=="images": payload["tools"]=[{"type":"web_search_20250305","name":"web_search","max_uses":2}]
    req=urllib.request.Request("https://api.anthropic.com/v1/messages",data=json.dumps(payload).encode(),
        headers={"x-api-key":key,"anthropic-version":"2023-06-01","Content-Type":"application/json"},method="POST")
    try:
        with urllib.request.urlopen(req,timeout=90) as r: result=json.load(r)
    except urllib.error.HTTPError as e: raise SystemExit("Claude API HTTP "+str(e.code))
    content=result.get("content",[])
    errors=[item for item in content if item.get("type")=="web_search_tool_result" and isinstance(item.get("content"),dict) and item["content"].get("type")=="web_search_tool_result_error"]
    print(json.dumps({"mode":mode,"stop_reason":result.get("stop_reason"),"usage":result.get("usage"),"search_errors":errors,"content":content,"validated":False},ensure_ascii=False,indent=2))
    if errors or result.get("stop_reason") in ("pause_turn","max_tokens"): raise SystemExit("Resultado parcial; não usar como validação.")
if __name__=="__main__": main()
