(() => {
 const data=window.UNITY_CONTENT||{};
 function cards(id,items,build){const root=document.getElementById(id);if(!root||!Array.isArray(items))return;const valid=items.filter(x=>x&&typeof x==='object');if(!valid.length)return;const nodes=valid.map(build).filter(Boolean);if(nodes.length)root.replaceChildren(...nodes);}
 function card(title,text,date){const a=document.createElement('article');a.className='tile';const h=document.createElement('h3');h.textContent=title;a.append(h);if(date){const small=document.createElement('small');small.className='muted';small.textContent=date;a.append(small);}const p=document.createElement('p');p.textContent=text;a.append(p);return a;}
 const newsRoot = document.getElementById('unity-news-list');
 if (newsRoot && Array.isArray(data.news)) {
   const published = [...newsRoot.querySelectorAll('[data-published-news]')].map(node => ({
     node,
     title: node.dataset.publishedNews,
     date: node.querySelector('time')?.dateTime || '',
   }));
   const normalizeTitle = title => title.replace(/^[^\p{L}\p{N}]+/u, '').trim().toLocaleLowerCase('de');
   const keys = new Set(published.map(({title, date}) => date + ':' + normalizeTitle(title)));
   for (const item of data.news) {
     if (!item || typeof item.title !== 'string' || typeof item.text !== 'string') continue;
     const date = typeof item.date === 'string' ? item.date : '';
     const key = date + ':' + normalizeTitle(item.title);
     if (keys.has(key)) continue;
     keys.add(key);
     const node = card(item.title, item.text, date);
     node.querySelector('p').style.whiteSpace = 'pre-line';
     published.push({node, date});
   }
   if (published.length) {
     published.sort((a, b) => b.date.localeCompare(a.date));
     newsRoot.replaceChildren(...published.map(({node}) => node));
   }
 }
 cards('unity-partner-list',data.partners,x=>typeof x.name==='string'&&typeof x.text==='string'?card(x.name,x.text):null);
})();