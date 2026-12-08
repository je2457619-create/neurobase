// NEUROBASE metrics hooks — privacy-first, no external service by default.
// Events are counted locally (localStorage) and exposed as window.__nbEvents.
// To connect a privacy-respecting analytics endpoint later, set NB_ANALYTICS_ENDPOINT
// in a small inline script before this file loads; events will also be beaconed there.
(function(){
  var KEY='neurobase-metrics';
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}'); }catch(e){ return {}; } }
  function save(d){ try{ localStorage.setItem(KEY, JSON.stringify(d)); }catch(e){} }
  window.__nbTrack=function(name, detail){
    var d=load(); var day=new Date().toISOString().slice(0,10);
    d[day]=d[day]||{}; d[day][name]=(d[day][name]||0)+1; save(d);
    if(window.NB_ANALYTICS_ENDPOINT && navigator.sendBeacon){
      try{ navigator.sendBeacon(window.NB_ANALYTICS_ENDPOINT, JSON.stringify({name:name, detail:detail||'', page:location.pathname, day:day})); }catch(e){}
    }
  };
  document.addEventListener('DOMContentLoaded', function(){
    window.__nbTrack('pageview');
    document.querySelectorAll('a[href^="http"]').forEach(function(a){
      a.addEventListener('click', function(){
        var kind = a.href.indexOf('note.com')>-1 ? 'outbound_note' : 'outbound_other';
        window.__nbTrack(kind, a.href);
      });
    });
    document.querySelectorAll('a[href$=".html"]').forEach(function(a){
      a.addEventListener('click', function(){ window.__nbTrack('internal_click', a.getAttribute('href')); });
    });
  });
})();
