// Runs the engine and the G-code generator outside the browser
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
export const sample=src('sample.txt').trim();
export const settings={variety:.75,tremor:.35,drift:.6,spacing:.8,fatigue:.35,mistakes:0,size:1,slant:0,gap:4.7,hyph:true,hyph2:true,paperW:182,paperH:253.5,top:35,bottom:12,rule:8.15,left:19.5,right:6,speed:38,pen:.52,pressure:1,banned:new Set()};
export const {Writer,layout,finish,makeGcode,A1}=vm.runInThisContext(`(()=>{const DATA=${src('letters.json')};\n${src('engine.js').replace('"use strict";','')}\n${src('gcode.js')}\nreturn{Writer,layout,finish,makeGcode,A1}})()`);
