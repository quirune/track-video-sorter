(function(root){'use strict';
const collator=new Intl.Collator('ja',{numeric:true});
const time=x=>new Date(x.capturedAt).getTime()||0;
const day=x=>String(x.capturedAt||'').slice(0,10);
const blockOrder={short:0,long:1};
const cmpTime=(a,b)=>time(a)-time(b)||collator.compare(a.name,b.name);
const unique=a=>[...new Set(a)];
function yearRank(y){const n=Number(y);return String(y??'').trim()&&Number.isFinite(n)?n:Infinity;}
function sortedMembers(ids,roster){return roster.filter(m=>ids.includes(m.id)).sort((a,b)=>yearRank(a.year)-yearRank(b.year)||collator.compare(a.kana||a.name,b.kana||b.name)||collator.compare(a.name,b.name));}
function normalizeKana(value){return String(value??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,'');}
function matchesMember(member,query){const q=normalizeKana(query);return !q||normalizeKana(member.kana).includes(q)||normalizeKana(member.name).includes(q);}
// Confirmed selections are snapshots, not individual taps. A correction replaces the old snapshot.
function confirmSelection(history,item){
 const remaining=history.filter(entry=>entry.id!==item.id);
 const people=unique(item.people||[]),date=day(item);
 return date&&people.length?[{id:item.id,date,people},...remaining]:remaining;
}
function forgetSelections(history,ids){return history.filter(entry=>!ids.includes(entry.id));}
function recentMembers(history,date,roster,excludeId){
 const map=new Map(roster.map(m=>[m.id,m]));
 return unique(history.filter(entry=>entry.date===date&&entry.id!==excludeId).flatMap(entry=>entry.people)).filter(id=>map.has(id)).map(id=>map.get(id));
}
// Candidate order is independent of the seniority order used in titles and the roster.
function compareCandidates(a,b){
 const ay=yearRank(a.year),by=yearRank(b.year);
 const yearOrder=ay===by?0:ay===Infinity?1:by===Infinity?-1:by-ay;
 return yearOrder||collator.compare(a.kana||a.name,b.kana||b.name)||collator.compare(a.name,b.name);
}
function visibleMembers(roster,recentIds,selectedIds,query='',limit=20){
 const matches=roster.filter(m=>matchesMember(m,query)).sort(compareCandidates);
 const byId=new Map(matches.map(m=>[m.id,m]));
 const recent=unique(recentIds||[]).map(id=>byId.get(id)).filter(Boolean);
 const recentSet=new Set(recent.map(m=>m.id));
 if(String(query).trim())return {recent:recent.sort(compareCandidates),rest:matches.filter(m=>!recentSet.has(m.id))};
 // Keep selected athletes visible, then fill the remaining slots from the full
 // confirmed history (most recent confirmations first), then the general roster.
 const ids=new Set(unique(selectedIds||[]).filter(id=>byId.has(id)));
 for(const m of recent){if(ids.size>=limit)break;ids.add(m.id)}
 for(const m of matches){if(ids.size>=limit)break;ids.add(m.id)}
 const visible=matches.filter(m=>ids.has(m.id));
 return {recent:visible.filter(m=>recentSet.has(m.id)),rest:visible.filter(m=>!recentSet.has(m.id))};
}
function title(item,roster){const num=Number(item.run)||1;return day(item).replaceAll('-','')+' '+(item.menu||'')+(num<=20&&num>0?String.fromCodePoint(0x245f+num):num)+sortedMembers(item.people||[],roster).map(m=>m.name).join('');}
function classify(items){
 const buckets=new Map();
 for(const x of items){const key=JSON.stringify([day(x),x.block,x.menu]);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(x);}
 const ordered=[...buckets.values()].sort((a,b)=>day(a[0]).localeCompare(day(b[0]))||(blockOrder[a[0].block]??2)-(blockOrder[b[0].block]??2)||Math.min(...a.map(time))-Math.min(...b.map(time))||collator.compare(a[0].menu,b[0].menu));
 const result=[];const estimates={};
 for(const bucket of ordered){
  const groups=[];const runs=unique(bucket.map(x=>Number(x.run)||1)).sort((a,b)=>a-b);
  for(const run of runs){
   const clips=bucket.filter(x=>(Number(x.run)||1)===run).sort(cmpTime);
   const previous=groups.length;const assigned=new Map(),used=new Set();
   const candidates=[];
   clips.forEach((x,i)=>groups.forEach((g,j)=>{let p=x.people||[],q=g.last.people||[];let overlap=p.filter(v=>q.includes(v)).length;let exact=p.length&&p.length===q.length&&overlap===p.length; if(overlap)candidates.push({i,j,score:(exact?1000:0)+overlap*100+overlap/(p.length+q.length)*10-Math.abs(i-j)});}));
   candidates.sort((a,b)=>b.score-a.score||a.i-b.i||a.j-b.j);
   for(const c of candidates)if(!assigned.has(c.i)&&!used.has(c.j)){assigned.set(c.i,c.j);used.add(c.j);}
   // Remaining videos use shooting-order positions, without pretending uncertain assignments are confirmed.
   clips.forEach((x,i)=>{if(assigned.has(i))return;let avail=Array.from({length:previous},(_,j)=>j).filter(j=>!used.has(j)).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i)||a-b);let j=avail[0];if(j===undefined){j=groups.length;groups.push({items:[],last:x});}assigned.set(i,j);used.add(j);});
   clips.forEach((x,i)=>{let j=assigned.get(i),g=groups[j],prior=g.items.length>0,overlap=(x.people||[]).some(v=>(g.last.people||[]).includes(v));estimates[x.id]={group:j+1,uncertain:!(x.people||[]).length||(prior&&!overlap)};g.items.push(x);g.last=x;});
  }
  groups.forEach(g=>result.push(...g.items.sort((a,b)=>(Number(a.run)||1)-(Number(b.run)||1)||cmpTime(a,b))));
 }
 return {items:result,estimates};
}
const api={classify,title,sortedMembers,cmpTime,normalizeKana,matchesMember,confirmSelection,forgetSelections,recentMembers,visibleMembers};if(typeof module!=='undefined')module.exports=api;else root.TrackSort=api;
})(typeof globalThis!=='undefined'?globalThis:this);
