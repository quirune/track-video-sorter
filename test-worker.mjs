import assert from 'node:assert/strict';
import worker from './dist/worker.mjs';
const env={APP_USER:'test-user',APP_PASSWORD:'test-password',SESSION_SECRET:'test-secret-for-unit-testing-only',GOOGLE_CLIENT_ID:'test-id',GOOGLE_CLIENT_SECRET:'test-secret',GOOGLE_REFRESH_TOKEN:'test-refresh',SPREADSHEET_ID:'test-sheet'};
const origin='https://example.test';let uploadDone=false,hasItem=false,legacyMode=false,storedRows=[['id-a',2024,'山田','やまだはなこ']];
const fetchOriginal=globalThis.fetch;
globalThis.fetch=async(input,opts={})=>{const u=new URL(input),m=opts.method||'GET';const J=j=>new Response(JSON.stringify(j),{headers:{'Content-Type':'application/json'}});
 if(u.hostname==='oauth2.googleapis.com')return J({access_token:'mock-access',expires_in:3600});
 if(u.hostname==='sheets.googleapis.com'){
  if(u.pathname.endsWith('/test-sheet'))return J({sheets:legacyMode?[{properties:{sheetId:2,title:'Members'}}]:[{properties:{sheetId:1,title:'MembersV2',gridProperties:{rowCount:1001,columnCount:4}}}]});
  if(u.pathname.includes('/values/MembersV2'))return J({values:storedRows});
  if(u.pathname.includes('/values/Members!'))return J({values:[['23','田中'],['2024年度','佐藤'],['', '鈴木'],['2023','田中'],['2025','']]});
  if(u.pathname.endsWith(':batchUpdate')){const requests=JSON.parse(opts.body).requests;if(requests[0].addSheet){legacyMode=false;return J({replies:[{addSheet:{properties:{sheetId:1,gridProperties:{rowCount:1001,columnCount:4}}}}]})}storedRows=requests.at(-1).updateCells.rows.slice(1).map(r=>r.values.map(c=>c.userEnteredValue.numberValue??c.userEnteredValue.stringValue));return J({replies:[]})}
  if(u.pathname.includes('UploadLog'))return J({updates:{updatedRows:1}});
 }
 if(u.pathname.endsWith('/channels'))return J({items:[{id:'channel',snippet:{title:'Test channel'}}]});
 if(u.pathname.endsWith('/playlists'))return J({items:[{id:'playlist',snippet:{title:'2026.12'}}]});
 if(u.pathname==='/upload/youtube/v3/videos')return new Response(null,{status:200,headers:{Location:'https://www.googleapis.com/resume/mock'}});
 if(u.pathname==='/resume/mock'){const range=new Headers(opts.headers).get('Content-Range');if(range?.startsWith('bytes */'))return uploadDone?J({id:'video123'}):new Response(null,{status:308});uploadDone=true;return J({id:'video123'})}
 if(u.pathname.endsWith('/playlistItems')){if(m==='POST'){hasItem=true;return J({id:'item'})}return J({items:hasItem?[{id:'item'}]:[]})}
 throw Error('unexpected mock '+u.pathname)
};
function req(path,method='GET',payload,extra={}){return new Request(origin+path,{method,headers:{...(method==='GET'?{}:{Origin:origin}),...extra,...(payload!==undefined&&!(payload instanceof Uint8Array)?{'Content-Type':'application/json'}:{})},body:payload===undefined?undefined:payload instanceof Uint8Array?payload:JSON.stringify(payload)})}
const call=(...args)=>worker.fetch(req(...args),env);
assert.equal((await call('/api/roster')).status,401);
assert.equal((await call('/api/login','POST',{user:'test-user',password:'wrong'})).status,401);
const login=await call('/api/login','POST',{user:'test-user',password:'test-password'});assert.equal(login.status,200);
const c=login.headers.get('Set-Cookie');assert.match(c,/HttpOnly; Secure; SameSite=Strict/);const auth={Cookie:c.split(';')[0]};
assert.equal((await call('/api/session','GET',undefined,auth)).status,200);assert.equal((await call('/api/channel')).status,401);assert.deepEqual((await (await call('/api/channel','GET',undefined,auth)).json()).channels,[{id:'channel',title:'Test channel'}]);assert.equal((await call('/v2/icon.svg')).headers.get('Content-Type'),'image/svg+xml');assert.equal((await call('/v2/apple-touch-icon.png')).headers.get('Content-Type'),'image/png');const ico=await call('/favicon.ico?v=2');assert.equal(ico.headers.get('Content-Type'),'image/x-icon');assert.deepEqual([...new Uint8Array(await ico.arrayBuffer()).slice(0,4)],[0,0,1,0]);const png=await call('/favicon-32.png?v=2');assert.equal(png.headers.get('Content-Type'),'image/png');assert.deepEqual([...new Uint8Array(await png.arrayBuffer()).slice(0,8)],[137,80,78,71,13,10,26,10]);assert.match(await (await call('/')).text(),/<title>練習動画アップローダー<\/title>/);
assert.equal((await call('/api/roster','GET',undefined,auth)).status,200);
assert.equal((await call('/api/roster','PUT',{version:'x',members:[]},{...auth,Origin:'https://other.test'})).status,403);
legacyMode=true;const pre=await (await call('/api/roster','GET',undefined,auth)).json();assert.equal(pre.members.length,4);assert.deepEqual(pre.members.map(m=>m.year),[23,2024,'',2023]);assert.equal(pre.members[0].kana,'');assert.match(pre.version,/^legacy-/);const migrate=await call('/api/roster','PUT',{version:pre.version,members:pre.members},auth);assert.equal(migrate.status,200);assert.deepEqual((await migrate.json()).members,pre.members);
const start=await call('/api/uploads/start','POST',{title:'20261215 150①山田',capturedAt:'2026-12-15T16:00:00',menu:'150',block:'short',run:1,personNames:['山田'],mimeType:'video/mp4',fileSize:4},auth);assert.equal(start.status,200);
const {key}=await start.json();const uh={...auth,'X-Upload-Key':key};
assert.equal((await call('/api/uploads/status','POST',{},uh)).status,200);
const part=await call('/api/uploads/chunk','PUT',new Uint8Array([1,2,3,4]),{...uh,'X-Chunk-Start':'0','X-Chunk-End':'4'});assert.equal(part.status,200);assert.equal((await part.json()).done,true);
const finish=await call('/api/uploads/finish','POST',{},uh);assert.equal(finish.status,200);assert.equal((await finish.json()).videoId,'video123');
assert.equal((await call('/api/uploads/start','POST',{},{})).status,401);
globalThis.fetch=fetchOriginal;console.log('authenticated roster and simulated YouTube upload tests passed');
