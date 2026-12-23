const $=s=>document.querySelector(s);
const P={variety:.75,tremor:.35,drift:.6,spacing:.8,fatigue:.35,mistakes:2,size:1,slant:0,gap:4.7,hyph:true,hyph2:true,paperW:182,paperH:253.5,top:35,bottom:12,rule:8.15,left:19.5,right:6,speed:38,pen:.52,pressure:1,banned:new Set()};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('hw_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('hw_'+k,JSON.stringify(v))}catch(e){}}};
P.banned=new Set(store.get('ban',[]));
const SL1=[['variety','Letter shape variation',0,2.5,.05],['tremor','Hand tremor',0,3,.05],['drift','Baseline and slant drift',0,2.5,.05],['spacing','Uneven word gaps',0,2.5,.05],['pressure','Speed and pressure in the ink',0,2.5,.05],['fatigue','Getting tired down the page',0,1.5,.05],['mistakes','Mistakes per 100 words',0,12,.5]];
const SL2=[['size','Letter size',.7,1.4,.01],['gap','Word gap (mm)',2,8,.1],['rule','Line spacing (mm)',6,12,.05],['top','First line from top (mm)',10,60,.5],['left','Left start (mm)',8,40,.5],['right','Right margin (mm)',2,30,.5],['slant','Extra slant (degrees)',-15,20,.5],['pen','Pen width (mm)',.2,1,.01],['speed','Pen speed (mm/s)',10,80,1]];
const MOOD={neat:{variety:.5,tremor:.2,drift:.35,spacing:.6,fatigue:.15,mistakes:0,pressure:.8},normal:{variety:.75,tremor:.35,drift:.6,spacing:.8,fatigue:.35,mistakes:2,pressure:1},rushed:{variety:1.3,tremor:.8,drift:1.2,spacing:1.5,fatigue:.9,mistakes:5,pressure:1.4}};
const outs={};
function mkS(host,list){for(const[k,l,a,b,s]of list){const d=document.createElement('label');d.className='s';d.innerHTML=`<span>${l}</span><output></output><input type="range" min="${a}" max="${b}" step="${s}">`;const i=d.querySelector('input'),o=d.querySelector('output');i.value=P[k];o.textContent=P[k];i.oninput=()=>{P[k]=+i.value;o.textContent=+i.value;later()};outs[k]=()=>{i.value=P[k];o.textContent=P[k]};host.append(d)}}
mkS($('#sl1'),SL1);mkS($('#sl2'),SL2);
let seed=store.get('seed',5),R=null,pi=0,anim=0,tm=0;
const later=()=>{clearTimeout(tm);tm=setTimeout(write,130)};
$('#txt').value=store.get('txt',null)??/*SAMPLE*/;
function write(){stop();store.set('txt',$('#txt').value);R=layout($('#txt').value,P,seed);if(!R.pages.length)R.pages=[{strokes:[],words:[]}];pi=Math.min(pi,R.pages.length-1);$('#msg').textContent=R.missing.length?'No sample for: '+R.missing.join(' ')+' (skipped)':'';draw()}
const INK='#15192b';
function ruled(c,k,w,h,top,rule,n){c.fillStyle='#fefefe';c.fillRect(0,0,w*k,h*k);c.strokeStyle='#74777d';c.lineWidth=Math.max(.6,.14*k);c.beginPath();for(let i=-1;i<n;i++){const y=(top+i*rule)*k;c.moveTo(0,y);c.lineTo(w*k,y)}c.stroke()}
function paper(c,k){if(!$('#showpaper').checked){c.fillStyle='#fff';c.fillRect(0,0,P.paperW*k,P.paperH*k);return}ruled(c,k,P.paperW,P.paperH,P.top,P.rule,Math.floor((P.paperH-P.top-8)/P.rule)+1);c.beginPath();for(const x of[P.left-5.4,P.left-4.4]){c.moveTo(x*k,0);c.lineTo(x*k,P.paperH*k)}const y=(P.top-P.rule-.9)*k;c.moveTo(0,y);c.lineTo(P.paperW*k,y);c.stroke()}
// gel ink as it looks in the scans: mid grey on quick strokes, darker where the pen lands, slows down or crosses its own line
function tones(ph){if(ph.toned)return ph;ph.toned=1;const H=new Map(),C=.3,key=(x,y)=>Math.floor(x/C)*4096+Math.floor(y/C);let L=0;
 ph.forEach((s,n)=>{const N=s.x.length,t=new Float32Array(N),o=new Float32Array(N);let d=0;const D=[0];for(let i=1;i<N;i++)D.push(d+=Math.hypot(s.x[i]-s.x[i-1],s.y[i]-s.y[i-1]));
  const base=INKTONE+5*n1(9001,n*.7),vm=P.speed;
  for(let i=0;i<N;i++){const at=L+D[i];for(let a=-1;a<2&&!o[i];a++)for(let b=-1;b<2;b++){const q=H.get(key(s.x[i]+a*C,s.y[i]+b*C));if(q&&q.some(z=>Math.abs(z[2]-at)>1.1&&Math.hypot(z[0]-s.x[i],z[1]-s.y[i])<.24)){o[i]=1;break}}
   const k=key(s.x[i],s.y[i]);(H.get(k)||H.set(k,[]).get(k)).push([s.x[i],s.y[i],at])}
  L+=d+5;const dot=d<.9;
  for(let i=0;i<N;i++){let v=0,c=0;for(let q=Math.max(0,i-3);q<=Math.min(N-1,i+3);q++){v+=o[q];c++}
   const slow=1-Math.min(1,s.v[i]/(vm*.8));t[i]=dot?48:Math.max(30,base+6-30*Math.exp(-D[i]/.45)-13*Math.exp(-(d-D[i])/.3)-20*slow-20*v/c+9*n1(n*17+3,D[i]/1.1)+5*n1(n*17+8,D[i]/.35))}
  s.t=t});return ph}
const INKTONE=86;
function inkSeg(c,s,k,a,b){c.lineCap='round';c.lineJoin='round';const vel=$('#vel').checked;let i=a;while(i<b){const w=s.w[i],t=s.t?s.t[i]:60;let j=i+1;while(j<b&&Math.abs(s.w[j]-w)<.012&&(!s.t||Math.abs(s.t[j]-t)<3)&&j-i<10)j++;c.lineWidth=w*k;
 if(vel){const q=Math.min(1,s.v[i]/(P.speed*1.15));c.strokeStyle=`rgb(${Math.round(215*(1-q))},40,${Math.round(60+180*q)})`}else{const g=Math.round(t);c.strokeStyle=`rgb(${g},${g+1},${g-1})`}
 c.beginPath();c.moveTo(s.x[i]*k,s.y[i]*k);for(let q=i+1;q<=j;q++)c.lineTo(s.x[q]*k,s.y[q]*k);c.stroke();i=j}}
let GR=null;function grain(){if(GR)return GR;GR=document.createElement('canvas');GR.width=GR.height=256;const x=GR.getContext('2d'),d=x.createImageData(256,256);let r=7;for(let i=0;i<d.data.length;i+=4){r=(r*16807)%2147483647;const q=r/2147483647-.5;d.data[i]=d.data[i+1]=d.data[i+2]=q>0?255:0;d.data[i+3]=Math.abs(q)*52}x.putImageData(d,0,0);return GR}
// whole page of ink on its own layer, so the grain only touches the ink
function inkPage(c,ph,k){tones(ph);const l=document.createElement('canvas');l.width=c.canvas.width;l.height=c.canvas.height;const x=l.getContext('2d');x.globalCompositeOperation='darken';for(const s of ph)inkSeg(x,s,k,0,s.x.length-1);
 if(!$('#vel').checked){x.globalCompositeOperation='source-atop';const p=x.createPattern(grain(),'repeat'),z=Math.max(1,k*.12);p.setTransform(new DOMMatrix().scale(z,z));x.fillStyle=p;x.fillRect(0,0,l.width,l.height)}
 c.save();c.globalCompositeOperation='darken';if(k>6)c.filter=`blur(${(k*.028).toFixed(2)}px)`;c.drawImage(l,0,0);c.restore()}
let K=4;
function setup(){const z=$('#zoom').value,cv=$('#page'),dpr=Math.min(3,window.devicePixelRatio||1);const css=z==='fit'?Math.max(300,Math.min(1100,$('#stage').clientWidth-44)):793.7*z;K=Math.min(css*dpr,5200)/P.paperW;cv.width=Math.round(P.paperW*K);cv.height=Math.round(P.paperH*K);cv.style.width=css+'px';return cv.getContext('2d')}
function draw(){const c=setup(),pg=R.pages[pi],ph=finish(pg,P);paper(c,K);inkPage(c,ph,K);
 if($('#lifts').checked){c.strokeStyle='#d0552188';c.lineWidth=.12*K;c.beginPath();for(let i=1;i<ph.length;i++){const a=ph[i-1],b=ph[i];c.moveTo(a.x[a.x.length-1]*K,a.y[a.y.length-1]*K);c.lineTo(b.x[0]*K,b.y[0]*K)}c.stroke()}
 $('#pg').textContent=`Page ${pi+1} of ${R.pages.length}`;$('#prev').disabled=pi===0;$('#next').disabled=pi>=R.pages.length-1;
 let t=0;ph.forEach((s,i)=>{for(let j=1;j<s.x.length;j++)t+=Math.hypot(s.x[j]-s.x[j-1],s.y[j]-s.y[j-1])/Math.max(2,s.v[j]);t+=.22});$('#info').textContent=`about ${Math.max(1,Math.round(t/60))} min of pen time, ${ph.length} pen strokes`}
function stop(){cancelAnimationFrame(anim);anim=0;$('#play').textContent='Watch it write'}
$('#play').onclick=()=>{if(anim){stop();draw();return}const c=setup(),ph=tones(finish(R.pages[pi],P));paper(c,K);$('#play').textContent='Stop';let i=0,j=0,last=performance.now(),wait=0;const f=now=>{let dt=Math.min(.06,(now-last)/1000)*1.5;last=now;while(dt>0&&i<ph.length){const s=ph[i];if(wait>0){const w=Math.min(wait,dt);wait-=w;dt-=w;continue}const a=j;while(j<s.x.length-1&&dt>0){dt-=Math.hypot(s.x[j+1]-s.x[j],s.y[j+1]-s.y[j])/Math.max(2,s.v[j]);j++}inkSeg(c,s,K,a,j);if(j>=s.x.length-1){i++;j=0;wait=.1}}if(i<ph.length)anim=requestAnimationFrame(f);else{stop()}};anim=requestAnimationFrame(f)};
$('#again').onclick=()=>{seed=1+Math.floor(Math.random()*1e6);store.set('seed',seed);write()};
$('#txt').oninput=()=>{clearTimeout(tm);tm=setTimeout(write,350)};
$('#hyph').onchange=e=>{P.hyph=P.hyph2=e.target.checked;write()};['showpaper','lifts','vel','zoom'].forEach(i=>$('#'+i).onchange=()=>{stop();draw()});
$('#prev').onclick=()=>{pi--;stop();draw()};$('#next').onclick=()=>{pi++;stop();draw()};
document.querySelectorAll('#moods button').forEach(b=>b.onclick=()=>{Object.assign(P,MOOD[b.dataset.m]);for(const k in MOOD.neat)outs[k]();write()});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(R&&!anim&&$('#write').classList.contains('on'))draw()},200)});
function save(name,data,type){const a=document.createElement('a');a.href=data instanceof Blob?URL.createObjectURL(data):URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#svg').onclick=()=>{const ph=finish(R.pages[pi],P);save(`handwriting_page${pi+1}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="${P.paperW}mm" height="${P.paperH}mm" viewBox="0 0 ${P.paperW} ${P.paperH}"><g fill="none" stroke="${INK}" stroke-width="${P.pen}" stroke-linecap="round" stroke-linejoin="round">`+ph.map(s=>'<path d="M'+s.x.map((v,i)=>v.toFixed(2)+' '+s.y[i].toFixed(2)).join('L')+'"/>').join('')+'</g></svg>','image/svg+xml')};
$('#png').onclick=()=>$('#page').toBlob(b=>save(`handwriting_page${pi+1}.png`,b));
// plotter tab
function plMsg(t,ok){const m=$('#pl_msg');m.textContent=t;m.style.color=ok?'var(--acc)':''}
function plotter(){$('#pl_press').value=store.get('press',2);plDraw()}
function plDraw(){const cv=$('#bed'),W=P.paperW,H=P.paperH,host=$('#plstage');
  const k=Math.max(1.5,Math.min((host.clientWidth-40)/W,(innerHeight-150)/H)),dpr=Math.min(3,devicePixelRatio||1);
  cv.width=W*k*dpr;cv.height=H*k*dpr;cv.style.width=W*k+'px';cv.style.height=H*k+'px';const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  c.fillStyle='#fff';c.fillRect(0,0,W*k,H*k);
  if(R&&R.pages[pi]){for(const s of finish(R.pages[pi],P)){c.strokeStyle=INK;c.lineWidth=Math.max(.6,.35*k);c.lineJoin=c.lineCap='round';c.beginPath();s.x.forEach((x,i)=>i?c.lineTo(x*k,s.y[i]*k):c.moveTo(x*k,s.y[i]*k));c.stroke()}}
  const ox=P.left,oy=P.top;c.strokeStyle='#d22';c.lineWidth=2;c.beginPath();c.arc(ox*k,oy*k,6,0,7);c.moveTo(ox*k-10,oy*k);c.lineTo(ox*k+10,oy*k);c.moveTo(ox*k,oy*k-10);c.lineTo(ox*k,oy*k+10);c.stroke();
  c.fillStyle='#d22';c.font='12px Segoe UI,system-ui';c.fillText('START',ox*k-14,oy*k-16);
  c.strokeStyle='#999';c.lineWidth=1;c.strokeRect(.5,.5,W*k-1,H*k-1)}

$('#pl_go').onclick=()=>{const press=parseFloat($('#pl_press').value);let r;
  try{r=makeGcode(finish(R.pages[pi],P),{origin:{x:P.left,y:P.top},press,title:`page ${pi+1} of ${R.pages.length}`})}catch(e){plMsg(e.message);return}
  if(r.outside){plMsg('Not saved: the writing runs past the edge of the bed. Shorten the text or reduce the page size.');return}
  store.set('press',press);save(`handwriting_page${pi+1}.gcode`,r.gcode,'text/plain');plMsg(`Saved page ${pi+1}.`,1)};
$('#toplot').onclick=()=>document.querySelector('nav button[data-t=plotter]').click();
// letters
let cur='a';function letters(){const ks=Object.keys(SAMPLES).sort((a,b)=>(isL(a)?0:isU(a)?1:2)-(isL(b)?0:isU(b)?1:2)||a.localeCompare(b));const h=$('#keys');h.innerHTML='';ks.forEach(c=>{const b=document.createElement('button');b.innerHTML='<span></span><small></small>';b.firstChild.textContent=c;b.lastChild.textContent=SAMPLES[c].filter(s=>!s.bad).length;b.setAttribute('aria-pressed',c===cur);if(SAMPLES[c][0].syn)b.className='ph';b.onclick=()=>{cur=c;letters()};h.append(b)});
 const g=$('#grid');g.innerHTML='';SAMPLES[cur].filter(s=>!s.bad).forEach(s=>{const b=document.createElement('button');b.className='cell'+(P.banned.has(s.id)?' off':'');const c=document.createElement('canvas');c.width=224;c.height=240;b.append(c,s.syn?'placeholder':s.v?'from video':WORDS[s.wi].length>1?'in “'+DATA.words[s.wi].w+'”':'page');
 const x=c.getContext('2d'),k=14,by=150;x.strokeStyle='#c5c9d2';x.beginPath();x.moveTo(0,by);x.lineTo(224,by);x.stroke();let a=1e9,z=-1e9;[s.m,...s.ex].forEach(m=>m.x.forEach(v=>{a=Math.min(a,v);z=Math.max(z,v)}));const ox=112-(a+z)/2*k;x.strokeStyle=INK;x.lineWidth=.5*k;x.lineCap=x.lineJoin='round';[s.m,...s.ex].forEach(m=>{x.beginPath();m.x.forEach((v,i)=>x[i?'lineTo':'moveTo'](ox+v*k,by-m.y[i]*k));x.stroke()});
 b.onclick=()=>{P.banned.has(s.id)?P.banned.delete(s.id):P.banned.add(s.id);store.set('ban',[...P.banned]);b.classList.toggle('off')};g.append(b)})}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(q=>q.setAttribute('aria-selected',q===b));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.id===b.dataset.t));stop();({write,letters,plotter})[b.dataset.t]()});
write();
