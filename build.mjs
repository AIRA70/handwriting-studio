// Packs everything in src/ into one self-contained page: dist/handwriting-studio.html
import {readFileSync as read,writeFileSync,mkdirSync} from 'node:fs';
const src=f=>read(new URL('src/'+f,import.meta.url),'utf8'),safe=s=>s.replaceAll('</','<\\/');
const sample=safe(JSON.stringify(src('sample.txt').trim()));
const parts={CSS:src('style.css').trim(),LETTERS:safe(src('letters.json').trim()),ENGINE:src('engine.js'),GCODE:src('gcode.js'),APP:src('app.js').replace('/*SAMPLE*/',()=>sample)};
let html=src('index.html');
for(const [k,v] of Object.entries(parts)){if(!html.includes(`/*${k}*/`))throw Error('src/index.html has no slot for '+k);html=html.replace(`/*${k}*/`,()=>v)}
const out=new URL('dist/',import.meta.url);mkdirSync(out,{recursive:true});writeFileSync(new URL('handwriting-studio.html',out),html);
console.log(`dist/handwriting-studio.html  ${Math.round(html.length/1024)} KB`);
