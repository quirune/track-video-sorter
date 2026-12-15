import {readFile,writeFile,mkdir} from 'node:fs/promises';
const types={'index.html':'text/html; charset=utf-8','app.js':'application/javascript; charset=utf-8','sort.js':'application/javascript; charset=utf-8','icon.svg':'image/svg+xml'};
const assets={};for(const [n,type] of Object.entries(types))assets['/'+n]={type,body:await readFile('web/'+n,'utf8')};
for(const [path,type,source] of [['/apple-touch-icon.png','image/png','apple-touch-icon.base64'],['/favicon.ico','image/x-icon','favicon.ico.base64'],['/favicon-32.png','image/png','favicon-32.png.base64']])assets[path]={type,base64:(await readFile('web/'+source,'utf8')).trim()};
await mkdir('dist',{recursive:true});await writeFile('dist/worker.mjs','const ASSETS = '+JSON.stringify(assets)+';\n'+await readFile('worker/index.js','utf8'));
