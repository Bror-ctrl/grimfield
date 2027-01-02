"""Makes the survivors' spoken lines (voice/*.bin and voice/index.json). Only needed when lines or voices change.
The voices are computer made with Kokoro (model and voices Apache 2.0, https://github.com/hexgrad/kokoro).
  pip install kokoro-onnx soundfile
  files kokoro-v1.0.onnx and voices-v1.0.bin: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
  node tools/voicelines.js > lines.json; python3 tools/voices.py lines.json MODELDIR WORKDIR [voice ...]
With voice names only those are made (so several can run side by side); without, everything in WORKDIR is packed."""
import sys,json,re,pathlib,subprocess,hashlib
import numpy as np
lines=json.load(open(sys.argv[1]));model=pathlib.Path(sys.argv[2]);work=pathlib.Path(sys.argv[3]);only=sys.argv[4:]
out=pathlib.Path(__file__).parent.parent/'voice';SR=24000
# game name: Kokoro voice, language, pace, pitch (half tones). s = for slim bodies, b = for broad ones
VOICES={'s1':('af_heart','en-us',1,0),'s2':('af_bella','en-us',1,-.6),'s3':('bf_emma','en-gb',1.03,0),
        'b1':('am_michael','en-us',1,-.4),'b2':('am_fenrir','en-us',1,0),'b3':('bm_george','en-gb',1.05,-.5)}
HOW={'talk':(1.03,0,1),'firm':(1.06,.3,1.6),'shout':(1.1,1.4,3.2)}        # pace, pitch, how hard the voice is driven
# lines that hold a name are spoken without it, and a few are written for the eye
SAY={'NAME! Help us!':'Help us!','Hey, it\'s NAME!':'Hey, it\'s you!','I know you. You\'re NAME. Stay back!':'I know you. Stay back!','That\'s NAME. Careful, everyone':'Careful, everyone!','NAME! No!':'No! No!','You killed NAME!':'You killed them!','They got NAME!':'They got them!','Still alive, NAME? Good':'Still alive? Good.','lol':'','haha nice':'Nice!','Still here. Ha':'Still here.','ok get them':'Okay, get them!','yo, friendly':'Yo! Friendly!','Ow! What was that for?':'Ow! What was that for?'}
def spoken(l):
    s=SAY.get(l['s']);s=re.sub(r',? ?NAME','',l['s']) if s is None else s
    s=re.sub(r'\bok\b','okay',s,flags=re.I).lstrip('.').strip()
    if l['how']=='shout':s=s.replace('. ','! ').rstrip('.')+('' if s[-1:] in'!?' else '!')
    return s[:1].upper()+s[1:]+('' if s[-1:] in'.!?' else '.') if s else ''
key=lambda s:re.sub(r'[^a-z0-9#]','',s.replace('NAME','#').lower())      # the same as in src/speak.js
def trim(a):
    e=np.convolve(np.abs(a),np.ones(240)/240,'same');i=np.nonzero(e>.012)[0]
    a=a[max(0,i[0]-360):i[-1]+1400].copy();a[:120]*=np.linspace(0,1,120);a[-900:]*=np.linspace(1,0,900);return a
def drive(a,k):
    # a raised voice is brighter and more even in strength
    if k>1:
        b=np.append(a[0],a[1:]-.72*a[:-1])*2.2;m=min(.55,(k-1)*.25);a=a*(1-m)+b*m;a=np.tanh(a/np.abs(a).max()*k)
    r=np.sqrt(np.mean(a[np.abs(a)>.02*np.abs(a).max()]**2));a=a*(.17/r);p=np.abs(a).max();return a*(.95/p) if p>.95 else a
if only:
    from kokoro_onnx import Kokoro
    import onnxruntime as rt
    o=rt.SessionOptions();o.intra_op_num_threads=2;k=Kokoro.from_session(rt.InferenceSession(str(model/'kokoro-v1.0.onnx'),o),str(model/'voices-v1.0.bin'))
    for v in only:
        name,lang,pace,pit=VOICES[v];d=work/v;d.mkdir(parents=True,exist_ok=True)
        for l in lines:
            s=spoken(l);hp,hb,dr=HOW[l['how']]
            f=d/(hashlib.sha1((s+l['how']+repr(VOICES[v])+repr(HOW[l['how']])).encode()).hexdigest()[:16]+'.mp3')
            if not s or f.exists():continue
            r=2**((pit+hb)/12);a,_=k.create(s,voice=name,speed=pace*hp/r,lang=lang)     # played back r times faster, so spoken slower first
            a=np.asarray(a,dtype=np.float64);a=np.interp(np.arange(0,len(a)-1,r),np.arange(len(a)),a);a=drive(trim(a),dr)
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',str(f)],input=a.astype('f4').tobytes(),check=True)
    sys.exit()
out.mkdir(exist_ok=True);idx={'lines':[[key(l['s']),l['how']] for l in lines if spoken(l)],'voices':{}}
for v in VOICES:
    b=b'';sizes=[]
    for l in lines:
        s=spoken(l)
        if s:
            c=(work/v/(hashlib.sha1((s+l['how']+repr(VOICES[v])+repr(HOW[l['how']])).encode()).hexdigest()[:16]+'.mp3')).read_bytes();b+=c;sizes.append(len(c))
    (out/(v+'.bin')).write_bytes(b);idx['voices'][v]={'h':hashlib.sha1(b).hexdigest()[:8],'n':sizes}
(out/'index.json').write_text(json.dumps(idx,separators=(',',':')));print(len(idx['lines']),'lines',sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
