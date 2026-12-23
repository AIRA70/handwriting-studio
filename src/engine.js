"use strict";
const U=1/(DATA.px*DATA.q);           // stored unit -> mm
const isA=c=>/[a-zA-Z]/.test(c), isL=c=>/[a-z]/.test(c), isU=c=>/[A-Z]/.test(c);
function dec(a){const n=a.length/2,x=new Float32Array(n),y=new Float32Array(n);let p=0,q=0;for(let i=0;i<n;i++){p+=a[2*i];q+=a[2*i+1];x[i]=p*U;y[i]=q*U}return{x,y}}
const SAMPLES={};                // letter -> [sample]
const WORDS=DATA.words.map((w,wi)=>{
  const L=w.L.map((l,k)=>{const m=dec(l[0]),n=m.x.length;
    return{wi,k,id:w.i+':'+k,c:w.w[k],m,ex:l[1].map(dec),l:l[2],r:l[3],w:l[4]&&l[4].length===n?Float32Array.from(l[4],q=>q/50/.56):null,first:k===0&&!w.mid,last:k===w.L.length-1&&!w.mid,n:w.L.length,
      ey:m.y[0],xy:m.y[n-1],v:w.v||0,syn:w.syn||0,bad:w.ex.includes(k),nsL:w.ns.includes(k),nsR:w.ns.includes(k+1),uses:-99}});
  L.forEach(s=>{(SAMPLES[s.c]=SAMPLES[s.c]||[]).push(s)});return L});
