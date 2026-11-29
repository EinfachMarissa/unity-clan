(() => {
const root=document.getElementById('community-upcoming');if(!root)return;
const today=new Date(),key=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
const all=window.UNITY_CONTENT?.events,items=Array.isArray(all)?all.filter(e=>e&&typeof e.title==='string'&&typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&e.date>=key).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5):[];
root.replaceChildren();if(!items.length){const p=document.createElement('p');p.textContent='Noch keine bestätigten bevorstehenden Termine.';root.append(p);return;}
for(const e of items){const article=document.createElement('article'),h=document.createElement('h4'),t=document.createElement('time');h.textContent=e.title;t.dateTime=e.date;t.textContent=e.date.split('-').reverse().join('.');article.append(h,t);if(typeof e.details==='string'){const p=document.createElement('p');p.textContent=e.details;article.append(p);}root.append(article);}
})();