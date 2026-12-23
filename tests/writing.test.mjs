import test from 'node:test';
import assert from 'node:assert/strict';
import {Writer,layout,settings as P} from './load.mjs';
const WORDS='initial fission little until city living this with tiny bitten thirty physics yellow played system kidney dividing mitigate titles eleven bubble hello people letter believe settle kettle helped shelf buildings initiative possibility'.split(' ');
const count=(w,c)=>[...w].filter(q=>q===c).length;
function crosses(x,y){for(let i=0;i<x.length-3;i++)for(let j=i+3;j<x.length-1;j++){
  const r=[x[i+1]-x[i],y[i+1]-y[i]],s=[x[j+1]-x[j],y[j+1]-y[j]],q=[x[j]-x[i],y[j]-y[i]],c=r[0]*s[1]-r[1]*s[0],t=(q[0]*s[1]-q[1]*s[0])/c,u=(q[0]*r[1]-q[1]*r[0])/c;
  if(t>=0&&t<1&&u>=0&&u<1)return true}return false}
test('every i has one dot, every t one bar, and loop letters close',()=>{
  for(let seed=1;seed<=10;seed++){const W=new Writer(P,seed);for(const w of WORDS){const o=W.word(w,{env:.6});
    assert.equal(o.strokes.filter(s=>s.k==='i').length,count(w,'i'),`dots in "${w}"`);
    assert.equal(o.strokes.filter(s=>s.k==='t').length,count(w,'t'),`bars in "${w}"`);
    for(const l of o.letters)if('elbhkgy'.includes(l.c))assert.ok(crosses(l.s.x.slice(l.a,l.b),l.s.y.slice(l.a,l.b)),`open loop: ${l.c} in "${w}"`)}}});
test('capitals next to each other stay separate',()=>{
  const W=new Writer(P,3);for(const w of['DNA','INDIA','DPS']){const o=W.word(w,{env:.6});assert.equal(new Set(o.letters.map(l=>l.s)).size,w.length,w)}});
test('the same seed writes the same page, a new seed does not',()=>{
  const a=s=>JSON.stringify(layout('The same words again',P,s).pages[0].strokes.map(q=>[...q.x]));
  assert.equal(a(5),a(5));assert.notEqual(a(5),a(6))});
