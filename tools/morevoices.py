"""Records what tools/morelines.js lists (voice/more/*.bin and index.json). Only needed when those lines or voices change.
Computer-made voices: Chatterbox (MIT, https://github.com/resemble-ai/chatterbox), each after a made-up voice from Supertonic. See tools/voices.py for what MODELDIR
holds (cbm/, asr/, ref4.wav, ref2.wav, ref7.wav); this needs ref8.wav, ref6.wav, ref9.wav, calm5.wav and calm9.wav too. All of them are in the project folder, voices/refs.
  node tools/morelines.js > more.json; python3 tools/morevoices.py more.json MODELDIR WORKDIR
Speech tokens are made for many lines at once in half precision (needs a processor with AMX or AVX512), then four processes turn them into sound and let a
speech recognizer listen. Garbled takes are made again with another seed, up to five times. About 2.5 s a clip. Stop and start as you like: WORKDIR keeps what is done."""
import sys,json,re,os,pathlib,subprocess,hashlib,time
import numpy as np
lines=json.load(open(sys.argv[1]));model=pathlib.Path(sys.argv[2]);work=pathlib.Path(sys.argv[3]);limit=int(sys.argv[4]) if len(sys.argv)>4 else 10**9
out=pathlib.Path(__file__).resolve().parent.parent/'voice'/'more';SR=24000;ROUNDS=5
VOICES={'g1':'ref8','g2':'ref6','g3':'ref9','g4':'calm9','t1':'calm5','s1':'ref4','s2':'ref2','b1':'','b2':'ref7'}
HOW={'talk':(.6,.5),'firm':(.7,.5),'shout':(1.05,.35)}
SAY={'...No':'No.','Now!':'Now! Now!','Traitor!':'You traitor!','Happy birthday, by the way':'Hey. Happy birthday, by the way.','You\'re a bandit!':'You are a bandit!'}      # written for the eye, or too hard to say
def spoken(l):
    s=SAY.get(l['s'],l['s']).lstrip('.').strip().replace('...',', ') if l['s'] not in SAY else SAY[l['s']]
    s=re.sub(r'\bok\b','okay',s,flags=re.I).replace('St. ','Saint ').replace(' ,',',').replace(',  ',', ').replace('?, ','? ').replace('., ','. ').replace('!, ','! ')
    if l['how']=='shout':s=s.replace('. ','! ').rstrip('.')+('' if s[-1:] in'!?' else '!')
    s=s.strip();s=re.sub(r',$','.',s);return s[:1].upper()+s[1:]+('' if s[-1:] in'.!?' else '.')
key=lambda s:re.sub(r'[^a-z0-9#]','',s.lower())
name=lambda v,l:hashlib.sha1((spoken(l)+repr(HOW[l['how']])+'cb-batch'+VOICES[v]).encode()).hexdigest()[:16]
file=lambda v,l:work/v/(name(v,l)+'.mp3')
def trim(a):
    a=a*(.8/max(1e-3,np.abs(a).max()));e=np.convolve(np.abs(a),np.ones(240)/240,'same');i=np.nonzero(e>.012)[0]
    a=a[max(0,i[0]-360):i[-1]+1400].copy();a[:120]*=np.linspace(0,1,120);a[-900:]*=np.linspace(1,0,900);return a
