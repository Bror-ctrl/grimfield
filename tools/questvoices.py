"""Makes what the people in the quest say: quest/say.bin and src/questdata.js. Only needed when tools/questlines.json changes.
The voices are computer made with Chatterbox, set up as tools/voices.py says (v: the recording the voice comes from, '' is Chatterbox's own).
  python3 tools/questvoices.py make MODELDIR WORKDIR PART PARTS     (several parts can run side by side)
  python3 tools/questvoices.py pack WORKDIR                          (adds the radio, the tape recorder and the walkie-talkie, and packs)"""
import sys,json,re,pathlib,hashlib,subprocess
import numpy as np
root=pathlib.Path(__file__).parent.parent;L=json.load(open(root/'tools/questlines.json'));SR=24000;cmd=sys.argv[1]
def jobs():
    for id,o in L.items():
        for i,t in enumerate(o['t']):
            ex=o.get('ex',.6);s=re.sub(r'\bcan not\b','cannot',t);yield hashlib.sha1(repr((s,o['v'],ex)).encode()).hexdigest()[:14],o['v'],ex,s
if cmd=='make':
    import difflib,torch,soundfile as sf,sherpa_onnx,chatterbox.tts as C
    M=pathlib.Path(sys.argv[2]);W=pathlib.Path(sys.argv[3]);W.mkdir(exist_ok=True);torch.set_num_threads(2);A=str(M/'asr/sherpa-onnx-whisper-base.en/base.en-')
    rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'encoder.int8.onnx',decoder=A+'decoder.int8.onnx',tokens=A+'tokens.txt',num_threads=2);n=lambda s:re.sub('[^a-z]','',s.lower())
    def heard(a,t):
        b=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype('f4');st=rec.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(4800,'f4'),b,np.zeros(8000,'f4')]));rec.decode_stream(st);return difflib.SequenceMatcher(None,n(t),n(st.result.text)).ratio(),st.result.text
    m=C.ChatterboxTTS.from_local(str(M/'cbm'),'cpu');std=m.conds;cur=''
    for id,v,ex,t in sorted(list(jobs())[int(sys.argv[4])::int(sys.argv[5])],key=lambda l:l[1]):
        f=W/(id+'.wav')
        if f.exists():continue
        if v!=cur:
            if v:m.prepare_conditionals(str(M/(v+'.wav')),exaggeration=ex)
            else:m.conds=std
            cur=v
        best=(-9,None,'')
        for k in range(5):
            torch.manual_seed(70+k);a=m.generate(t,exaggeration=ex,cfg_weight=.45)[0].numpy();q,h=heard(a,t);q-=.4 if len(a)/SR>1.6+.105*len(t) else 0
            if q>best[0]:best=(q,a,h)
            if q>.94:break
        sf.write(f,best[1],SR);print(round(best[0],2),k+1,round(len(best[1])/SR,1),v,best[2],flush=True)
else:
    import soundfile as sf
    from scipy.signal import butter,sosfilt
    W=pathlib.Path(sys.argv[2]);R=np.random.default_rng(4);bp=lambda a,lo,hi,o=3:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),a);nz=lambda n:R.standard_normal(n);Z=lambda s:np.zeros(int(SR*s))
    TUNE={'':.85,'ref4':1.07}      # Jonas deeper and Tess lighter, so that nobody mixes them up. p in a line: its own pitch
    def voice(id,v=None,p=None):
        a=sf.read(W/(id+'.wav'))[0];k=p or TUNE.get(v)
        if k:a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'rubberband=pitch={k}:pitchq=quality:formant=shifted','-f','f32le','-'],input=a.astype('f4').tobytes(),capture_output=True,check=True).stdout,'f4')
        i=np.nonzero(np.abs(a)>.02)[0];a=a[max(0,i[0]-400):i[-1]+2500];return a/np.sqrt(np.mean(a[np.abs(a)>.03]**2))*.13
    click=lambda:nz(1440)*np.exp(-np.arange(1440)/260)*.5
    def tone(f,d,g=.12):t=np.arange(int(SR*d))/SR;return g*np.sin(6.283*f*t)*np.minimum(1,np.minimum(t,d-t)*60)
    ids=iter([j[0] for j in jobs()]);b=b'';out={}
    for id,o in L.items():
        fx=o.get('fx','');S=[voice(next(ids),o['v'],o.get('p')) for _ in o['t']];lead={'radio':np.concatenate([tone(880,.22),Z(.1),tone(880,.22),Z(.5)]),'tape':Z(.9),'walk':Z(.45)}.get(fx,Z(.02));gap={'radio':.75,'tape':.95,'walk':.6}.get(fx,0);a=[lead];at=[];t=len(lead)
        for s in S:at.append(round(t/SR,2));a+=[s,Z(gap)];t+=len(s)+int(SR*gap)
        s=np.concatenate(a);n=len(s);T=np.arange(n)/SR
        if fx=='radio':
            f=.5+.5*np.sin(T*1.7)*np.sin(T*.43);s=np.tanh(bp(s,350,3200)*2.2)*.5+bp(nz(n),300,4200)*(.02+.022*f)+bp(np.where(R.random(n)<.0004,nz(n)*.5,0),500,4000)
        elif fx=='tape':
            x=np.arange(n)+22*np.sin(T*3.9)+7*np.sin(T*19);s=np.tanh(bp(np.interp(x,np.arange(n),s),140,5200,2)*1.6)*.66+bp(nz(n),1500,8000)*.016+.006*np.sin(6.283*50*T)+bp(nz(n),60,300)*.012;s=np.concatenate([click(),s,click()]);at=[q+.06 for q in at]
        elif fx=='walk':
            k=bp(nz(1900),900,3500)*.35*np.linspace(1,.2,1900);s=np.tanh(bp(s,420,2900)*2.4)*.5+bp(nz(n),400,3600)*.012;s=np.concatenate([k,s,k,tone(1180,.08,.1)])
        s=s/np.abs(s).max()*(.9 if fx else .85);f=W/'o.mp3'
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','48k' if fx else '40k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',str(f)],input=s.astype('f4').tobytes(),check=True);c=f.read_bytes()
        out[id]={**{k:o[k] for k in('who','n','at') if k in o},'fx':fx,'t':o['t'],'s':[round(float(q),2) for q in at],'d':round(len(s)/SR,2),'b':[len(b),len(c)]};b+=c
    (root/'quest').mkdir(exist_ok=True);(root/'quest/say.bin').write_bytes(b)
    (root/'src/questdata.js').write_text('// Made by tools/questvoices.py from tools/questlines.json. What is said in the quest: fx says out of what, t the lines, s when each one starts, d seconds, b where it lies in quest/say.bin\nconst QUESTV='+json.dumps(hashlib.sha1(b).hexdigest()[:8])+',QREC={\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in out.items())+'};\n');print(len(b),round(sum(o['d'] for o in out.values())))
