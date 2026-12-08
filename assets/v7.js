// NEUROBASE v7 layer — reading progress, exploration bookmarks, board data hooks.
// Local-only storage. No external calls.
(function(){
  /* ---- A2: reading progress bar ---- */
  function progress(){
    var bar = document.createElement('div');
    bar.id = 'readProgress';
    bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:#2dd4bf;width:0;z-index:99;transition:width .1s';
    document.body.appendChild(bar);
    function upd(){
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
      bar.style.width = p + '%';
      if(p > 90 && window.__nbTrack) { window.__nbTrack('read_complete'); bar.style.background = '#34d399'; }
    }
    window.addEventListener('scroll', upd, {passive:true}); upd();
  }

  /* ---- A3: exploration bookmarks (マイ探究リスト) ---- */
  var KEY = 'neurobase-bookmarks';
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY) || '[]'); }catch(e){ return []; } }
  function save(v){ try{ localStorage.setItem(KEY, JSON.stringify(v)); }catch(e){} }
  function bookmarkBtn(){
    var h1 = document.querySelector('h1');
    if(!h1) return;
    var url = location.pathname.split('/').slice(-2).join('/');
    var title = h1.textContent.trim();
    var btn = document.createElement('button');
    btn.className = 'btn ghost';
    btn.style.margin = '10px 0';
    function label(){
      var has = load().some(function(b){ return b.url === url; });
      btn.textContent = has ? '★ マイ探究リストに保存済み（タップで解除）' : '☆ この探究を保存する（マイ探究リスト）';
    }
    btn.addEventListener('click', function(){
      var list = load();
      var i = list.findIndex(function(b){ return b.url === url; });
      if(i >= 0) list.splice(i, 1); else list.push({url:url, title:title});
      save(list); label();
      if(window.__nbTrack) window.__nbTrack('bookmark_toggle');
    });
    h1.parentNode.insertBefore(btn, h1.nextSibling);
    label();
  }
  function bookmarkList(){
    var box = document.getElementById('bookmarkList');
    if(!box) return;
    var list = load();
    if(list.length === 0){ box.innerHTML = '<p class="mut">まだ保存がありません。各ページの「この探究を保存する」から追加できます。</p>'; return; }
    var prefix = location.pathname.indexOf('/core/') > -1 ? '../' : '';
    box.innerHTML = list.map(function(b){
      var href = b.url.indexOf('/') > -1 ? prefix + b.url : b.url;
      return '<p>★ <a href="' + href + '">' + b.title + '</a></p>';
    }).join('');
  }

  /* ---- B3: board — merge trait map + journal summary ---- */
  function board(){
    var box = document.getElementById('boardSummary');
    if(!box) return;
    var j = [];
    try{ j = JSON.parse(localStorage.getItem('neurobase-journal') || '[]'); }catch(e){}
    var html = '';
    if(j.length === 0){
      html = '<p class="mut">記録がまだありません。<a href="journal.html">7日間ログ</a>に最初の記録を入れると、ここに自分の曲線の要約が出ます。</p>';
    } else {
      var last = j.slice(-7);
      var af = last.reduce(function(s,d){ return s + d.focus; }, 0) / last.length;
      var at = last.reduce(function(s,d){ return s + d.fatigue; }, 0) / last.length;
      html = '<p>直近' + last.length + '回の記録 — 平均の集中 <strong>' + af.toFixed(1) + '</strong> / 平均の疲労 <strong>' + at.toFixed(1) +
             '</strong>。集中と疲労の関係は <a href="core/curve.html">核心4｜集中の曲線</a> と <a href="core/fatigue.html">核心1｜疲労の正体</a> で読み解けます。</p>';
    }
    box.innerHTML = html;
  }

  function chipNav(){
    document.querySelectorAll('.depth').forEach(function(d){
      d.querySelectorAll('a.lv').forEach(function(a){
        a.addEventListener('click', function(){
          d.querySelectorAll('.lv').forEach(function(x){ x.classList.remove('on'); });
          a.classList.add('on');
        });
      });
    });
  }
  function rangeVals(){
    document.querySelectorAll('.sim input[type=range], #traitMap input[type=range]').forEach(function(inp){
      var lab = inp.closest('label') || inp.parentElement;
      if(!lab || lab.querySelector('.rval')) return;
      var v = document.createElement('span'); v.className='rval'; v.textContent = inp.value;
      lab.appendChild(v);
      inp.addEventListener('input', function(){ v.textContent = inp.value; });
    });
  }
  document.addEventListener('DOMContentLoaded', function(){ progress(); bookmarkBtn(); bookmarkList(); board(); chipNav(); rangeVals(); });
})();
