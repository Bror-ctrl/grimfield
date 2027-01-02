"""Makes the radio: radio/*.mp3 and radio/index.json. Only needed when lines (radiolines.py) or songs change.
Voices are computer made with Chatterbox (MIT), set up as in tools/voices.py:  MODELDIR/cbm, MODELDIR/asr, MODELDIR/ref2.wav, ref7.wav
  python3 tools/radio.py voices MODELDIR WORKDIR PART PARTS      every take is checked with a speech recognizer; run PARTS of these side by side
  python3 tools/radio.py songs SONGDIR WORKDIR                   SONGDIR holds <FMA track id>.mp3 from huggingface.co/datasets/Lucasgitguy-co/FMA-CC0-Text-to-Music
  python3 tools/radio.py pack WORKDIR                            puts everything in radio/"""
import sys,json,re,pathlib,subprocess,hashlib
import numpy as np
from radiolines import LINES
out=pathlib.Path(__file__).parent.parent/'radio';SR=24000
VOICE={'dj':('ref7',.75,.45),'news':('ref2',.4,.5),'old':('',.6,.5)}      # recording to take the voice from, how much feeling, how closely it keeps to the pace
name=lambda l:hashlib.sha1(repr((l[2],VOICE[l[1]])).encode()).hexdigest()[:16]
def mp3(a,sr,f,rate,loud):
    r=np.sqrt(np.mean(a[np.abs(a)>.05*np.abs(a).max()]**2));a=np.tanh(a*(loud/r))*.95
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',rate,'-map_metadata','-1','-id3v2_version','0',str(f)],input=a.astype('f4').tobytes(),check=True)
def trim(a):
    a=a*(.8/max(1e-3,np.abs(a).max()));e=np.convolve(np.abs(a),np.ones(240)/240,'same');i=np.nonzero(e>.012)[0]
    a=a[max(0,i[0]-360):i[-1]+1400].copy();a[:120]*=np.linspace(0,1,120);a[-900:]*=np.linspace(1,0,900);return a
def voices(model,work,part,parts):
    import torch,difflib,sherpa_onnx,chatterbox.tts as C
    torch.set_num_threads(2);A=str(model/'asr/sherpa-onnx-whisper-base.en/base.en-')
    rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'encoder.int8.onnx',decoder=A+'decoder.int8.onnx',tokens=A+'tokens.txt',num_threads=2)
    num={'96.2':'ninetysixpointtwo','88.4':'eightyeightpointfour','207':'twoohseven','9':'nine'}
    def n(s):
        s=s.lower()
        for k,v in num.items():s=s.replace(k,v)
        return re.sub('[^a-z]','',s.replace('okay','ok').replace('saint','st'))
    def heard(a,t):
        b=np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype('f4');st=rec.create_stream();st.accept_waveform(16000,np.concatenate([np.zeros(4800,'f4'),b,np.zeros(8000,'f4')]));rec.decode_stream(st)
        return difflib.SequenceMatcher(None,n(t),n(st.result.text)).ratio(),st.result.text
    C.ChatterboxTTS.DEC_COND_LEN=5*C.S3GEN_SR;m=C.ChatterboxTTS.from_local(str(model/'cbm'),'cpu');now=None
    import copy;std=copy.deepcopy(m.conds)
    for l in sorted(LINES,key=lambda l:l[1])[part::parts]:
        f=work/(name(l)+'.npy')
        if f.exists():continue
        ref,ex,cf=VOICE[l[1]]
        if now!=l[1]:
            now=l[1]
            if ref:m.prepare_conditionals(str(model/(ref+'.wav')),exaggeration=ex)
            else:
                m.conds=copy.deepcopy(std);g=m.conds.gen;g['prompt_token']=g['prompt_token'][:,:125];g['prompt_token_len']=torch.full_like(g['prompt_token_len'],125);g['prompt_feat']=g['prompt_feat'][:,:250]
        best=(-1,None,'')
        for k in range(5):
            torch.manual_seed(170+k);a=trim(m.generate(l[2],exaggeration=ex,cfg_weight=cf)[0].numpy().astype(float));q,t=heard(a,l[2])
            if len(a)/SR>1.6+.1*len(l[2]):q-=.5        # much too long: it mumbled on
            if q>best[0]:best=(q,a,t)
            if q>=.95:break
        np.save(f,best[1].astype('f4'));print('LINE',l[0],round(best[0],2),k+1,round(len(best[1])/SR,2),'|',best[2] if best[0]<.95 else '',flush=True)