function dirAt(m,end){const n=m.x.length,j=Math.min(7,n-1);const a=end?n-1-j:0,b=end?n-1:j;return Math.atan2(m.y[b]-m.y[a],m.x[b]-m.x[a])}
for(const c in SAMPLES)SAMPLES[c].forEach(s=>{s.ed=dirAt(s.m,false);s.xd=dirAt(s.m,true)});
function mul32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function h2(s,i,j){let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);h^=h>>>16;return (h>>>0)/2147483648-1}
const sm=t=>t*t*(3-2*t);
function n2(s,x,y){const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);const a=h2(s,i,j),b=h2(s,i+1,j),c=h2(s,i,j+1),d=h2(s,i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const n1=(s,x)=>n2(s,x,.5);
const BC={};function breakCost(a,b){const key=a+b;if(BC[key])return BC[key];const A=SAMPLES[a],B=SAMPLES[b],m=new Float32Array(A.length*B.length);
  B.forEach((s,i)=>A.forEach((p,j)=>{let dd=Math.abs(p.xd-s.ed);if(dd>Math.PI)dd=2*Math.PI-dd;m[i*A.length+j]=(p.wi===s.wi&&p.k===s.k-1)?1e8:1.6+Math.abs(p.xy-s.ey)*(/[nmuvwr]/.test(s.c)?5.5:3.2)+dd*.8+(s.nsL||p.nsR?500:0)+(!p.r&&isL(p.c)?.5:0)+(!s.l&&isL(s.c)?.3:0)}));return BC[key]=m}
for(const c in SAMPLES)SAMPLES[c].forEach((s,i)=>s.si=i);
class Writer{
  constructor(P,seed){this.P=P;this.r=mul32(seed*7919+13);this.seed=seed;this.banned=P.banned||new Set();this.missing=new Set();this.use=new Map();this.t=0}
  g(){let u=0;for(let i=0;i<6;i++)u+=this.r();return(u-3)/.7071}        // ~N(0,1)
  pick(word){ // choose which real samples make up this word (longest real runs + smoothest joins)
    const n=word.length,P=this.P,use=this.use,t=this.t;
    const cand=[...word].map(c=>{const a=(SAMPLES[c]||[]).filter(s=>!this.banned.has(s.id));const g=a.filter(s=>!s.bad);return g.length?g:a});
    let prev=null;
    for(let i=0;i<n;i++){
      const cs=cand[i],C=new Float32Array(cs.length),B=new Int32Array(cs.length).fill(-1);
      const ix=new Map();if(i)cand[i-1].forEach((s,j)=>ix.set(s.wi*64+s.k,j));
      // best break predecessors bucketed by exit height
      for(let a=0;a<cs.length;a++){const s=cs[a];
        let c=this.r()*.55*(.4+P.variety);
        const lu=use.get(s.id);if(lu!==undefined)c+=2.6*Math.exp(-(t-lu)/(cs.length>6?160:40));
        if(isA(s.c)){const st=i===0||!isA(word[i-1]),en=i===n-1||!isA(word[i+1]);if(st&&!s.first)c+=isU(s.c)?0:1.6;if(!st&&s.first)c+=1.7;if(en&&!s.last&&s.c!=='y')c+=2.2;if(!en&&s.last)c+=/[yg]/.test(s.c)?6:1.1;if(!en&&!s.r&&isL(s.c))c+=2.5}
        if(s.v&&isL(s.c))c+=.8;
        if(i===0){C[a]=c;continue}
        let best=1e9,bj=-1;
        const con=ix.get(s.wi*64+s.k-1);
        if(con!==undefined){best=prev[con];bj=con}
        const pc=cand[i-1],M=breakCost(pc[0].c,s.c),na=SAMPLES[pc[0].c].length,o=s.si*na;
        for(let j=0;j<pc.length;j++){const q=prev[j]+M[o+pc[j].si];if(q<best){best=q;bj=j}}
        C[a]=c+best;B[a]=bj}
      cand[i].B=B;prev=C}
    let a=0;for(let j=1;j<prev.length;j++)if(prev[j]<prev[a])a=j;
    const out=[];for(let i=n-1;i>=0;i--){out.push(cand[i][a]);a=cand[i].B[a]}
    out.reverse().forEach(s=>use.set(s.id,t));return out}
  // returns {strokes:[{x:[],y:[],k}],w}; y up, mm, baseline 0
  word(text,opt={}){ // contractions: write each side of the apostrophe as its own piece, tick in between
    if(/^[^']+'[^']+$/.test(text)){const parts=text.split("'"),out=[];let ox=0,fin=[];
      [parts[0],"'",parts[1]].forEach((p,k)=>{const w=this.word1(p,opt);if(!w.strokes.length)return;if(k)ox+=k===1?.15:.05;w.strokes.forEach(s=>{s.x=s.x.map(v=>v+ox);fin.push(s)});ox+=w.w});
      return{strokes:fin,w:ox,letters:[]}}
    return this.word1(text,opt)}
  word1(text,opt={}){
    const P=this.P;this.t++;
    const chars=[...text].filter(c=>{if(SAMPLES[c]&&SAMPLES[c].length)return true;this.missing.add(c);return false});
    if(!chars.length)return{strokes:[],w:0};
    const S=this.pick(chars.join(''));
    const strokes=[],late=[];let cur=null,ox=0,maxx=0;const letters=[];
    for(let i=0;i<S.length;i++){
      const s=S[i],p=S[i-1],n=s.m.x.length;
      const run=p&&p.wi===s.wi&&p.k===s.k-1;
      let join,dy=0,con=null;
      if(!p){let mn=1e9;for(let q=0;q<n;q++)mn=Math.min(mn,s.m.x[q]);s.ex.forEach(e=>{if(isU(s.c))for(const v of e.x)mn=Math.min(mn,v)});ox=-mn;join=false}
      else if(run)join=!!(p.r&&s.l);
      else{
        join=isA(p.c)&&isA(s.c)&&!(p.v&&!p.r)&&!(isU(p.c)&&isU(s.c))&&!(s.v&&isU(s.c));
        if(join){ox=cur.x[cur.x.length-1]-s.m.x[0];dy=cur.y[cur.y.length-1]-s.m.y[0]}
        if(join&&isU(p.c)&&Math.abs(dy)>1.7&&n>6&&P.capjoin!==false){join=false;dy=0;con=this.link(cur,s,cur.x[cur.x.length-1]+.35+.3*Math.abs(cur.y[cur.y.length-1]-s.m.y[0])-s.m.x[0]);ox=con.ox}
        else if(!con){let mn=1e9;for(const v of s.m.x)mn=Math.min(mn,v);s.ex.forEach(e=>{for(const v of e.x)mn=Math.min(mn,v)});
          let gap=isU(p.c)&&isU(s.c)?.45+.35*this.r():isA(p.c)&&isA(s.c)?.12+.18*this.r():/[.,;:!?)]/.test(s.c)?1.1+1.2*this.r():.8+.8*this.r();ox=maxx-mn+gap;
          if(P.capjoin!==false&&isL(p.c)&&isU(s.c)&&cur&&n>6&&cur.y[cur.y.length-1]-s.m.y[0]<2.2){ // run the exit of the last letter up into the capital
            // small letter into a capital: a short link into the capital's near side, then the capital is its own stroke
            const e=cur.x.length-1,x0=cur.x[e],y0=cur.y[e];let b=-1,bd=1e9;
            for(let q=0;q<n;q++){const d=Math.hypot(s.m.x[q]+ox-x0,(s.m.y[q]-y0-.25)*1.6);if(d<bd){bd=d;b=q}}
            const x1=s.m.x[b]+ox,y1=s.m.y[b],L=Math.hypot(x1-x0,y1-y0);
            if(L>.15&&L<3.2&&x1>x0&&y1-y0<1.3){const k=Math.min(6,e);let ux=x0-cur.x[e-k],uy=y0-cur.y[e-k];const m=Math.hypot(ux,uy)||1;ux=Math.max(.5,ux/m);uy/=m;const a=L*.4,N=Math.max(3,Math.ceil(L/.1));
              for(let q=1;q<=N;q++){const t=q/N,z=1-t;cur.x.push(z*z*x0+2*z*t*(x0+ux*a)+t*t*x1);cur.y.push(z*z*y0+2*z*t*(y0+uy*a)+t*t*y1);cur.w.push(.95)}}}}}
      // blend vertical mismatch across the seam so the ink truly connects
      const X=[],Y=[];let acc=0;const R=2.2;
      for(let q=0;q<n;q++){if(q)acc+=Math.hypot(s.m.x[q]-s.m.x[q-1],s.m.y[q]-s.m.y[q-1]);const w=join&&!run?Math.max(0,1-acc/R):0;X.push(s.m.x[q]+ox);Y.push(s.m.y[q]+dy*.55*w*w*(3-2*w))}
      if(join&&!run&&cur){let a=0;const e=cur.x.length-1;for(let q=e;q>=0&&a<R;q--){const w=1-a/R;cur.y[q]-=dy*.45*w*w*(3-2*w);if(q)a+=Math.hypot(cur.x[q]-cur.x[q-1],cur.y[q]-cur.y[q-1])}}
      if(con)for(const q of con){cur.x.push(q[0]);cur.y.push(q[1]);cur.w.push(.95)}
      if((!join&&!con)||!cur){cur={x:[],y:[],w:[],k:'m'};strokes.push(cur)}
      const at=cur.x.length;
      for(let q=join?1:0;q<n;q++){cur.x.push(X[q]);cur.y.push(Y[q]);cur.w.push(s.w?s.w[q]:1)}
      if((join&&!run)||con){const H=con?9:13,lo=Math.max(1,at-H),hi=Math.min(cur.x.length-1,at+H);for(let it=0;it<26;it++){const c0={x:cur.x.slice(lo-1,hi+1),y:cur.y.slice(lo-1,hi+1)};for(let q=lo;q<hi;q++){const j=q-lo+1,u=Math.cos((q-at)/H*Math.PI/2),g=.5*u*u;cur.x[q]=c0.x[j]*(1-g)+g*(c0.x[j-1]+c0.x[j+1])/2;cur.y[q]=c0.y[j]*(1-g)+g*(c0.y[j-1]+c0.y[j+1])/2}}}
      letters.push({s:cur,a:Math.max(0,at-1),b:cur.x.length,c:s.c});
      for(const v of X)maxx=Math.max(maxx,v);
      for(const e of (/[ij]/.test(s.c)?s.ex.slice(0,1):s.ex)){const o={x:[],y:[],k:/[ijt]/.test(s.c)?s.c:'e'};
        let jx=0,jy=0;if(o.k!=='e'){jx=this.g()*.08*P.variety;jy=this.g()*.06*P.variety}
        for(let q=0;q<e.x.length;q++){o.x.push(e.x[q]+ox+jx);o.y.push(e.y[q]+jy);if(o.k==='e')maxx=Math.max(maxx,o.x[q])}
        (o.k==='e'?strokes:late).push(o);if(o.k==='e'&&i<S.length-1&&isU(s.c)&&cur.k==='m'){/* keep cursive body continuous */}}
    }
    // a dot must never sit on a t-bar, or it reads as a second dot
    for(const d of late)if(d.k==='i'){const cx=d.x.reduce((a,b)=>a+b)/d.x.length,cy=Math.min(...d.y);
      for(const b of late)if(b.k==='t'&&cx>Math.min(...b.x)-.75&&cx<Math.max(...b.x)+.75){const need=Math.max(...b.y)+.85-cy;if(need>0&&cy>Math.min(...b.y)-.8)d.y=d.y.map(v=>v+need)}}
    let all=strokes.concat(late);
    if(opt.over&&letters.length>1){ // went over one letter a second time
      const l=letters[Math.floor(this.r()*letters.length)];const ax=this.g()*.12,ay=this.g()*.12;all.push({x:l.s.x.slice(l.a,l.b).map(v=>v+ax),y:l.s.y.slice(l.a,l.b).map(v=>v+ay),k:'o',w:l.s.w&&l.s.w.slice(l.a,l.b)})}
    if(opt.skip){const k=all.findIndex(s=>s.k==='i'||s.k==='t');if(k>=0)all.splice(k,1)}
    this.deform(all,opt);
    let mn=1e9,mx=-1e9;all.forEach(s=>{for(const v of s.x){mn=Math.min(mn,v);mx=Math.max(mx,v)}});
    all.forEach(s=>{for(let i=0;i<s.x.length;i++)s.x[i]-=mn});
    return{strokes:all,w:mx-mn,letters}}
  link(cur,s,ox){ // a pen movement from the end of one letter to the start of the next
    const n=s.m.x.length,e=cur.x.length-1,x0=cur.x[e],y0=cur.y[e],x1=s.m.x[0]+ox,y1=s.m.y[0],k=Math.min(6,e),L=Math.hypot(x1-x0,y1-y0);
    let ux=x0-cur.x[e-k],uy=y0-cur.y[e-k],m=Math.hypot(ux,uy)||1;ux=Math.max(.35,ux/m);uy=uy/m;
    if(y1<y0-.5){ux=.5*ux+.5*(x1-x0)/L;uy=.5*uy+.5*(y1-y0)/L}
    let vx=s.m.x[Math.min(6,n-1)]-s.m.x[0],vy=s.m.y[Math.min(6,n-1)]-s.m.y[0];m=Math.hypot(vx,vy)||1;vx/=m;vy/=m;
    if(vy<-.2&&y1-y0>1.5){vx=.75;vy=.35} // the capital starts downwards: arrive over the top
    const a=L*.38,N=Math.max(4,Math.ceil(L/.1)),con=[];con.ox=ox;
    for(let q=1;q<N;q++){const t=q/N,z=1-t;con.push([z*z*z*x0+3*z*z*t*(x0+ux*a)+3*z*t*t*(x1-vx*a)+t*t*t*x1,z*z*z*y0+3*z*z*t*(y0+uy*a)+3*z*t*t*(y1-vy*a)+t*t*t*y1])}
    return con}
  deform(all,opt){ // human variation: shape drift, slant, size, tremor
    const P=this.P,sd=(this.r()*1e6)|0,f=1+(opt.fatigue||0)*P.fatigue;
    const E=opt.env==null?1:opt.env,V=P.variety*f*E,T=P.tremor*f*E,DE=.5+.5*E;
    const shear=(P.slant||0)/57.3+this.g()*.012*P.drift*f*DE,rot=this.g()*.0025*P.drift*f*DE,sx=1+this.g()*.018*V,sy=1+this.g()*.02*V;
    const Z=P.size*(opt.scale||1),q=opt.squeeze||1;
    all.forEach((s,si)=>{let a=0;const n=s.x.length,nx=new Array(n),ny=new Array(n);
      // movement noise grows with speed: tight loops/turns (slow, controlled) stay faithful, long fast strokes vary more
      let c=new Float32Array(n);for(let i=0;i<n;i++){const A=Math.max(0,i-5),B=Math.min(n-1,i+5);let d=Math.abs(Math.atan2(s.y[B]-s.y[i],s.x[B]-s.x[i])-Math.atan2(s.y[i]-s.y[A],s.x[i]-s.x[A]));if(d>Math.PI)d=2*Math.PI-d;c[i]=1/(1+2.4*d)}
      for(let it=0;it<3;it++){const c0=c.slice();for(let i=1;i<n-1;i++)c[i]=(c0[i-1]+c0[i]+c0[i+1])/3}
      for(let i=0;i<n;i++){let x=s.x[i],y=s.y[i];if(i)a+=Math.hypot(x-s.x[i-1],y-s.y[i-1]);
        const ci=c[i];let X=x+V*ci*(.025*n2(sd,x/6,y/5)),Y=y+V*ci*(.022*n2(sd+2,x/6,y/5));
        Y*=1+.012*V*n1(sd+4,x/9);X+=.035*V*n1(sd+5,x/9);
        X+=T*.006*n1(sd+20+si,a/1.6);Y+=T*.006*n1(sd+120+si,a/1.6);
        X=X*sx*q+Y*shear;Y=Y*sy;const X2=X-Y*rot,Y2=Y+X*rot;nx[i]=X2*Z;ny[i]=Y2*Z}
      s.x=nx;s.y=ny})}
}
function norm(t){return t.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/\r/g,'').replace(/\t/g,'  ')}
function badVersion(w,r){const a=[...w],n=a.length,V='aeiou',sub={e:'a',a:'e',i:'e',o:'a',u:'o',c:'s',s:'c',t:'d',d:'t',n:'m',m:'n',r:'n',l:'t',b:'d',g:'q',y:'i',p:'b'};
  const lo=i=>a[i].toLowerCase();let out=null;
  for(let tr=0;tr<6&&!out;tr++){const k=r(),b=a.slice(),i=1+Math.floor(r()*(n-1)),j=Math.min(n-1,i+1+Math.floor(r()*(n-2)));
    if(k<.3&&n>2)b.splice(i,1);                              // missing letter
    else if(k<.44&&n>=6){const q=b.slice();q.splice(Math.max(i,j),1);q.splice(Math.min(i,j),1);if(q.length>=3)out=q.join('');} // two letters missing
    else if(k<.62)b.splice(i,0,b[i]);                         // doubled letter
    else if(k<.78&&i<n-1){[b[i],b[i+1]]=[b[i+1],b[i]]}        // swapped neighbours
    else if(k<.9&&sub[lo(i)]&&i>0)b[i]=sub[lo(i)];             // wrong letter
    else if(n>=5){b.splice(i,0,V[Math.floor(r()*5)])}          // extra vowel
    if(!out){const t=b.join('');if(t.toLowerCase()!==w.toLowerCase())out=t}}
  return out||w.slice(0,-1)}
function wavy(W,x0,x1,y,amp){const n=Math.max(6,Math.round((x1-x0)/.5)),s={x:[],y:[],k:'l'},sd=(W.r()*1e6)|0,tl=W.g()*.012;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;s.x.push(x);s.y.push(y+amp*n1(sd,x/9)+amp*.1*n1(sd+1,x/2.4)+tl*(x-x0))}return s}
// text -> pages of strokes in paper mm (y down)
function layout(text,P,seed){
  const W=new Writer(P,seed),pages=[];let page=null,row=0,x=0,ld=null,walk=0;
  const rows=Math.floor((P.paperH-P.top-P.bottom)/P.rule);
  const newPage=()=>{page={strokes:[],words:[]};pages.push(page);row=0;pgn++};
  const newLine=()=>{if(!page)newPage();else row++;if(row>=rows)newPage();
    walk=.7*walk+W.g()*.2*P.drift;x=P.left+Math.max(-1.2,walk)+.4*W.r();
    ld={sd:(W.r()*1e6)|0,tilt:W.g()*.0004*P.drift,off:W.g()*.03*P.drift};};
  const es=(W.r()*1e6)|0;let pgn=0;const env=X=>Math.min(1.1,Math.max(.12,.6+.55*n2(es,X/46,row*.75+pgn*5.3)));
  const total=Math.max(1,text.length);let done=0;
  const baseY=X=>P.top+row*P.rule-(.05+ld.off+ld.tilt*(X-P.left)+.04*P.drift*env(X)*n1(ld.sd,X/38));
  const right=P.paperW-P.right;
  const put=(w,info)=>{const jy=W.g()*.035*P.drift,x0=x,by=baseY(x);const tl=(baseY(x+w.w)-by)/Math.max(1,w.w);
    for(const s of w.strokes){const o={x:s.x.map(v=>v+x0),y:s.x.map((v,i)=>by+tl*v-s.y[i]-jy),k:s.k,row,w:s.w};page.strokes.push(o)}
    page.words.push({x0,x1:x0+w.w,row,info});x+=w.w};
  const gap=()=>P.gap*P.size*Math.exp(W.g()*.3*Math.min(1.6,P.spacing));
  let ul=null;const endUL=()=>{if(ul&&x>ul.x0){const s=wavy(W,ul.x0-.6*W.r(),ul.x1+.8*W.r(),0,.28);const b=baseY(ul.x0)+1.5+.5*W.r();s.y=s.y.map(v=>b+v);s.row=row;page.strokes.push(s)}ul=null};
  norm(text).split('\n').forEach(par=>{
    newLine();let first=true,under=false;
    const ind=par.match(/^ */)[0].length;x+=ind*1.6;
    const toks=par.trim().split(/\s+/).filter(Boolean);
    for(let tok of toks){
      const fat=done/total;done+=tok.length+1;
      let on=false,off=false;if(tok[0]==='_'&&tok.length>1){on=true;tok=tok.slice(1)}
      const m=tok.match(/^(.*)_([.,:;!?]*)$/);if(m){off=true;tok=m[1]+m[2]}
      if(on)under=true;
      if(!tok)continue;
      if(!first)x+=gap();
      const o={fatigue:fat,env:env(x)},alpha=tok.replace(/[^a-zA-Z]/g,'');
      const mk=W.r()<P.mistakes/100&&alpha.length>2&&!under;let kind=mk?W.r():1;
      if(mk&&kind<.8){ // misspelled, struck out, rewritten
        const bw=W.word(badVersion(alpha,W.r),o);
        if(x+bw.w<right){const h=W.r();const a=x;put(bw,'struck');const n=h<.3?2:1;for(let i=0;i<n;i++){const s=wavy(W,a-.8,x+.8*W.r(),0,.3);const b=baseY(a)-(.9+.5*W.r())*P.size-i*.5;s.y=s.y.map(v=>b+v);s.row=row;page.strokes.push(s)}x+=gap()*.8}
      }else if(mk)o.skip=true;
      let w=W.word(tok,o);
      const rem=right-x;
      if(w.w>rem&&!first){
        if(w.w*.92<=rem){w=W.word(tok,{...o,squeeze:rem/w.w*.985});if(w.w>rem+1.5){newLine();w=W.word(tok,o)}}
        else{
          let cut=0;if(P.hyph&&/^[a-zA-Z]+[.,;:]?$/.test(tok)&&alpha.length>=7&&rem>12){const per=w.w/tok.length;
            for(let c=Math.min(alpha.length-3,Math.floor((rem-3)/per));c>=3;c--){const V=/[aeiouy]/i;if(/[A-Z]/.test(tok[c]))continue;if((V.test(tok[c-1])&&!V.test(tok[c])&&V.test(tok[c+1]||'')&&!/e[sd]?$/.test(tok.slice(c+1).replace(/[^a-z]/g,'')))||(tok[c-1]===tok[c]&&!V.test(tok[c]))){cut=c;break}}}
          if(cut&&W.r()<.75){const a=W.word(tok.slice(0,cut),o);if(a.w<rem+1){put(a,tok);const hx=x;x+=.7;put(W.word('-',o),'-');if(ul)ul.x1=hx;endUL();newLine();if(P.hyph2){put(W.word('-',o),'-');x+=.8}tok=tok.slice(cut);w=W.word(tok,o)}else{endUL();newLine()}}
          else{if(under&&ul)endUL();newLine()}
        }}
      if(under&&!ul)ul={x0:x,x1:x};
      
      const x0=x;put(w,tok);
      if(ul){ul.x1=x;if(off){if(m&&m[2])ul.x1=x-2.2;endUL();under=false}}
      first=false}
    if(ul)endUL();under=false});
  return{pages,missing:[...W.missing],writer:W}}
