// Turns pen strokes (mm, page coordinates, y down) into G-code for a Bambu Lab A1 with a pen clipped to the toolhead.
// The file never homes and never heats. It parks over the start of the first line, waits while you clip the pen in, then writes.
const A1={
  bed:256,                  // usable bed, mm
  start:{x:34,y:245,z:30},  // nozzle position while the pen tip sits on the start of the first line. Depends on your pen mount.
  wait:90,                  // seconds to clip the pen in and line the page up
  lift:8,                   // pen lift between strokes, mm
  travel:7000,              // pen-up speed, mm/min
  minFeed:400,maxFeed:3000, // pen-down speed limits, mm/min
  accel:1200                // mm/s^2, low because a clipped-on pen shakes
};
// drop points that sit within e mm of a straight line
function rdp(p,e){if(p.length<3)return p;const a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;let m=-1,k=0;
  for(let i=1;i<p.length-1;i++){const d=Math.abs(dy*(p[i][0]-a[0])-dx*(p[i][1]-a[1]))/L;if(d>m){m=d;k=i}}
  return m>e?rdp(p.slice(0,k+1),e).slice(0,-1).concat(rdp(p.slice(k),e)):[a,b]}
// strokes: [{x:[],y:[],v:[]}]  origin: page position of the start point  press: how far below touch height to write, mm
function makeGcode(strokes,{origin,press,title=''},M=A1){
  if(!(press>=0&&press<=3))throw Error('Pen press must be between 0 and 3 mm.');
  const f=v=>v.toFixed(2),touch=M.start.z,up=touch+M.lift,down=touch-press;let outside=0;
  const pos=(x,y)=>{const X=M.start.x+x-origin.x,Y=M.start.y-(y-origin.y);if(!(X>=0&&X<=M.bed&&Y>=0&&Y<=M.bed))outside++;return`X${f(X)} Y${f(Y)}`};
  const g=['; Handwriting Studio: Bambu Lab A1 pen plotter. '+title,
    '; BEFORE STARTING: home the printer from its screen with the pen REMOVED. This file never homes.',
    `; pen touches paper at nozzle Z${f(touch)}, writes at Z${f(down)}, travels at Z${f(up)}`,
    'M104 S0 ; nozzle heater off','M140 S0 ; bed heater off','G90','G21',`M204 S${M.accel}`,
    `G1 Z${f(touch+20)} F900`,`G0 X${f(M.start.x)} Y${f(M.start.y)} F6000 ; over the start of the first line`,`G1 Z${f(touch)} F600`,'M400',
    `M400 S${M.wait} ; waits here, over the page (the normal pause command would drive to the waste chute)`,
    `G1 Z${f(up)} F900`];
  for(const s of strokes){
    let p=rdp(s.x.map((x,i)=>[x,s.y[i],s.v?s.v[i]:25]),.01);if(p.length<2)p=[p[0],[p[0][0]+.05,p[0][1],p[0][2]]];
    g.push(`G0 ${pos(p[0][0],p[0][1])} F${M.travel}`,`G1 Z${f(down)} F900`);
    for(let i=1;i<p.length;i++)g.push(`G1 ${pos(p[i][0],p[i][1])} F${Math.round(Math.min(M.maxFeed,Math.max(M.minFeed,p[i][2]*60)))}`);
    g.push(`G1 Z${f(up)} F1500`)}
  g.push(`G1 Z${f(up+20)} F900`,'M400','; done');
  return{gcode:g.join('\n')+'\n',outside}}
