"""Saca de un LLM real los datos de la lección «Cómo funciona un LLM por dentro».

    pip install torch transformers
    python scripts/llm_datos.py      # la primera vez descarga unos 3 GB

Escribe src/data/llm.json y src/data/llm-arbol.json.
"""
import json, os, re
from pathlib import Path
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
MODELO=os.environ.get('MODELO','Qwen/Qwen2.5-1.5B')
tk=AutoTokenizer.from_pretrained(MODELO); m=AutoModelForCausalLM.from_pretrained(MODELO,dtype=torch.float32,attn_implementation='eager').eval()
D=lambda j: tk.decode(int(j))
ok=lambda s: bool(re.fullmatch(r" ?[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+|[,.]",s))
def ids(p): return tk(p,return_tensors='pt').input_ids
@torch.no_grad()
def lg(x,**k): return m(input_ids=x,**k)
def palabra(x,j):
    x=torch.cat([x,torch.tensor([[j]])],1); r=''
    for _ in range(5):
        t=int(lg(x).logits[0,-1].argmax()); s=D(t)
        if not re.fullmatch(r"[a-záéíóúüñ]+",s): break
        r+=s; x=torch.cat([x,torch.tensor([[t]])],1)
    return r
def probs(p,k=6):
    x=ids(p); o=lg(x,output_attentions=True); pr=o.logits[0,-1].softmax(-1); t=pr.topk(60); out=[]
    for v,j in zip(t.values.tolist(),t.indices.tolist()):
        if ok(D(j)): out.append([D(j).strip(),palabra(x,j),round(v,4)])
        if len(out)==k: break
    return x,o,out
R={}
R['frases']=[]
for c in ['En verano','En invierno','Los domingos','Con mis hijos']:
    x,o,pr=probs(c+' me gusta ir a la'); R['frases'].append(dict(inicio=c,tokens=[D(t) for t in x[0]],atencion=[round(v,2) for v in o.attentions[9][0,1,-1].tolist()],prob=pr))
x=ids('En verano me gusta ir a la'); R['ids']=x[0].tolist(); e=m.model.embed_tokens(x)[0]; R['vec']=[[round(v,3) for v in r[:10].tolist()] for r in e]
o=lg(x,output_hidden_states=True); R['capas']=[]
for l,h in enumerate(o.hidden_states):
    h=h[0,-1]; h=h if l==28 else m.model.norm(h); p=m.lm_head(h).softmax(-1).topk(3); R['capas'].append([[D(j).strip(),round(v,2)] for v,j in zip(p.values.tolist(),p.indices.tolist())])
R['capital']=probs('La capital de Canadá es la ciudad de')[2]
# árbol de continuaciones
K=[8,3,3,2,2,2,2,2]; raiz=dict(h=[]); nivel=[(x[0].tolist(),raiz)]; tot=0
for d in range(16):
    if not nivel: break
    nx=[]
    for b in range(0,len(nivel),48):
        lote=nivel[b:b+48]; L=lg(torch.tensor([s for s,_ in lote])).logits[:,-1].log_softmax(-1)
        for (s,nodo),l in zip(lote,L):
            t=l.topk(80); hijos=[(D(j),j,v) for v,j in zip(t.values.tolist(),t.indices.tolist()) if ok(D(j))]
            k=K[d] if d<len(K) else 1
            if hijos[0][2]>-.11 and d>0: k=1
            hijos=[h for i,h in enumerate(hijos[:k]) if i==0 or d==0 or h[2]>-3.6]
            for a,j,v in hijos:
                n=dict(t=a,l=round(v,2),h=[]); nodo['h'].append(n); tot+=1
                if a!='.': nx.append((s+[j],n))
    nivel=nx; print('nivel',d,len(nivel),flush=True)
    if len(nivel)>700: K=K[:d+1]
comp=lambda n:[n['t'],n['l']]+([[comp(h) for h in n['h']]] if n['h'] else [])
R['arbol']=[comp(h) for h in raiz['h']]
# Solo se guardan los caminos que terminan en punto.
def poda(n):
    if n[0] == '.': return n[:2]
    h = [x for x in (poda(c) for c in (n[2] if len(n) > 2 else [])) if x]
    return [n[0], n[1], h] if h else None
arbol = [x for x in map(poda, R.pop('arbol')) if x]
D = Path(__file__).parent.parent / 'src' / 'data'
for nombre, datos in (('llm', R), ('llm-arbol', arbol)):
    (D / f'{nombre}.json').write_text(json.dumps(datos, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
