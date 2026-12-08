// NEUROBASE v6 exploration layer — brain atlas, knowledge graph, trait map, journal.
// No external libraries. Reduced-motion respected. All data stays in the browser.
(function(){
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Brain atlas: clickable regions ---------- */
  var REGIONS = {
    frontal:  {name:'前頭前野', role:'計画・判断・抑制など実行機能の中核とされる領域。段取りと切り替えの土台。', link:'core/steps.html'},
    temporal: {name:'側頭葉', role:'聴覚・言語・記憶の想起と関わる領域。言葉として「出てくる」回路の一部。', link:'core/output.html'},
    parietal: {name:'頭頂葉', role:'感覚情報の統合と空間認知に関わる領域。入力の捌き方と関わる。', link:'core/senses.html'},
    limbic:   {name:'大脳辺縁系', role:'情動と記憶の形成に関わる領域群。疲労感や消耗の主観とも結びつく。', link:'core/fatigue.html'},
    cerebellum:{name:'小脳', role:'運動の調整で知られるが、認知や情動の調整への関与も研究されている領域。', link:'research.html'},
    brainstem:{name:'脳幹', role:'覚醒と自律機能の土台。集中の曲線（覚醒度）と深く関わる。', link:'core/curve.html'}
  };
  function atlas(){
    var panel = document.getElementById('regionPanel');
    if(!panel) return;
    document.querySelectorAll('[data-region]').forEach(function(el){
      el.addEventListener('click', function(){
        var r = REGIONS[el.getAttribute('data-region')];
        if(!r) return;
        panel.innerHTML = '<strong>'+r.name+'</strong><p>'+r.role+'</p><p><a href="'+r.link+'">関連する読み物へ →</a></p><p class="mut">※ 一般向けの簡略化した説明です。医学的な判定には使えません。</p>';
        panel.style.display='block';
        document.querySelectorAll('[data-region]').forEach(function(x){ x.style.opacity='.55'; });
        el.style.opacity='1';
        if(window.__nbTrack) window.__nbTrack('atlas_click', el.getAttribute('data-region'));
      });
    });
  }

  /* ---------- Rotating network sphere (pseudo-3D) ---------- */
  function sphere(){
    var cv = document.getElementById('sphereCanvas');
    if(!cv) return;
    var ctx = cv.getContext('2d');
    var W = cv.width = 520, H = cv.height = 380, CX = W/2, CY = H/2, R = 130;
    var pts = [];
    for(var i=0;i<70;i++){
      var th = Math.acos(2*Math.random()-1), ph = Math.random()*Math.PI*2;
      pts.push({x:Math.sin(th)*Math.cos(ph), y:Math.cos(th), z:Math.sin(th)*Math.sin(ph), hue:195+Math.random()*140});
    }
    var rot = 0;
    function frame(){
      ctx.clearRect(0,0,W,H);
      rot += 0.004;
      var cosr = Math.cos(rot), sinr = Math.sin(rot);
      var proj = pts.map(function(p){
        var x = p.x*cosr - p.z*sinr, z = p.x*sinr + p.z*cosr;
        return {sx: CX + x*R, sy: CY + p.y*R*0.92, z:z, hue:p.hue};
      });
      for(var i=0;i<proj.length;i++) for(var j=i+1;j<proj.length;j++){
        var dx=proj[i].sx-proj[j].sx, dy=proj[i].sy-proj[j].sy, d=Math.sqrt(dx*dx+dy*dy);
        if(d<62){ ctx.strokeStyle='rgba(120,170,255,'+(0.28*(1-d/62))+')'; ctx.beginPath(); ctx.moveTo(proj[i].sx,proj[i].sy); ctx.lineTo(proj[j].sx,proj[j].sy); ctx.stroke(); }
      }
      proj.sort(function(a,b){return a.z-b.z;}).forEach(function(p){
        var s = 1.6 + (p.z+1)*1.3;
        ctx.fillStyle='hsla('+p.hue+',85%,72%,'+(0.35+(p.z+1)*0.3)+')';
        ctx.beginPath(); ctx.arc(p.sx,p.sy,s,0,7); ctx.fill();
      });
      if(!REDUCED) requestAnimationFrame(frame);
    }
    frame();
  }

  /* ---------- Trait map: radar from sliders ---------- */
  function traitMap(){
    var box = document.getElementById('traitMap');
    if(!box) return;
    var axes = ['没頭の深さ','感覚の敏感さ','全体像志向','切り替えの重さ','出力の詰まり','疲労の溜まりやすさ'];
    var inputs = box.querySelectorAll('input[type=range]');
    var poly = document.getElementById('radarPoly');
    var labels = document.getElementById('radarLabels');
    function pt(i, v){
      var a = -Math.PI/2 + i*Math.PI*2/6, r = v/100*105;
      return [160+Math.cos(a)*r, 150+Math.sin(a)*r];
    }
    function upd(){
      var vals = []; inputs.forEach(function(i){ vals.push(parseInt(i.value,10)); });
      var s = vals.map(function(v,i){ return pt(i,v).join(','); }).join(' ');
      poly.setAttribute('points', s);
      var top = axes[vals.indexOf(Math.max.apply(null, vals))];
      labels.textContent = 'いちばん高い軸: ' + top + ' — これは判定ではなく、自分の構造を眺める地図です。';
      if(window.__nbTrack) window.__nbTrack('traitmap_use');
    }
    inputs.forEach(function(i){ i.addEventListener('input', upd); });
    upd();
  }

  /* ---------- 7-day journal (local only) ---------- */
  function journal(){
    var form = document.getElementById('journalForm');
    if(!form) return;
    var KEY='neurobase-journal';
    function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'[]'); }catch(e){ return []; } }
    function render(){
      var data = load().slice(-7);
      var bars = document.getElementById('journalBars');
      if(!bars) return;
      if(data.length===0){ bars.innerHTML='<p class="mut">まだ記録がありません。今日の分からどうぞ。</p>'; return; }
      var html='';
      data.forEach(function(d){
        html += '<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><span style="width:86px" class="mut">'+d.day+'</span>'
          + '<div style="flex:1;background:#1a2436;border-radius:6px;height:14px"><div style="width:'+(d.focus*10)+'%;height:100%;background:#2dd4bf;border-radius:6px"></div></div>'
          + '<span class="mut">集中 '+d.focus+' / 疲労 '+d.fatigue+'</span></div>';
      });
      bars.innerHTML = html;
    }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var data = load();
      data.push({day:new Date().toISOString().slice(5,10),
                 focus:parseInt(document.getElementById('jFocus').value,10),
                 fatigue:parseInt(document.getElementById('jFatigue').value,10)});
      try{ localStorage.setItem(KEY, JSON.stringify(data.slice(-14))); }catch(e){}
      if(window.__nbTrack) window.__nbTrack('journal_add');
      render();
    });
    render();
  }

  document.addEventListener('DOMContentLoaded', function(){ atlas(); sphere(); traitMap(); journal(); });
})();
