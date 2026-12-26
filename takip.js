/* Ortak ad girişi. "Hä" (öğretmen) adıyla yapılan hiçbir işlem admine kaydedilmez. */
(function(){
  var KEY='kelime_sepeti_student_name', KEY2='soru_sepeti_name';
  function get(k){try{return (localStorage.getItem(k)||'').trim()}catch(e){return ''}}
  function set(a){try{localStorage.setItem(KEY,a);localStorage.setItem(KEY2,a);return true}catch(e){return false}}
  function ogretmen(a){return String(a||'').trim().normalize('NFC').toLocaleLowerCase('de')==='hä'}

  var ad=get(KEY)||get(KEY2);
  if(ad) set(ad);

  /* kayıt isteklerini öğretmen için durdur ("Hata bildir" hariç) */
  var asil=window.fetch;
  window.fetch=function(url,o){
    if(String(url).indexOf('script.google.com')>-1 && o && o.body){
      var b={}; try{b=JSON.parse(o.body)}catch(e){}
      if(b.action!=='hataBildir' && ogretmen(b.name||b.ad||get(KEY)))
        return Promise.resolve(new Response('{"ok":true}',{headers:{'Content-Type':'application/json'}}));
    }
    return asil.apply(this,arguments);
  };

  document.addEventListener('DOMContentLoaded',function(){
    if(!ad){ kapi(); return; }
    /* konu sayfalarındaki ikinci ad ekranını kendiliğinden geç */
    var g=document.getElementById('gate-name'), s=document.getElementById('gate-submit');
    if(g&&s){ g.value=ad; setTimeout(function(){ s.click();
      s.addEventListener('click',function(){ if(g.value.trim()) set(g.value.trim()) }); },0); }
    /* ana sayfalarda kimin girdiğini göster */
    var f=document.querySelector('.level-card, footer') && document.querySelector('footer');
    if(f){
      var d=document.createElement('div'); d.style.cssText='margin-top:12px';
      d.appendChild(document.createTextNode('👤 '+ad+(ogretmen(ad)?' (öğretmen, kayıt yok)':'')+' · '));
      var btn=document.createElement('button'); btn.textContent='İsmi değiştir';
      btn.style.cssText='background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit';
      btn.onclick=function(){ try{localStorage.removeItem(KEY);localStorage.removeItem(KEY2)}catch(e){} location.reload() };
      d.appendChild(btn); f.appendChild(d);
    }
  });

  function kapi(){
    var k=document.createElement('div');
    k.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(15,20,18,.88);display:flex;align-items:center;justify-content:center;padding:16px';
    k.innerHTML='<form style="background:#FBF3E1;color:#26332B;border-radius:20px;padding:28px 24px;width:100%;max-width:380px;text-align:center;font-family:Karla,system-ui,sans-serif">'
      +'<div style="font-size:44px">🧺</div><b style="font-size:22px">Merhaba! Adın ne?</b>'
      +'<p style="font-size:14px;color:#6b7568;margin:8px 0 14px">Adın ve alıştırma skorların öğretmenine gönderilir.</p>'
      +'<input maxlength="60" autocomplete="name" placeholder="Adın Soyadın" style="width:100%;box-sizing:border-box;font-size:17px;padding:12px 14px;border-radius:10px;border:1.5px solid #d8cba8">'
      +'<button style="width:100%;margin-top:12px;font-size:17px;font-weight:700;padding:12px;border:0;border-radius:10px;background:#2F5D45;color:#fff;cursor:pointer">Başla →</button></form>';
    document.body.appendChild(k);
    var i=k.querySelector('input'); i.focus();
    k.querySelector('form').onsubmit=function(e){ e.preventDefault(); var a=i.value.trim(); if(!a) return;
      if(set(a)) location.reload(); else k.remove(); };
  }
})();
