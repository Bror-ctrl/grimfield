"""Makes voice/talk/: everything survivors say that is not in voice/. Same voices and checks as tools/voices.py (read that first), but many lines at once, so about five times faster.
  node tools/talklines.js > lines.json; python3 tools/talkvoices.py lines.json MODELDIR WORKDIR s1 s2 b1 b2 (one process and one core each, sharing the model; about 8 GB);
without a voice name it packs.
Lines already in WORKDIR are kept, so it can be stopped and started. The worst takes are listed in WORKDIR/<voice>.txt."""
import sys,json,re,pathlib,subprocess,hashlib,time
import numpy as np
lines=json.load(open(sys.argv[1]));model=pathlib.Path(sys.argv[2]);work=pathlib.Path(sys.argv[3]);only=sys.argv[4:]
out=pathlib.Path(__file__).parent.parent/'voice/talk';SR=24000
VOICES={'s1':'ref4','s2':'ref2','b1':'','b2':'ref7'};HOW={'talk':(.6,.5),'firm':(.7,.5),'shout':(1.05,.35)}
key=lambda s:re.sub(r'[^a-z0-9#]','',s.replace('NAME','#').lower())      # the same as in src/speak.js
NUM='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();TEN='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def words(n):return NUM[n] if n<20 else TEN[n//10]+(' '+NUM[n%10] if n%10 else '') if n<100 else NUM[n//100]+' hundred'+(' and '+words(n%100) if n%100 else '')
def spoken(l):
    s=l.get('say');s=re.sub(r',? ?NAME','',l['s']) if s is None else s
    s=re.sub(r'\d+',lambda m:words(int(m[0])),s);s=re.sub(r'\bok\b','okay',s,flags=re.I);s=re.sub(r'\bMm-hm\b|^Mm$','Mhm',s).replace('3 cloth','three pieces of cloth').replace('three cloth','three pieces of cloth').lstrip('.').strip()
    if l['how']=='shout':s=s.replace('. ','! ').rstrip('.')+('' if s[-1:] in'!?' else '!')
    return s[:1].upper()+s[1:]+('' if s[-1:] in'.!?:' else '.')
name=lambda v,l:hashlib.sha1((spoken(l)+l['how']+v).encode()).hexdigest()[:16]
def trim(a):
    a=a*(.8/max(1e-3,np.abs(a).max()));e=np.convolve(np.abs(a),np.ones(240)/240,'same');i=np.nonzero(e>.012)[0]
    a=a[max(0,i[0]-360):i[-1]+1400].copy();a[:120]*=np.linspace(0,1,120);a[-900:]*=np.linspace(1,0,900);return a
# A few words on their own often come out garbled, so they are said after a sentence that is then cut off again
LEAD='Now listen carefully. '
def cuts(a):
    e=np.convolve(np.abs(a),np.ones(480)/480,'same');q=e<.03*np.abs(a).max();out=[];i=0
    while i<len(a):
        if q[i]:
            j=i
            while j<len(a) and q[j]:j+=1
            if j-i>SR*.12 and i>SR*.3 and j<len(a)-SR*.2:out.append((j-i,j))
            i=j
        else:i+=1
    return [trim(a[j-600:]) for _,j in sorted(out,reverse=True)[:3]]
if only:
    import os,torch,difflib,sherpa_onnx,chatterbox.tts as C,fastt3
    torch.set_num_threads(1);A=str(model/'asr/sherpa-onnx-whisper-base.en/base.en-')
    C.ChatterboxTTS.DEC_COND_LEN=5*C.S3GEN_SR;m=C.ChatterboxTTS.from_local(str(model/'cbm'),'cpu');fastt3.prepare(m)
    # the model is loaded once; every voice is a copy of this process that shares it
    # name a voice several times ("s2 s2 s2 s2") and those workers share its lines between them
    kids=[];part=[(only[:i].count(v),only.count(v)) for i,v in enumerate(only)]
    me=0
    for i in range(1,len(only)):
        p=os.fork()
        if not p:me=i;kids=[];break
        kids.append(p)
    only=[only[me]];K,KN=part[me]
    rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'encoder.int8.onnx',decoder=A+'decoder.int8.onnx',tokens=A+'tokens.txt',num_threads=1)
    n=lambda s:re.sub('[^a-z]','',re.sub(r'\d+',lambda m:words(int(m[0])) if int(m[0])<1000 else m[0],s.lower()).replace('okay','ok').replace('metre','meter').replace('mhm','mmhm'))
    def heard(a):
        b=np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype('f4');st=rec.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(4800,'f4'),b,np.zeros(8000,'f4')]));rec.decode_stream(st);return st.result.text
    for v in only:
        d=work/v;d.mkdir(parents=True,exist_ok=True)
        if VOICES[v]:m.prepare_conditionals(str(model/(VOICES[v]+'.wav')),exaggeration=.9)
        else:g=m.conds.gen;g['prompt_token']=g['prompt_token'][:,:125];g['prompt_token_len']=torch.full_like(g['prompt_token_len'],125);g['prompt_feat']=g['prompt_feat'][:,:250]
        best={};log=open(work/(v+'.txt'),'a')
        todo=sorted({name(v,l):l for l in lines if not (d/(name(v,l)+'.opus')).exists()}.items(),key=lambda q:len(spoken(q[1])),reverse='TALK_REV' in os.environ)      # a helper starts from the long end
        todo=[q for q in todo if int(q[0],16)%KN==K]
        # the first takes come in batches of similar length, then the bad ones again with other dice
        for k in range(3):
            bad=[]
            for i in range(0,len(todo),24):
                B=todo[i:i+24];t0=time.time();lead=[LEAD if len(spoken(l))<32 else '' for _,l in B]
                tk=fastt3.tokens(m,[(p+spoken(l),*HOW[l['how']]) for p,(_,l) in zip(lead,B)],70+k);t1=time.time()
                for p,(h,l),t in zip(lead,B,tk):
                    q,a,w=-1,None,'';s=spoken(l)
                    if t is not None and len(t)>3:
                        whole=trim(np.asarray(m.watermarker.apply_watermark(fastt3.sound(m,t,6),sample_rate=SR),float))
                        for x in (cuts(whole) if p else [whole]):
                            wx=heard(x);qx=difflib.SequenceMatcher(None,n(s),n(wx)).ratio()-(.5 if len(x)/SR>1.2+.1*len(s) else 0)
                            if qx>q:q,a,w=qx,x,wx
                            if q>=.9:break
                    if a is not None and q>best.get(h,(-9,))[0]:
                        best[h]=(q,w);r=np.sqrt(np.mean(a[np.abs(a)>.02*np.abs(a).max()]**2));x=np.tanh(a*(.17/r)*1.05)*.95
                        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libopus','-b:a','28k','-application','voip','-map_metadata','-1','-fflags','+bitexact','-f','ogg',str(d/(h+('.opus' if q>=.9 else '.part')))],input=x.astype('f4').tobytes(),check=True)
                    if best.get(h,(-9,))[0]<.9:bad.append((h,l))
                print('BATCH',v,k,i+len(B),'/',len(todo),'bad',len(bad),round(t1-t0),round(time.time()-t1),flush=True)
            todo=bad
            if not todo:break
        for h,l in todo:
            p=d/(h+'.part');print(round(best.get(h,(-9,))[0],2),spoken(l),'|',best.get(h,(0,'never stopped'))[1],file=log,flush=True)
            if p.exists():p.rename(d/(h+'.opus'))
        for h,l in todo:(d/(h+'.part')).unlink(missing_ok=True)
    for p in kids:os.waitpid(p,0)
    sys.exit()
out.mkdir(exist_ok=True);idx={'lines':[[key(l['s']),l['how']] for l in lines],'voices':{}}
for v in VOICES:
    b=b'';sizes=[];t=work/(v+'.txt')
    # a take the recognizer could make nothing of is left out: silence beats gibberish
    junk={q.split(' ',1)[1].split(' | ')[0] for q in (t.read_text().splitlines() if t.exists() else []) if float(q.split(' ',1)[0])<.45}
    for l in lines:
        f=work/v/(name(v,l)+'.opus');c=f.read_bytes() if f.exists() and spoken(l) not in junk else b'';b+=c;sizes.append(len(c))
    (out/(v+'.bin')).write_bytes(b);idx['voices'][v]={'h':hashlib.sha1(b).hexdigest()[:8],'n':sizes};print(v,sizes.count(0),'missing')
(out/'index.json').write_text(json.dumps(idx,separators=(',',':')));print(len(lines),'lines',sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
