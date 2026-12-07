// NEUROBASE language toggle: elements carry data-ja / data-en attributes.
// Long reading passages include an English summary in data-en where provided.
(function(){
  function apply(lang){
    document.querySelectorAll('[data-ja]').forEach(function(el){
      var v = el.getAttribute('data-'+lang);
      if(v){ el.innerHTML = v; }
    });
    document.documentElement.lang = (lang==='en' ? 'en' : 'ja');
    try{ localStorage.setItem('neurobase-lang', lang); }catch(e){}
    var btn=document.getElementById('langToggle');
    if(btn){ btn.textContent = (lang==='en' ? '日本語' : 'EN'); }
  }
  var saved='ja';
  try{ saved = localStorage.getItem('neurobase-lang') || 'ja'; }catch(e){}
  document.addEventListener('DOMContentLoaded',function(){
    apply(saved);
    var btn=document.getElementById('langToggle');
    if(btn){ btn.addEventListener('click',function(){
      var cur=document.documentElement.lang==='en'?'en':'ja';
      apply(cur==='en'?'ja':'en');
    });}
  });
})();
