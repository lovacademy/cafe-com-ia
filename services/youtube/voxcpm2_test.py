import time, json, pathlib, os
import soundfile as sf
import numpy as np
from voxcpm import VoxCPM

os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
out = pathlib.Path("out/voxcpm2-test")
out.mkdir(parents=True, exist_ok=True)
text = "Em 3 de dezembro, o Google adicionou à Interactions API v1beta a possibilidade de inserir novas instruções de sistema durante uma interação. O recurso também permite adicionar ou remover ferramentas de função sem invalidar o cache de prompts. Isso pode ajudar desenvolvedores a alterar o comportamento de um agente conforme o usuário avança no fluxo de trabalho, sem reconstruir todo o contexto. A prévia pública contempla os modelos Gemini 4 Carbon, Neon e Hydrogen; consulte a documentação antes de usar em produção."
style = "Native Brazilian Portuguese male news presenter, young adult, warm slightly deep voice, clear natural pronunciation, conversational cadence, subtle expressive enthusiasm, not theatrical"
start = time.monotonic()
model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")
loaded = time.monotonic()
print("Model loaded", flush=True)
wav = model.generate(text=f"({style}){text}", cfg_value=2.0, inference_timesteps=10, seed=42)
sr = model.tts_model.sample_rate
wav = np.asarray(wav)
if wav.size == 0 or not np.isfinite(wav).all() or np.max(np.abs(wav)) < 1e-5:
    raise RuntimeError("Empty, invalid or silent audio")
sf.write(out / "gemini-voxcpm2.wav", wav, sr)
meta = {"model":"openbmb/VoxCPM2","device":"cpu","seed":42,"sample_rate":sr,"duration_seconds":wav.shape[0]/sr,"load_seconds":loaded-start,"generation_seconds":time.monotonic()-loaded,"style":style,"text":text}
(out/"metadata.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2), encoding="utf-8")
print(json.dumps(meta,ensure_ascii=False),flush=True)
