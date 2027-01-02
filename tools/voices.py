"""Makes the survivors' spoken lines (voice/*.bin and voice/index.json). Only needed when lines or voices change.
The voices are computer made with Chatterbox (MIT, https://github.com/resemble-ai/chatterbox), in its own voice and in three made-up
voices from Supertonic, so no real person is copied. Every take is checked with a speech recognizer and garbled ones are made again.
  pip install chatterbox-tts "setuptools<81" sherpa-onnx soundfile
  MODELDIR/cbm: ve, t3_cfg and s3gen .safetensors, tokenizer.json, conds.pt from huggingface.co/ResembleAI/chatterbox
  MODELDIR/asr: sherpa-onnx-whisper-base.en from the sherpa-onnx releases. MODELDIR/ref4.wav, ref2.wav, ref7.wav: the made-up voices
  node tools/voicelines.js > lines.json; python3 tools/voices.py lines.json MODELDIR WORKDIR [voice ...]
With voice names only those are made (so several can run side by side, about 10 s a line); without, everything in WORKDIR is packed."""
import sys,json,re,pathlib,subprocess,hashlib
import numpy as np
lines=json.load(open(sys.argv[1]));model=pathlib.Path(sys.argv[2]);work=pathlib.Path(sys.argv[3]);only=sys.argv[4:]
out=pathlib.Path(__file__).parent.parent/'voice';SR=24000
VOICES={'s1':'ref4','s2':'ref2','b1':'','b2':'ref7'}      # game name: recording to take the voice from. s = for slim bodies, b = for broad ones
HOW={'talk':(.6,.5),'firm':(.7,.5),'shout':(1.05,.35)}          # how much feeling, and how closely it keeps to the pace
# lines that hold a name are spoken without it, and a few are written for the eye
SAY={'NAME! Help us!':'Help us!','Hey, it\'s NAME!':'Hey, it\'s you!','I know you. You\'re NAME. Stay back!':'I know you. Stay back!','That\'s NAME. Careful, everyone':'Careful, everyone!','NAME! No!':'No! No!','You killed NAME!':'You killed them!','They got NAME!':'They got them!','Still alive, NAME? Good':'Still alive? Good.','lol':'','haha nice':'Nice!','Still here. Ha':'Still here.','ok get them':'Okay, get them!','yo, friendly':'Yo! Friendly!','Ow! What was that for?':'Ow! What was that for?'}
SAYV={('s1','Zombie!'):'Zombies!'}      # this voice cannot get the line right
def spoken(l,v=''):
    s=SAYV.get((v,l['s']),SAY.get(l['s']));s=re.sub(r',? ?NAME','',l['s']) if s is None else s
    s=re.sub(r'\bok\b','okay',s,flags=re.I).lstrip('.').strip()
    if l['how']=='shout':s=s.replace('. ','! ').rstrip('.')+('' if s[-1:] in'!?' else '!')
    return s[:1].upper()+s[1:]+('' if s[-1:] in'.!?' else '.') if s else ''
key=lambda s:re.sub(r'[^a-z0-9#]','',s.replace('NAME','#').lower())      # the same as in src/speak.js
def trim(a):
    a=a*(.8/max(1e-3,np.abs(a).max()));e=np.convolve(np.abs(a),np.ones(240)/240,'same');i=np.nonzero(e>.012)[0]
    a=a[max(0,i[0]-360):i[-1]+1400].copy();a[:120]*=np.linspace(0,1,120);a[-900:]*=np.linspace(1,0,900);return a
name=lambda v,l:hashlib.sha1((spoken(l,v)+repr(HOW[l['how']])+'chatterbox'+VOICES[v]).encode()).hexdigest()[:16]
if only:
    import torch,difflib,sherpa_onnx,chatterbox.tts as C
    torch.set_num_threads(2);A=str(model/'asr/sherpa-onnx-whisper-base.en/base.en-')
    rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'encoder.int8.onnx',decoder=A+'decoder.int8.onnx',tokens=A+'tokens.txt',num_threads=2)
    n=lambda s:re.sub('[^a-z]','',s.lower().replace('okay','ok').replace('10','ten').replace('2','two'))
    def heard(a,t):
        b=np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype('f4');st=rec.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(4800,'f4'),b,np.zeros(8000,'f4')]));rec.decode_stream(st)
        return difflib.SequenceMatcher(None,n(t),n(st.result.text)).ratio()
    C.ChatterboxTTS.DEC_COND_LEN=5*C.S3GEN_SR;m=C.ChatterboxTTS.from_local(str(model/'cbm'),'cpu')      # 5 s of the voice is enough and twice as fast as 10
    for v in only:
        d=work/v;d.mkdir(parents=True,exist_ok=True)
        if VOICES[v]:m.prepare_conditionals(str(model/(VOICES[v]+'.wav')),exaggeration=.9)
        else:g=m.conds.gen;g['prompt_token']=g['prompt_token'][:,:125];g['prompt_token_len']=torch.full_like(g['prompt_token_len'],125);g['prompt_feat']=g['prompt_feat'][:,:250]
        for l in lines:
            s=spoken(l,v);f=d/(name(v,l)+'.mp3')
            if not s or f.exists():continue
            best=(-1,None)
            for k in range(5):
                torch.manual_seed(70+k);a=trim(m.generate(s,exaggeration=HOW[l['how']][0],cfg_weight=HOW[l['how']][1])[0].numpy().astype(float))
                q=heard(a,s)-(.5 if len(a)/SR>1.2+.1*len(s) else 0)        # much too long: it mumbled on
                if q>best[0]:best=(q,a)
                if q>=.93:break
            a=best[1];r=np.sqrt(np.mean(a[np.abs(a)>.02*np.abs(a).max()]**2));a=np.tanh(a*(.17/r)*1.05)*.95
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1','-write_xing','0','-id3v2_version','0',str(f)],input=a.astype('f4').tobytes(),check=True)
            print('LINE',v,round(best[0],2),k+1,round(len(a)/SR,2),s,flush=True)
    sys.exit()
out.mkdir(exist_ok=True);idx={'lines':[[key(l['s']),l['how']] for l in lines if spoken(l)],'voices':{}}
for v in VOICES:
    b=b'';sizes=[]
    for l in lines:
        s=spoken(l,v)
        if s:
            c=(work/v/(name(v,l)+'.mp3')).read_bytes();b+=c;sizes.append(len(c))
    (out/(v+'.bin')).write_bytes(b);idx['voices'][v]={'h':hashlib.sha1(b).hexdigest()[:8],'n':sizes}
(out/'index.json').write_text(json.dumps(idx,separators=(',',':')));print(len(idx['lines']),'lines',sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
