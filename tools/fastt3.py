"""Chatterbox, many lines at once on a processor with AMX or AVX512 (about ten times faster than one by one). Same model, same settings."""
import torch,torch.nn.functional as F
from transformers.generation.logits_process import TopPLogitsWarper,MinPLogitsWarper,RepetitionPenaltyLogitsProcessor
from chatterbox.tts import punc_norm,T3Cond
def prepare(m):
    m.t3.tfmr.to(torch.bfloat16)
    e=m.s3gen.flow.decoder.estimator;fe=e.forward
    def be(*a,**k):
        with torch.autocast('cpu',dtype=torch.bfloat16):return fe(*a,**k).float()
    e.forward=be
@torch.inference_mode()
def tokens(m,items,seed,temperature=.8):
    """items: [(text, feeling, pace)]. Gives one list of speech tokens per item, or None where it never stopped."""
    t3=m.t3;hp=t3.hp;rows=[[],[]];c0=m.conds.t3;conds={}
    bos=t3.speech_emb(torch.tensor([[hp.start_speech_token]]))+t3.speech_pos_emb.get_fixed_embedding(0)
    for text,ex,_ in items:
        if ex not in conds:conds[ex]=t3.prepare_conditioning(T3Cond(speaker_emb=c0.speaker_emb,cond_prompt_speech_tokens=c0.cond_prompt_speech_tokens,emotion_adv=ex*torch.ones(1,1,1)))[0]
        tt=F.pad(F.pad(m.tokenizer.text_to_tokens(punc_norm(text)),(1,0),value=hp.start_text_token),(0,1),value=hp.stop_text_token).long()
        pos=t3.text_pos_emb(tt)
        pos=pos if pos.dim()==2 else pos[0]
        for k in(0,1):rows[k].append(torch.cat([conds[ex],(t3.text_emb(tt)[0] if k==0 else 0)+pos,bos[0],bos[0]]))
    R=rows[0]+rows[1];B=len(items);n=max(len(r) for r in R);X=torch.zeros(2*B,n,R[0].shape[1]);A=torch.zeros(2*B,n,dtype=torch.long)
    for i,r in enumerate(R):X[i,n-len(r):]=r;A[i,n-len(r):]=1
    P=(A.cumsum(1)-1).clamp(min=0);nxt=P[:,-1:]+1
    g=torch.Generator().manual_seed(seed);cfg=torch.tensor([[c] for _,_,c in items]);rep=RepetitionPenaltyLogitsProcessor(penalty=1.2);mp=MinPLogitsWarper(min_p=.05)
    ids=torch.full((B,1),hp.start_speech_token);done=torch.zeros(B,dtype=torch.bool);cap=torch.tensor([25*(1.6+.11*len(t)) for t,_,_ in items])
    o=t3.tfmr(inputs_embeds=X.to(torch.bfloat16),attention_mask=A,position_ids=P,use_cache=True);past=o.past_key_values
    for i in range(400):
        h=t3.speech_head(o.last_hidden_state[:,-1].float());lg=h[:B]+cfg*(h[:B]-h[B:])
        lg=mp(ids,rep(ids,lg)/temperature);t=torch.multinomial(torch.softmax(lg,-1),1,generator=g);t[done]=hp.stop_speech_token
        ids=torch.cat([ids,t],1);done|=t[:,0]==hp.stop_speech_token
        if (done|(i>cap)).all():break
        e=t3.speech_emb(t)+t3.speech_pos_emb.get_fixed_embedding(i+1);e=torch.cat([e,e]);A=torch.cat([A,torch.ones(2*B,1,dtype=torch.long)],1)
        o=t3.tfmr(inputs_embeds=e.to(torch.bfloat16),attention_mask=A,position_ids=nxt,past_key_values=past,use_cache=True);past=o.past_key_values;nxt=nxt+1
    out=[]
    for b in range(B):
        r=ids[b,1:];e=(r==hp.stop_speech_token).nonzero();out.append(None if not len(e) else r[:e[0,0]][r[:e[0,0]]<6561])
    return out
@torch.inference_mode()
def sound(m,tok,steps=10):return m.s3gen.inference(speech_tokens=tok,ref_dict=m.conds.gen,n_cfm_timesteps=steps)[0].squeeze(0).numpy()
