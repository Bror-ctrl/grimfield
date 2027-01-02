// ---------- what can be played on the guitar ----------
// Greensleeves, Scarborough Fair, Amazing Grace and The Drunken Sailor are old traditional tunes that belong to everybody, set for guitar here.
// Last Light and Graveyard Blues were written for this game.
// frets on the six strings from the low E up. -1 is not played
const CHORD={Am:[-1,0,2,2,1,0],C:[-1,3,2,0,1,0],G:[3,2,0,0,0,3],D:[-1,-1,0,2,3,2],Em:[0,2,2,0,0,0],E:[0,2,2,1,0,0],F:[1,3,3,2,1,1],Fm7:[-1,-1,3,2,1,0],A:[-1,0,2,2,2,0],Dm:[-1,-1,0,2,3,1],E7:[0,2,0,1,0,0],A7:[-1,0,2,0,2,0],B7:[-1,2,1,2,0,2],D7:[-1,-1,0,2,1,2]};
const OPENS=[40,45,50,55,59,64],FREEC=['Em','G','C','D','Am','F','A','E'];
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=/^([A-G])(#?)(\d)$/.exec(s);return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]?1:0)};
// where a melody note is best taken: the highest string it can be reached on without going far up the neck
const onString=n=>{for(let i=5;i>=0;i--)if(n>=OPENS[i])return[i,n-OPENS[i]];return[0,Math.max(0,n-40)]};
const SONGS=[
  {n:'Last Light',bpm:76,beats:4,style:'arp',bars:'Am Fm7 C G Am Fm7 C E Am Fm7 C G Fm7 G Am Am',mel:`- - - - E5:1 -:1 C5:1 D5:1 E5:2 -:2 -:3 D5:1 C5:1 -:1 A4:1 B4:1 C5:2 A4:2 G4:2 C5:2 B4:3 -:1
    E5:1 -:1 G5:1 E5:1 D5:1 C5:1 A4:2 G4:1 C5:1 D5:1 E5:1 D5:3 B4:1 C5:1 D5:1 C5:1 A4:1 B4:1 A4:1 G4:1 B4:1 A4:4 -:4`},
  {n:'Greensleeves',bpm:112,beats:3,style:'waltz',pick:1,bars:'Am C G Em Am Am E E Am C G Em Am E Am Am C C G Em Am Am E E C C G Em Am E Am Am',mel:`A4:1 C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2 A4:1
    C5:2 D5:1 E5:1.5 F5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 A4:3
    G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:3
    G5:3 G5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:1.5 B4:.5 A4:1 G#4:1.5 F#4:.5 G#4:1 A4:3 A4:2`},
  {n:'Scarborough Fair',bpm:104,beats:3,style:'waltz',bars:'Am Am G Am C D Am Am Am C C G Am G G Am Am Am',mel:`A4:2 A4:1 E5:2 E5:1 B4:1.5 C5:.5 B4:1 A4:3 -:1 E5:1 G5:1 A5:1 G5:1 E5:1 F#5:1 D5:1 E5:1 E5:2 A5:1
    A5:2 A5:1 G5:2 E5:1 E5:1 D5:1 C5:1 B4:2 G4:1 A4:2 E5:1 D5:2 C5:1 B4:1 A4:1 G4:1 A4:3 A4:3 -:3`},
  {n:'Amazing Grace',bpm:84,beats:3,style:'waltz',pick:1,bars:'G G C G G G D D G G C G G D G G',mel:`D4:1 G4:2 B4:.5 G4:.5 B4:2 A4:1 G4:2 E4:1 D4:2 D4:1 G4:2 B4:.5 G4:.5 B4:2 A4:1 D5:5 B4:1
    D5:2 B4:.5 G4:.5 B4:2 A4:1 G4:2 E4:1 D4:2 D4:1 G4:2 B4:.5 G4:.5 B4:2 A4:1 G4:5`},
  {n:'The Drunken Sailor',bpm:176,beats:4,style:'strum',bars:'Am Am G G Am Am G Am Am Am G G Am Am G Am',mel:`E5:1 E5:.5 E5:.5 E5:1 E5:.5 E5:.5 E5:1 A4:1 C5:1 E5:1 D5:1 D5:.5 D5:.5 D5:1 D5:.5 D5:.5 D5:1 G4:1 B4:1 D5:1
    E5:1 E5:.5 E5:.5 E5:1 E5:.5 E5:.5 E5:1 F#5:1 G5:1 A5:1 G5:1 E5:1 D5:1 B4:1 A4:2 A4:2 E5:2 E5:1.5 E5:.5 E5:1 A4:1 C5:1 E5:1 D5:2 D5:1.5 D5:.5 D5:1 G4:1 B4:1 D5:1
    E5:2 E5:1.5 E5:.5 E5:1 F#5:1 G5:1 A5:1 G5:1 E5:1 D5:1 B4:1 A4:2 A4:2`},
  {n:'Graveyard Blues',bpm:104,beats:4,style:'boogie',bars:'E7 A7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7',mel:`-:2 G4:.67 A4:.33 B4:1 -:4 B4:.67 D5:.33 E5:1 D5:.67 B4:.33 A4:1 G4:.67 E4:1.33 -:2 -:2 G4:.67 A4:.33 C5:1 A4:1 -:3
    B4:.67 D5:.33 E5:1 G5:.67 E5:.33 D5:1 B4:2 -:2 F#5:.67 E5:.33 D5:1 B4:2 E5:.67 D5:.33 C5:1 A4:2 G4:.67 A4:.33 B4:.67 D5:.33 E4:2 B4:1 A4:1 F#4:1 B4:1`}];
// the whole song as a list of plucks, earliest first: {t seconds, s string, f fret, v loudness, u struck upwards, m part of the melody}
// part 0 plays the tune and its chords, part 1 (a friend who joins in) only chords, in another rhythm
const songMemo={};
function songOf(i,part=0){const key=i+'.'+part;if(songMemo[key])return songMemo[key];const S=SONGS[i],b=60/S.bpm,L=[],bars=S.bars.split(' '),lead=S.pick||0,chordAt=[];
  const put=(beat,s,f,v,u,m)=>f>=0&&L.push({t:beat*b,s,f,v,u:!!u,m:!!m});
  const strum=(beat,C,v,up,from=0)=>{let k=0;for(let j=0;j<6;j++){const s=up?5-j:j;if(C[s]<0||s<from||up&&s<2)continue;put(beat+k*(up?.012:.018)/b,s,C[s],v*(1-k*.05),up);k++}};
  bars.forEach((c,n)=>{const C=CHORD[c],at=lead+n*S.beats,low=C.findIndex(f=>f>=0);chordAt.push([at*b,c]);
    if(part){if(S.beats===3){strum(at+1,C,.2,false,2);strum(at+2,C,.2,false,2);put(at,low,C[low],.45)}else if(S.style==='arp'){strum(at,C,.3);strum(at+2,C,.2);strum(at+2.5,C,.16,true);strum(at+3.5,C,.16,true)}else{for(const q of[1,3])strum(at+q,C,.34,false,1);strum(at+1.66,C,.14,true);strum(at+3.66,C,.14,true);put(at,low,C[low],.5);put(at+2,low+1,C[low+1],.42)}return}
    if(S.style==='arp'){[low,3,4,2,5,3,4,2].forEach((s,k)=>put(at+k*.5,s,C[s],k?.3:.55));return}
    if(S.style==='waltz'){put(at,low,C[low],.55);put(at+1,3,C[3],.24);put(at+1.06,4,C[4],.2);put(at+2,2,Math.max(0,C[2]),.24);put(at+2.06,3,C[3],.2);return}
    if(S.style==='strum'){put(at,low,C[low],.5);strum(at+1,C,.24,false,2);put(at+2,Math.min(3,low+1),C[Math.min(3,low+1)],.42);strum(at+3,C,.24,false,2);strum(at+3.5,C,.14,true);return}
    // boogie: two low strings, the upper one walking up and back
    const r=c==='E7'?0:1,f0=c==='B7'?2:0;[2,2,4,4,5,5,4,4].forEach((w,k)=>{const at2=at+(k>>1)+(k&1?.66:0),v=k&1?.26:.42;put(at2,r,f0,v);put(at2+.01,r+1,f0+w,v*.9)})});
  if(!part){let at=0;for(const w of S.mel.trim().split(/\s+/)){const[n,d]=w.split(':');if(n!=='-'){const[s,f]=onString(midi(n));put(at,s,f,.8,false,true)}at+=+(d??1)}}
  L.sort((a,b)=>a.t-b.t);return songMemo[key]={L,len:(lead+bars.length*S.beats-(lead?lead:0))*b,chords:chordAt,b,lead:lead*b}}
