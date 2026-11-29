(() => {
const by=id=>document.getElementById(id), search=by('family-search'), filter=by('family-rank'), list=by('family-list'), note=by('family-note'), dataNote=by('data-note'), dist=by('rank-distribution');
const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;};
const set=(id,val)=>{if(by(id))by(id).textContent=val;};
let profiles=[],loaded=false;
function render(){if(!list||!loaded)return;const q=(search?.value||'').trim().toLocaleLowerCase('de'),rank=filter?.value||'';
const visible=profiles.filter(m=>(!rank||m.rank===rank)&&(m.name+' '+m.rank).toLocaleLowerCase('de').includes(q));const groups=new Map();
for(const m of visible){if(!groups.has(m.rank))groups.set(m.rank,[]);groups.get(m.rank).push(m);}
list.replaceChildren();for(const [rank,people] of groups){const group=add(list,'article',undefined,'family-group');add(group,'h3',rank+' · '+people.length);const cards=add(group,'div',undefined,'family-grid');for(const m of people){const card=add(cards,'div',undefined,'family-card');const initial=add(card,'span',[...m.name][0]?.toUpperCase()||'U','initial');initial.setAttribute('aria-hidden','true');const text=add(card,'div');add(text,'strong',m.name);add(text,'small',m.rank);}}
if(note)note.textContent=visible.length+' von '+profiles.length+' öffentlichen Profilen'+(visible.length===0?' · Keine passenden Profile.':'');
}
search?.addEventListener('input',render);filter?.addEventListener('change',render);by('family-clear')?.addEventListener('click',()=>{if(search)search.value='';if(filter)filter.value='';render();search?.focus();});
fetch('./members.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
if(!Array.isArray(data.members))throw Error();profiles=data.members.filter(m=>m&&typeof m.name==='string'&&m.name.trim()).map(m=>({name:m.name,rank:typeof m.rank==='string'&&m.rank.trim()?m.rank:'Clanmitglied'})).sort((a,b)=>a.name.localeCompare(b.name,'de'));
const total=Number.isInteger(data.count)&&data.count>=profiles.length?data.count:null, ranks=new Map();for(const p of profiles)ranks.set(p.rank,(ranks.get(p.rank)||0)+1);
set('member-total',total??'—');set('member-public',profiles.length);set('member-ranks',ranks.size);
if(filter)for(const rank of [...ranks.keys()].sort((a,b)=>a.localeCompare(b,'de'))) {const e=add(filter,'option',rank);e.value=rank;}
if(dist){dist.replaceChildren();if(!ranks.size)add(dist,'p','Noch keine freigegebenen Rangdaten.');for(const [rank,count] of [...ranks].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'de'))){const row=add(dist,'div',undefined,'family-group');add(row,'h3',rank+' · '+count+' ('+Math.round(count/profiles.length*100)+' %)');const bar=add(row,'progress');bar.max=profiles.length;bar.value=count;bar.setAttribute('aria-label',rank+': '+count+' von '+profiles.length+' öffentlichen Profilen');bar.style.width='100%';bar.style.accentColor='#d58cce';}}
if(total!==null){const delta=total-3;set('history-summary','29.11.2026: 3 Mitglieder • Jetzt: '+total+' Mitglieder'+(delta===0?' • Unverändert':' • '+(delta>0?'+':'')+delta));}else set('history-summary','Aktuelle Mitgliederzahl nicht verfügbar');
if(dataNote)dataNote.textContent='Aktuelle öffentliche Claninformationen. Nicht freigegebene Profile werden nicht angezeigt.';loaded=true;render();
}).catch(()=>{const msg=location.protocol==='file:'?'Die Dateivorschau kann Mitgliederdaten blockieren. Nutze die lokale Web-Vorschau.':'Mitgliederdaten konnten momentan nicht geladen werden.';if(note)note.textContent=msg;if(dataNote)dataNote.textContent=msg;if(dist)dist.textContent=msg;set('history-summary','Aktuelle Daten nicht verfügbar');});
})();