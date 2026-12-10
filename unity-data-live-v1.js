(() => {
const by=id=>document.getElementById(id), search=by('family-search'), filter=by('family-rank'), list=by('family-list'), note=by('family-note'), dataNote=by('data-note'), dist=by('rank-distribution');
const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;};
const set=(id,val)=>{if(by(id))by(id).textContent=val;};
let profiles=[],loaded=false,signature='',busy=false,timer=null; const memberList=by('member-list'),memberStatus=by('member-status');
const rankOrder = new Map([
  ['anführer', 51],
  ['führung', 51],
  ['co-anführer', 40],
  ['ko-anführer', 40],
  ['co-führung', 40],
  ['ko-führung', 40],
  ['administrator', 39],
  ['administration', 39],
  ['admin', 39],
  ['finanzleitung', 38],
  ['discordleitung', 37],
  ['supportleitung', 36],
  ['rekrutierungsleitung', 35],
  ['moderator', 34],
  ['supporter', 33],
  ['clanmitglied', 1],
  ['neuling', 0],
]);
const familyRankEmoji = new Map([
  ['Anführer', '👑'],
  ['Co-Anführer', '👑'],
  ['Administrator', '🔑'],
  ['Finanzleitung', '💰'],
  ['Discordleitung', '💬'],
  ['Supportleitung', '🛡️'],
  ['Rekrutierungsleitung', '📣'],
  ['Developmentleitung', '⚙️'],
  ['Eventleitung', '🎉'],
  ['Lagerleitung', '🗄️'],
  ['Builderleitung', '🏗️'],
  ['Farmerleitung', '🚜'],
  ['Kartenbauleitung', '🗺️'],
  ['Shopleitung', '🏪'],
  ['Leitungsebene', '⭐'],
  ['Kreditverwalter', '💳'],
  ['Finanzielle Verwaltung', '💰'],
  ['Moderator', '⚖️'],
  ['Supporter', '🎧'],
  ['Hilfe & Support', '🤝'],
  ['Sr. Rekrutierer', '🎯'],
  ['Rekrutierer', '👥'],
  ['Rekrutierung', '📣'],
  ['Werbemanager', '📢'],
  ['Eventhelfer +', '🎊'],
  ['Eventhelfer', '🎈'],
  ['Marketing & Events', '🎟️'],
  ['Developer', '💻'],
  ['Systemsicherheit', '🔒'],
  ['Website Verwaltung', '🌐'],
  ['Techniker', '🛠️'],
  ['Lagerhelfer', '📦'],
  ['Händler', '💰'],
  ['Builder', '🧱'],
  ['Redstone-Builder', '🔴'],
  ['Farmer', '🌾'],
  ['Kartenbauhelfer', '🧭'],
  ['Kartenbauer', '🗺️'],
  ['Kartenwerbung', '🪧'],
]);
familyRankEmoji.set('Clanmitglied', '⚔️');
const familyRankOrder = [...familyRankEmoji.keys()];
const familyRankByName = new Map(familyRankOrder.map(rank => [rank.toLocaleLowerCase('de'), rank]));
for (const [alias, rank] of [
  ['führung', 'Anführer'], ['ko-anführer', 'Co-Anführer'],
  ['co-führung', 'Co-Anführer'], ['ko-führung', 'Co-Anführer'],
  ['administration', 'Administrator'], ['admin', 'Administrator'],
]) {
  familyRankByName.set(alias, rank);
}
const familyRankIndex = new Map(familyRankOrder.map((rank, index) => [rank, index]));
let familyProfiles = [];
const familyMarkers = new Map([
  ['einfachmarissa', { symbol: '👑', label: 'Clanleitung' }],
  ['skullhed2626', { symbol: '•', displayName: 'Skullhead 2626' }],
  ['skullhead2626', { symbol: '•', displayName: 'Skullhead 2626' }],
]);

function publicProfile(member) {
  const name = member.name.trim();
  const rank = (typeof member.rank === 'string' ? member.rank.trim().replace(/^👑\s*/u, '') : '') || 'Clanmitglied';
  const rankLevel = Number.isFinite(member.rank_level)
    ? member.rank_level
    : rankOrder.get(rank.toLocaleLowerCase('de')) ?? 1;
  return { name, rank, rankLevel };
}

function familyRankLabel(rank) {
  const emoji = familyRankEmoji.get(rank);
  return emoji ? emoji + ' ' + rank : rank;
}

function familyRankNames(value) {
  return value.split(' / ').map(name => {
    const plain = name.replace(/^[^\p{L}\p{N}]+/u, '').trim();
    return familyRankByName.get(plain.toLocaleLowerCase('de')) ?? plain;
  }).filter(Boolean);
}

const familyTestProfiles = familyRankOrder.map(rank => ({ name: 'Test', rank, isTest: true }));

function familyMarker(name) {
  return familyMarkers.get(name.toLocaleLowerCase('de').replace(/\s+/gu, ''));
}

function render(){if(!list||!loaded)return;const q=(search?.value||'').trim().toLocaleLowerCase('de'),rank=filter?.value||'';
const visible=[...familyProfiles,...familyTestProfiles].filter(m=>(!rank||m.rank.split(' / ').includes(rank))&&`${m.name} ${familyMarker(m.name)?.displayName ?? ''} ${m.rank}`.toLocaleLowerCase('de').includes(q));const groups=new Map();
for (const member of visible) {
  const groupName = member.rank || 'Mitglieder';
  if (!groups.has(groupName)) groups.set(groupName, []);
  groups.get(groupName).push(member);
}
list.replaceChildren();for(const [rank,people] of [...groups].sort(([a],[b]) => (familyRankIndex.get(a) ?? familyRankIndex.size) - (familyRankIndex.get(b) ?? familyRankIndex.size))){
const group=add(list,'article',undefined,'family-group');
const heading = add(group, 'h3', familyRankLabel(rank));
const memberCount = people.filter(person => !person.isTest).length;
if (memberCount) add(heading, 'span', String(memberCount), 'family-group-count').setAttribute('aria-hidden', 'true');
const cards=add(group,'div',undefined,'family-grid');for(const m of people){const card=add(cards,'div',undefined,'family-card');const initial=add(card,'span',[...m.name][0]?.toUpperCase()||'U','initial');initial.setAttribute('aria-hidden','true');const text=add(card,'div');const marker = familyMarker(m.name);
const name = add(text, 'strong');
if (marker) {
  const symbol = add(name, 'span', marker.symbol + ' ');
  if (marker.label) symbol.setAttribute('aria-label', marker.label);
  else symbol.setAttribute('aria-hidden', 'true');
}
add(name, 'span', marker?.displayName ?? m.name);
if (m.isTest) add(text, 'small', 'Testprofil');
if (m.rank) add(text, 'small', m.rank.split(' / ').map(familyRankLabel).join(' / '));}}
if(note){
  const examples=visible.filter(profile=>profile.isTest).length;
  note.textContent=(visible.length-examples)+' von '+familyProfiles.length+' öffentlichen Profilen'+(examples?' · '+examples+' Testprofile':'')+(visible.length===0?' · Keine passenden Profile.':'');
}
}
search?.addEventListener('input',render);filter?.addEventListener('change',render);by('family-clear')?.addEventListener('click',()=>{if(search)search.value='';if(filter)filter.value='';render();search?.focus();});
async function refresh(){if(busy||document.hidden)return;busy=true;try{const r=await fetch('https://unity-bewerbungen.marissa-konig12.workers.dev/public-members',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const data=await r.json();
if(!Array.isArray(data.members)||!Number.isInteger(data.count))throw Error();const fresh=data.updated_at?new Date(data.updated_at*1000).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'—'; const marker=JSON.stringify([data.count,data.members]); if(dataNote)dataNote.textContent='Live-Daten · Letzter Bot-Abgleich: '+fresh+' Uhr. Nicht freigegebene Profile werden nicht angezeigt.'; set('live-member-status','Live verbunden · Letzter Bot-Abgleich: '+fresh+' Uhr'); if(loaded&&marker===signature)return;signature=marker;profiles=data.members.filter(m=>m&&typeof m.name==='string'&&m.name.trim()).map(publicProfile).sort((a, b) => b.rankLevel - a.rankLevel || a.name.localeCompare(b.name, 'de'));
const total=Number.isInteger(data.count)&&data.count>=profiles.length?data.count:null, ranks=new Map();for(const p of profiles)ranks.set(p.rank,(ranks.get(p.rank)||0)+1);
set('member-total',total??'—');set('member-public',profiles.length);set('member-ranks',ranks.size);
if (list) {
  familyProfiles = profiles.map(({ name, rank }) => ({
    name, rank: familyRankNames(rank).join(' / '),
  })).sort((a, b) =>
    (familyRankIndex.get(a.rank) ?? familyRankIndex.size)
    - (familyRankIndex.get(b.rank) ?? familyRankIndex.size)
    || a.name.localeCompare(b.name, 'de')
  );
}
if (filter) {
  const selected = filter.value;
  filter.replaceChildren();
  add(filter, 'option', 'Alle Ränge').value = '';
  for (const rank of familyRankOrder) add(filter, 'option', familyRankLabel(rank)).value = rank;
  if (familyRankIndex.has(selected)) filter.value = selected;
}
if(dist){dist.replaceChildren();if(!ranks.size)add(dist,'p','Noch keine freigegebenen Rangdaten.');for(const [rank,count] of [...ranks].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'de'))){const row=add(dist,'div',undefined,'family-group');add(row,'h3',rank+' · '+count+' ('+Math.round(count/profiles.length*100)+' %)');const bar=add(row,'progress');bar.max=profiles.length;bar.value=count;bar.setAttribute('aria-label',rank+': '+count+' von '+profiles.length+' öffentlichen Profilen');bar.style.width='100%';bar.style.accentColor='#d58cce';}}
if(total!==null){const delta=total-3;set('history-summary','29.11.2026: 3 Mitglieder • Jetzt: '+total+' Mitglieder'+(delta===0?' • Unverändert':' • '+(delta>0?'+':'')+delta));}else set('history-summary','Aktuelle Mitgliederzahl nicht verfügbar');
if(memberList){memberList.replaceChildren();for(const member of profiles){const card=add(memberList,'article',undefined,'tile');add(card,'h3',member.name,'member-name');add(card,'p',member.rank);}} if(memberStatus)memberStatus.textContent=(total===null?'':total+' Clanmitglieder · ')+profiles.length+' öffentliche Profile'; loaded=true;render();
}catch{const msg='Live-Mitgliederdaten vorübergehend nicht verfügbar. Neuer Versuch folgt automatisch.';loaded=false;signature='';profiles=[];list?.replaceChildren();memberList?.replaceChildren();if(note)note.textContent=msg;if(memberStatus)memberStatus.textContent=msg;if(dataNote)dataNote.textContent=msg;if(dist)dist.textContent=msg;set('live-member-status',msg);for(const id of ['member-total','member-public','member-ranks'])set(id,'—');set('history-summary','Aktuelle Daten nicht verfügbar');}finally{busy=false;}} function schedule(){clearInterval(timer);if(!document.hidden){refresh();timer=setInterval(refresh,5000);}}document.addEventListener('visibilitychange',schedule);window.addEventListener('pageshow',schedule);window.addEventListener('focus',refresh);schedule();
})();