def record(todo):
    import torch,torch.nn.functional as F,multiprocessing as mp,difflib,sherpa_onnx,chatterbox.tts as C
    from chatterbox.tts import punc_norm,T3Cond,drop_invalid_tokens
    torch.set_num_threads(1);C.ChatterboxTTS.DEC_COND_LEN=5*C.S3GEN_SR;m=C.ChatterboxTTS.from_local(str(model/'cbm'),'cpu');conds={}
    for v in {v for v,_ in todo}:
        if VOICES[v]:m.prepare_conditionals(str(model/(VOICES[v]+'.wav')),exaggeration=.9);conds[v]=m.conds
        else:
            c=C.Conditionals.load(model/'cbm/conds.pt');g=c.gen;g['prompt_token']=g['prompt_token'][:,:125];g['prompt_token_len']=torch.full_like(g['prompt_token_len'],125);g['prompt_feat']=g['prompt_feat'][:,:250];conds[v]=c
    est=m.s3gen.flow.decoder.estimator;f0=est.forward
    def half(*a,**k):
        with torch.autocast('cpu',torch.bfloat16):return f0(*a,**k).float()
    est.forward=half;ctx=mp.get_context('fork');jobs=ctx.Queue();done=ctx.Queue()
    n=lambda s:re.sub('[^a-z]','',s.lower().replace('okay','ok').replace('10','ten').replace('412','four hundred and twelve').replace('41','forty-one').replace('42','forty-two').replace('43','forty-three'))
    def worker():
        torch.set_num_threads(1);A=str(model/'asr/sherpa-onnx-whisper-base.en/base.en-')
        rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'encoder.int8.onnx',decoder=A+'decoder.int8.onnx',tokens=A+'tokens.txt',num_threads=1)
        while True:
            i,v,s,tok=jobs.get()
            try:
                with torch.inference_mode():w,_=m.s3gen.inference(speech_tokens=torch.from_numpy(tok),ref_dict=conds[v].gen,n_cfm_timesteps=6)
                a=trim(m.watermarker.apply_watermark(w[0].float().numpy(),sample_rate=SR).astype(float))
                b=np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype('f4');st=rec.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(4800,'f4'),b,np.zeros(8000,'f4')]));rec.decode_stream(st)
                q=difflib.SequenceMatcher(None,n(s),n(st.result.text)).ratio()-(.5 if len(a)/SR>1.2+.1*len(s) else 0);done.put((i,q,a.astype('f4'),st.result.text))
            except Exception as e:done.put((i,-1,None,repr(e)))
    P=[ctx.Process(target=worker,daemon=True) for _ in range(4)]
    for p in P:p.start()
    torch.set_num_threads(4);t=m.t3;hp=t.hp;t.tfmr.to(torch.bfloat16)
    @torch.inference_mode()
    def tokens(B,seed,cap=250):
        E=[];bos=torch.full((1,1),hp.start_speech_token);pos=t.speech_pos_emb.get_fixed_embedding
        for v,l in B:
            x=m.tokenizer.text_to_tokens(punc_norm(spoken(l)));x=F.pad(F.pad(x,(1,0),value=hp.start_text_token),(0,1),value=hp.stop_text_token).long().repeat(2,1);c=conds[v].t3
            e,_=t.prepare_input_embeds(t3_cond=T3Cond(speaker_emb=c.speaker_emb,cond_prompt_speech_tokens=c.cond_prompt_speech_tokens,emotion_adv=HOW[l['how']][0]*torch.ones(1,1,1)),text_tokens=x,speech_tokens=bos.repeat(2,1),cfg_weight=.5)
            E.append(torch.cat([e,(t.speech_emb(bos)+pos(0)).expand(2,-1,-1)],1))
        L=max(e.shape[1] for e in E);lens=torch.tensor([e.shape[1] for e in E]).repeat_interleave(2);emb=torch.cat([F.pad(e,(0,0,L-e.shape[1],0)) for e in E]);mask=(torch.arange(L)[None]>=(L-lens)[:,None]).long();at=(mask.cumsum(1)-1).clamp(min=0)
        W=torch.tensor([HOW[l['how']][1] for _,l in B])[:,None];G=torch.Generator().manual_seed(seed);gen=torch.full((len(B),1),hp.start_speech_token);end=torch.zeros(len(B),dtype=torch.bool);past=None
        for i in range(cap):
            o=t.tfmr(inputs_embeds=emb.to(torch.bfloat16),attention_mask=mask,position_ids=at,past_key_values=past,use_cache=True);past=o.past_key_values;l=t.speech_head(o.last_hidden_state[:,-1].float());a,b=l[0::2],l[1::2];l=a+W*(a-b)
            s=l.gather(1,gen);p=(l.scatter(1,gen,torch.where(s<0,s*1.2,s/1.2))/.8).softmax(-1);p=torch.where(p<.05*p.max(-1,keepdim=True)[0],0.,p);x=torch.multinomial(p/p.sum(-1,keepdim=True),1,generator=G);x[end]=hp.stop_speech_token
            gen=torch.cat([gen,x],1);end|=x[:,0]==hp.stop_speech_token
            if end.all():break
            emb=(t.speech_emb(x)+pos(i+1)).repeat_interleave(2,0);mask=F.pad(mask,(0,1),value=1);at=at[:,-1:]+1
        R=[]
        for r in gen[:,1:]:
            z=(r==hp.stop_speech_token).nonzero();r=drop_invalid_tokens(r[:z[0,0]] if len(z) else r);R.append(r[r<6561].numpy())
        return R
    best={};t0=time.time();made=0;N=len(todo)
    def take(k):
        nonlocal made
        for _ in range(k):
            i,q,a,h=done.get(timeout=150);made+=1      # a worker that died (out of memory) ends the run; start it again
            if a is not None and q>best.get(i,(-1,))[0]:best[i]=(q,a,h)
            if q>=.93:save(i)
    def save(i):
        v,l=todo[i];q,a,h=best[i];r=np.sqrt(np.mean(a[np.abs(a)>.02*np.abs(a).max()]**2));a=np.tanh(a*(.17/r)*1.05)*.95;f=file(v,l);f.parent.mkdir(parents=True,exist_ok=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',str(f)],input=a.astype('f4').tobytes(),check=True)
    left=sorted(range(N),key=lambda i:len(spoken(todo[i][1])));
    for k in range(ROUNDS):
        for b in range(0,len(left),32):
            B=left[b:b+32];R=tokens([todo[i] for i in B],70+k*1000+b);u=0
            for i,r in zip(B,R):
                if len(r)>3:jobs.put((i,todo[i][0],spoken(todo[i][1]),r));u+=1
            take(u);print('round',k+1,min(b+32,len(left)),'of',len(left),round(time.time()-t0),'s',flush=True)
        left=[i for i in left if best.get(i,(-1,))[0]<.93]
        if not left:break
    for i in left:
        if i in best:save(i);print('UNCLEAR',todo[i][0],round(best[i][0],2),spoken(todo[i][1]),'| heard:',best[i][2],flush=True)
        else:print('NOTHING',todo[i][0],spoken(todo[i][1]),flush=True)
    for p in P:p.terminate()
todo=[(v,l) for v in VOICES for l in lines if v in l['v'] and not file(v,l).exists()][:limit]
seen=set();todo=[x for x in todo if not(str(file(*x)) in seen or seen.add(str(file(*x))))]
print(len(todo),'to record',flush=True)
if todo:record(todo)
out.mkdir(parents=True,exist_ok=True);idx={'lines':[[key(l['s']),l['how']] for l in lines],'voices':{}};miss=0
for v in VOICES:
    b=b'';sizes=[]
    for l in lines:
        f=file(v,l);c=f.read_bytes() if v in l['v'] and f.exists() else b'';miss+=v in l['v'] and not c;b+=c;sizes.append(len(c))
    (out/(v+'.bin')).write_bytes(b);idx['voices'][v]={'h':hashlib.sha1(b).hexdigest()[:8],'n':sizes}
(out/'index.json').write_text(json.dumps(idx,separators=(',',':')));print(len(lines),'lines,',miss,'clips missing,',sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
