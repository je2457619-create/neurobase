// NEUROBASE motion layer — animated visuals with reduced-motion respect.
// All animations stop (static first frame) when prefers-reduced-motion is set.
(function(){
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero: animated brain network (canvas) ---------- */
  function network(){
    var cv = document.getElementById('netCanvas');
    if(!cv) return;
    var ctx = cv.getContext('2d');
    var W = cv.width = cv.offsetWidth * (window.devicePixelRatio>1?1.5:1);
    var H = cv.height = 340 * (window.devicePixelRatio>1?1.5:1);
    var nodes = [], N = 26;
    for(var i=0;i<N;i++){
      var a = Math.random()*Math.PI*2, r = 40+Math.random()*110;
      nodes.push({x: W/2+Math.cos(a)*r*1.25, y: H/2+Math.sin(a)*r*0.82,
                  vx:(Math.random()-.5)*.22, vy:(Math.random()-.5)*.22,
                  rad: 2+Math.random()*3.4, hue: 195+Math.random()*140});
    }
    var t = 0;
    function frame(){
      ctx.clearRect(0,0,W,H);
      t += 0.008;
      // links
      for(var i=0;i<N;i++) for(var j=i+1;j<N;j++){
        var dx=nodes[i].x-nodes[j].x, dy=nodes[i].y-nodes[j].y, d=Math.sqrt(dx*dx+dy*dy);
        if(d<120){
          ctx.strokeStyle='rgba(140,180,255,'+(0.35*(1-d/120))+')';
          ctx.lineWidth=1;
          ctx.beginPath(); ctx.moveTo(nodes[i].x,nodes[i].y); ctx.lineTo(nodes[j].x,nodes[j].y); ctx.stroke();
        }
      }
      // pulse travelling on a rotating link
      var a=nodes[Math.floor(t*2)%N], b=nodes[(Math.floor(t*2)+5)%N], p=(t*2)%1;
      ctx.fillStyle='rgba(251,191,36,0.95)';
      ctx.beginPath(); ctx.arc(a.x+(b.x-a.x)*p, a.y+(b.y-a.y)*p, 3.4, 0, 7); ctx.fill();
      // nodes
      nodes.forEach(function(n){
        if(!REDUCED){ n.x+=n.vx; n.y+=n.vy;
          if(n.x<W*0.08||n.x>W*0.92) n.vx*=-1;
          if(n.y<H*0.08||n.y>H*0.92) n.vy*=-1; }
        var glow = 0.6+0.4*Math.sin(t*2+n.rad*3);
        ctx.fillStyle='hsla('+n.hue+',85%,72%,'+glow+')';
        ctx.beginPath(); ctx.arc(n.x,n.y,n.rad,0,7); ctx.fill();
      });
      if(!REDUCED) requestAnimationFrame(frame);
    }
    frame();
  }

  /* ---------- Scroll reveal ---------- */
  function reveal(){
    var els = document.querySelectorAll('.reveal');
    if(REDUCED || !('IntersectionObserver' in window)){
      els.forEach(function(e){ e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    },{threshold:0.05, rootMargin:'0px 0px -4% 0px'});
    els.forEach(function(e){ io.observe(e); });
    // revealFallback: huge elements may never cross the threshold on narrow viewports
    setTimeout(function(){ els.forEach(function(e){ e.classList.add('in'); }); }, 1600);
  }

  /* ---------- Interactive: control-cost meter (fatigue) ---------- */
  function costMeter(){
    var box = document.getElementById('costSim');
    if(!box) return;
    var inputs = box.querySelectorAll('input[type=range]');
    var bar = document.getElementById('costBar');
    var msg = document.getElementById('costMsg');
    function upd(){
      var sum = 0; inputs.forEach(function(i){ sum += parseInt(i.value,10); });
      var pct = Math.min(100, sum);
      bar.style.width = pct + '%';
      bar.style.background = pct<45 ? '#0e7c7b' : (pct<75 ? '#f59e0b' : '#dc2626');
      msg.textContent = pct<45 ? 'まだ余力があります。コストは配分で調整できます。'
        : (pct<75 ? '上限に近づいています。判断や会話の連続が効いています。'
        : '上限到達のゾーンです。脳が処理を落として守り始める状態として読めます。');
    }
    inputs.forEach(function(i){ i.addEventListener('input', upd); });
    upd();
  }

  /* ---------- Interactive: focus curve explorer (curve) ---------- */
  function curveExplorer(){
    var svg = document.getElementById('curveSvg');
    if(!svg) return;
    var handle = document.getElementById('curveHandle');
    var dot = document.getElementById('curveDot');
    var label = document.getElementById('curveLabel');
    // focus curve model: peaks mid-morning, valley late afternoon
    function focus(x){ // x in 0..1 (6:00 -> 24:00)
      return 0.55 + 0.4*Math.exp(-Math.pow((x-0.22)/0.13,2)) - 0.38*Math.exp(-Math.pow((x-0.62)/0.14,2)) + 0.12*Math.exp(-Math.pow((x-0.85)/0.1,2));
    }
    function setFromEvent(e){
      var r = svg.getBoundingClientRect();
      var px = (e.touches ? e.touches[0].clientX : e.clientX);
      var x = Math.max(0, Math.min(1, (px - r.left)/r.width));
      var sx = 45 + x*555, sy = 160 - focus(x)*120;
      handle.setAttribute('x1', sx); handle.setAttribute('x2', sx);
      dot.setAttribute('cx', sx); dot.setAttribute('cy', sy);
      var hour = Math.round(6 + x*18);
      var lvl = focus(x) > 0.75 ? 'ピーク寄り — 重要なことを置く時間帯' : (focus(x) > 0.45 ? '中間 — 軽い作業や整理向き' : '谷寄り — 判断を置かず、回復に回す時間帯');
      label.textContent = hour + '時ごろ: ' + lvl + '（概念モデル）';
    }
    var dragging=false;
    svg.addEventListener('pointerdown', function(e){ dragging=true; setFromEvent(e); });
    svg.addEventListener('pointermove', function(e){ if(dragging) setFromEvent(e); });
    window.addEventListener('pointerup', function(){ dragging=false; });
  }

  /* ---------- Interactive: sensory load gauge (senses) ---------- */
  function senseGauge(){
    var inp = document.getElementById('senseRange');
    if(!inp) return;
    var fill = document.getElementById('senseFill');
    var msg = document.getElementById('senseMsg');
    function upd(){
      var v = parseInt(inp.value,10);
      fill.style.width = v + '%';
      fill.style.background = v<40 ? '#0284c7' : (v<70 ? '#f59e0b' : '#dc2626');
      msg.textContent = v<40 ? '捌ける範囲の入力です。'
        : (v<70 ? '上限に近づいています。消耗が静かに積み上がります。'
        : '上限超過 — 処理系全体が圧迫されるゾーンです。');
    }
    inp.addEventListener('input', upd); upd();
  }

  /* ---------- Interactive: output bridge pulse (output) ---------- */
  function bridgePulse(){
    var btn = document.getElementById('bridgeBtn');
    if(!btn) return;
    var pulse = document.getElementById('bridgePulse');
    var note = document.getElementById('bridgeNote');
    var notes = ['細い橋でも、少しずつなら通せます。量を分けることが設計です。',
                 '詰まりは能力ではなく、橋の細さの問題として読めます。',
                 '出す経路を変える（書く・図にする・音声にする）と、通りやすさが変わります。'];
    var k = 0;
    btn.addEventListener('click', function(){
      if(REDUCED){ note.textContent = notes[k++ % notes.length]; return; }
      var start = null;
      pulse.setAttribute('opacity','1');
      function step(ts){
        if(!start) start = ts;
        var p = Math.min(1, (ts-start)/1400);
        pulse.setAttribute('cx', 208 + (432-208)*p);
        if(p<1) requestAnimationFrame(step);
        else { pulse.setAttribute('opacity','0'); note.textContent = notes[k++ % notes.length]; }
      }
      requestAnimationFrame(step);
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    network(); reveal(); costMeter(); curveExplorer(); senseGauge(); bridgePulse();
  });
})();
