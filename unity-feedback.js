(() => {
 const targets=['application-status','status-result','copy-feedback','member-status','family-note','data-note'];
 function tone(id,s){
   if(!s)return '';
   const t=s.toLowerCase();
   if(id==='application-status'){
     if(t.includes('erfolgreich')&&t.includes('nicht zurückgegeben'))return 'warning';
     if(t.includes('erfolgreich'))return 'success';
     if(t.includes('wird übermittelt'))return 'info';
     return 'error';
   }
   if(id==='status-result'){
     if(t.includes('wird abgerufen'))return 'info';
     if(t.includes('aktueller status:')){
       if(t.includes('angenommen'))return 'success';
       if(t.includes('abgelehnt'))return 'error';
       if(t.includes('in bearbeitung'))return 'warning';
       return 'info';
     }
     return 'error';
   }
   if(id==='copy-feedback')return t.includes('kopiert')?'success':'warning';
   if(t.includes('dateivorschau'))return 'warning';
   if(t.includes('nicht geladen')||t.includes('konnte nicht')||t.includes('fehler'))return 'error';
   return '';
 }
 for(const id of targets){
   const e=document.getElementById(id);if(!e)continue;
   const update=()=>{const kind=tone(id,(e.textContent||'').trim());e.classList.toggle('feedback-tone',!!kind);if(kind)e.setAttribute('data-tone',kind);else e.removeAttribute('data-tone');};
   new MutationObserver(update).observe(e,{childList:true,characterData:true,subtree:true});
   update();
 }
})();