if sys.argv[1]=='voices':voices(pathlib.Path(sys.argv[2]),pathlib.Path(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]))
# ---- songs: [id in the game, FMA track, seconds to keep, artist, title]. All CC0 on the Free Music Archive
SONGS=[('s_dream',83574,150,'Emily Spray','Beautiful Dreamer'),('s_ualike',83340,150,'Rita Braga','Ua Like No A Like'),('s_coming',142249,150,'Alpha Hydrae','Won\'t See It Comin\''),
 ('s_flag',142242,140,'Alpha Hydrae','Under the Flag of the Trash'),('s_helice',141435,161,'Monplaisir','Hélice'),('s_dormir',141438,109,'Monplaisir','Dormir rien de plus'),
 ('s_sun',140391,118,'Komiku','Champ de tournesol'),('s_chill',145621,150,'Komiku','Chill Out Theme'),('s_walk',145633,150,'Komiku','Sad walk with sad melodica'),('s_corner',140402,150,'Komiku','Un coin loin du monde'),
 ('g_spoon',20089,175,'Florrie Forde','How\'d You Like to Spoon with Me?'),('g_dearie',20098,189,'Robert Nash','Take Me Up With You Dearie'),('g_jazz',20091,168,'Florrie Forde','We\'ve Got a Jazz Band Here'),('g_cuckoo',39184,178,'George P. Watson','Emmet\'s Cuckoo Song'),
 ('g_five',39178,135,'Lucas Gonze','Dodworth\'s Five Step'),('g_jig',39180,97,'Lucas Gonze','Horace Weston\'s Old Time Jig'),('g_waltz',39181,131,'Lucas Gonze','Death Valley Waltz'),('g_frog',39182,79,'Lucas Gonze','Frog in the Well')]
def dur(f):return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(f)],capture_output=True,text=True).stdout)
def songs(src,work):
    for i,t,keep,_,_ in SONGS:
        f=work/(i+'.mp3')
        if f.exists():continue
        a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',str(src/f'{t}.mp3'),'-af','silenceremove=start_periods=1:start_threshold=-45dB','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
        cut=len(a)>keep*SR;a=a[:int(keep*SR)].copy();n=int((5 if cut else .5)*SR);a[-n:]*=np.linspace(1,0,n)**1.5
        r=np.sqrt(np.mean(a.reshape(-1)[:len(a)//SR*SR].reshape(-1,SR)**2,axis=1));a*=.13/np.percentile(r,70)        # the louder parts of every song are equally loud
        a=np.where(np.abs(a)>.6,np.sign(a)*(.6+.35*np.tanh((np.abs(a)-.6)/.35)),a)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1','-id3v2_version','0',str(f)],input=a.astype('f4').tobytes(),check=True)
def pack(work):
    out.mkdir(exist_ok=True);say=b'';clips={};h=hashlib.sha1()
    for l in LINES:
        a=np.load(work/(name(l)+'.npy')).astype(float);f=work/(name(l)+'.mp3');mp3(a,SR,f,'40k',.17);b=f.read_bytes();clips[l[0]]=[round(dur(f),2),l[3] if len(l)>3 else l[2],len(say),len(b)];say+=b
    for i,_,_,who,t in SONGS:
        f=work/(i+'.mp3');b=f.read_bytes();h.update(b);(out/f.name).write_bytes(b);clips[i]=[round(dur(f),2),t+' · '+who]
    (out/'say.bin').write_bytes(say);h.update(say)
    js='// Made by tools/radio.py, do not edit. id: [seconds, words or title, and for speech: where it starts in radio/say.bin, bytes]\nconst RADIOV='+json.dumps(h.hexdigest()[:8])+',RCLIP='+json.dumps(clips,ensure_ascii=False,separators=(',',':')).replace('],"','],\n"')+';\n'
    (out.parent/'src/radiodata.js').write_text(js);print(len(clips),'clips',sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
if sys.argv[1]=='songs':songs(pathlib.Path(sys.argv[2]),pathlib.Path(sys.argv[3]))
if sys.argv[1]=='pack':pack(pathlib.Path(sys.argv[2]))
