const {classify,title}=require('./web/sort.js');const assert=require('node:assert/strict');
const roster=[{id:'a',year:2024,name:'青木',kana:'あおき'},{id:'b',year:2023,name:'渡辺',kana:'わたなべ'},{id:'c',year:2024,name:'石井',kana:'いしい'}];
function x(id,block,menu,run,people,min){return{id,name:id,capturedAt:'2026-12-15T16:'+String(min).padStart(2,'0')+':00',block,menu,run,people}}
const input=[x('s1','short','150',1,['a','b'],1),x('l1','long','300',1,[],0),x('t1','short','150',1,['c'],2),x('s2','short','150',2,['b','a'],3),x('t2','short','150',2,[],4),x('s3','short','150',3,['a','c'],5),x('t3','short','150',3,['b','c'],6),x('m1','short','100',1,['a'],7)];
const result=classify(input);assert.deepEqual(result.items.map(i=>i.id),['s1','s2','s3','t1','t2','t3','m1','l1']);assert.equal(result.estimates.t2.uncertain,true);assert.equal(title(input[0],roster),'20261215 150①渡辺青木');assert.equal(title(input[1],roster),'20261215 300①');console.log('sort tests passed');
const {normalizeKana,matchesMember,rememberMembers,recentMembers,sortedMembers}=require('./web/sort.js');
const people=[{id:'a',year:2024,name:'青木',kana:'あおきはる'},{id:'b',year:2023,name:'渡辺',kana:'わたなべゆう'},{id:'c',year:2024,name:'石井',kana:'いしいあき'}];
assert.equal(matchesMember(people[0],'はる'),true);
assert.equal(matchesMember(people[0],'アオキ ハル'),true);
assert.equal(matchesMember(people[0],'ゆう'),false);
assert.equal(normalizeKana('アオキ　ハル'),'あおきはる');
let history=rememberMembers({},'2026-12-15',['a','b']);history=rememberMembers(history,'2026-12-15',['c','a']);history=rememberMembers(history,'2026-12-16',['b']);
assert.deepEqual(recentMembers(history,'2026-12-15',people).map(m=>m.id),['c','a','b']);
assert.deepEqual(recentMembers(history,'2026-12-16',people).map(m=>m.id),['b']);
assert.deepEqual(recentMembers(history,'2026-12-17',people),[]);
assert.deepEqual(sortedMembers(['a','b','c'],people).map(m=>m.id),['b','a','c']);
console.log('roster and daily recent selection tests passed');

const special=[{id:'y',year:2021,name:'山田',kana:''},{id:'zero',year:0,name:'田中',kana:''},{id:'one',year:'1',name:'佐藤',kana:''},{id:'blank',year:'',name:'不明',kana:''},{id:'twenty',year:25,name:'木村',kana:''}];assert.deepEqual(sortedMembers(special.map(m=>m.id),special).map(m=>m.id),['zero','one','twenty','y','blank']);

const {visibleMembers}=require('./web/sort.js');const sampleRoster=Array.from({length:38},(_,i)=>({id:String(i),year:i,name:'選手'+i,kana:'せんしゅ'}));const suggestions=visibleMembers(sampleRoster,['37','36','35','34','33','32','31'],['30'],'');assert.equal(suggestions.recent.length,6);assert.equal(suggestions.recent.length+suggestions.rest.length,12);assert(suggestions.rest.some(m=>m.id==='30'));assert(suggestions.rest.some(m=>m.id==='0'));const found=visibleMembers(sampleRoster,[],[],'せんしゅ');assert.equal(found.rest.length,38);
