import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,finish,makeGcode,A1,sample,settings as P} from './load.mjs';
const make=(text,press=2)=>makeGcode(finish(layout(text,P,5).pages[0],P),{origin:{x:P.left,y:P.top},press});
const full='The quick brown fox jumps over the lazy dog and keeps on running. '.repeat(30);
for(const [name,text] of [['sample',sample],['full page',full]])test(`G-code is safe: ${name}`,()=>{
  const {gcode,outside}=make(text);assert.equal(outside,0);
  assert.doesNotMatch(gcode,/G28/,'must not home with a pen fitted');
  assert.doesNotMatch(gcode,/M400 U1/,'printer pause parks the head away from the page');
  for(const m of gcode.matchAll(/M1(?:04|09|40|90) S(\d+)/g))assert.equal(m[1],'0','heaters stay off');
  let z=null,n=0;for(const line of gcode.split('\n')){const l=line.split(';')[0];if(!/^G[01] /.test(l))continue;n++;
    const v=k=>{const m=l.match(new RegExp(k+'(-?[\\d.]+)'));return m?+m[1]:null};
    if(v('X')!==null){assert.ok(v('X')>=0&&v('X')<=A1.bed&&v('Y')>=0&&v('Y')<=A1.bed,l);if(l.startsWith('G0')&&z!==null)assert.ok(z>A1.start.z,'travels with the pen down: '+l)}
    if(v('Z')!==null){z=v('Z');assert.ok(z>=A1.start.z-3,l)}}
  assert.ok(n>1000)});
test('press depth is limited',()=>{assert.throws(()=>make('hi',4));assert.throws(()=>make('hi',NaN))});
test('writing past the bed is reported',()=>{assert.ok(makeGcode([{x:[0,400],y:[35,35],v:[20,20]}],{origin:{x:0,y:35},press:1}).outside>0)});
