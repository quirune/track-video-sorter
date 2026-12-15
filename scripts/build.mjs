import {readFile,writeFile,mkdir} from 'node:fs/promises';
const types={'index.html':'text/html; charset=utf-8','app.js':'application/javascript; charset=utf-8','sort.js':'application/javascript; charset=utf-8'};
const assets={};for(const [n,type] of Object.entries(types))assets['/'+n]={type,body:await readFile('web/'+n,'utf8')};
await mkdir('dist',{recursive:true});await writeFile('dist/worker.mjs','const ASSETS = '+JSON.stringify(assets)+';\n'+await readFile('worker/index.js','utf8'));