// pen physics: resample, speed from curvature + acceleration limits, width from speed
function physics(s,P,sd){
  const n0=s.x.length;if(n0<2)return null;let L=[0];for(let i=1;i<n0;i++)L.push(L[i-1]+Math.hypot(s.x[i]-s.x[i-1],s.y[i]-s.y[i-1]));
  const T=L[n0-1];if(T<.01)return{x:[s.x[0],s.x[0]+.05],y:[s.y[0],s.y[0]],v:[3,3],w:[P.pen*1.25,P.pen*1.25]};
  const n=Math.max(2,Math.ceil(T/.1)),x=[],y=[],rw=[],hw=s.w&&s.w.length===n0;
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0,j=0;i<=n;i++){const t=T*i/n;while(j<n0-2&&L[j+1]<t)j++;const u=(t-L[j])/Math.max(1e-6,L[j+1]-L[j]);const a=Math.max(0,j-1),d=Math.min(n0-1,j+2);x.push(cr(s.x[a],s.x[j],s.x[j+1],s.x[d],u));y.push(cr(s.y[a],s.y[j],s.y[j+1],s.y[d],u));rw.push(hw?s.w[j]+(s.w[j+1]-s.w[j])*Math.min(1,Math.max(0,u)):1)}
  const N=x.length,v=new Array(N),vm=P.speed,st=T/n,A=vm*22;
  for(let i=0;i<N;i++){const a=Math.max(0,i-3),b=Math.min(N-1,i+3);let k=0;if(i>a&&b>i){const h1=Math.atan2(y[i]-y[a],x[i]-x[a]),h2_=Math.atan2(y[b]-y[i],x[b]-x[i]);let d=Math.abs(h2_-h1);if(d>Math.PI)d=2*Math.PI-d;k=d/(3*st)}
    v[i]=vm*Math.min(1.25,Math.max(.16,Math.pow(Math.max(k,.12)/.45,-1/3)))*(1+.08*n1(sd+7,i*st/4))}
  v[0]=Math.min(v[0],vm*.2);v[N-1]=Math.min(v[N-1],vm*(s.k==='m'?.45:.3));
  for(let i=1;i<N;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*A*st));for(let i=N-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*A*st));
  const pr=P.pressure,sp=hw?.04:.2; // real strokes carry their own measured width; synthetic ones fall back on speed
  const w=v.map((q,i)=>P.pen*Math.max(.45,1+pr*((rw[i]-1)+sp*(.62-Math.min(1.2,q/vm))+(hw?0:.1*n1(sd+9,i*st/1.3)))));
  if(s.k==='i'||s.k==='d')for(let i=0;i<N;i++)w[i]*=1.2;
  return{x,y,v,w}}
function finish(pg,P){if(!pg.phys){pg.phys=pg.strokes.map((s,i)=>{const q=physics(s,P,i*31+5);if(q)q.row=s.row;return q}).filter(Boolean)}return pg.phys}
