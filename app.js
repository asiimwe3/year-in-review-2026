(function(){
  var D = window.ARCHIVE;
  if(!D) return;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var fmt = function(n){ return n.toLocaleString('en-US'); };

  /* ---------- count-up stats ---------- */
  var stats = $$('#stats .n');
  var statDone = false;
  function runStats(){
    if(statDone) return; statDone = true;
    stats.forEach(function(el){
      var target = parseInt(el.getAttribute('data-count'), 10);
      var t0 = Date.now(), dur = 1400;
      var iv = setInterval(function(){
        var p = Math.min(1, (Date.now() - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * e));
        if(p >= 1){ clearInterval(iv); el.textContent = fmt(target); }
      }, 24);
    });
  }
  setTimeout(runStats, 350);

  /* ---------- heatmap ---------- */
  var cal = D.calendar;
  var first = new Date(cal[0].d + 'T00:00:00');
  var padStart = first.getDay(); // Sunday = 0
  var cells = [];
  for(var p = 0; p < padStart; p++) cells.push(null);
  cal.forEach(function(x){ cells.push(x); });
  while(cells.length % 7 !== 0) cells.push(null);
  var weeks = cells.length / 7;
  var max = 0; cal.forEach(function(x){ if(x.c > max) max = x.c; });
  function lvl(c){ if(!c) return 0; var r = c / max; if(r <= .12) return 1; if(r <= .3) return 2; if(r <= .6) return 3; return 4; }

  var heat = $('#heat'), tip = $('#tip');
  var frag = document.createDocumentFragment();
  cells.forEach(function(x){
    var i = document.createElement('i');
    if(x){
      i.setAttribute('data-c', lvl(x.c));
      i.setAttribute('data-date', x.d);
      i.setAttribute('data-n', x.c);
    } else {
      i.style.visibility = 'hidden';
    }
    frag.appendChild(i);
  });
  heat.appendChild(frag);

  var hm = $('#heatMonths');
  hm.style.gridTemplateColumns = 'repeat(' + weeks + ', 11px)';
  var seen = {};
  cells.forEach(function(x, idx){
    if(!x) return;
    var m = x.d.slice(5,7);
    if(!seen[m]){
      seen[m] = true;
      var lab = document.createElement('span');
      lab.textContent = MONTH_SHORT[parseInt(m,10)-1];
      lab.style.gridColumn = (Math.floor(idx/7) + 1) + ' / span 4';
      lab.style.gridRow = '1';
      hm.appendChild(lab);
    }
  });

  var maxDay = cal.reduce(function(a,b){ return b.c > a.c ? b : a; }, cal[0]);
  var activeDays = cal.filter(function(x){ return x.c > 0; }).length;
  $('#heatSummary').textContent = fmt(D.totals.contributions) + ' contributions on ' + activeDays + ' active days · peak ' + maxDay.c + ' on ' + new Date(maxDay.d + 'T00:00:00').toLocaleDateString('en-GB', {day:'numeric', month:'long'});

  heat.addEventListener('mouseover', function(e){
    var t = e.target;
    if(t.tagName !== 'I' || !t.getAttribute('data-date')) return;
    var dt = new Date(t.getAttribute('data-date') + 'T00:00:00');
    var n = parseInt(t.getAttribute('data-n'), 10);
    tip.textContent = dt.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'}) + ' · ' + n + (n === 1 ? ' contribution' : ' contributions');
    tip.classList.add('on');
  });
  heat.addEventListener('mousemove', function(e){
    if(!tip.classList.contains('on')) return;
    tip.style.left = e.clientX + 'px';
    tip.style.top = e.clientY + 'px';
  });
  heat.addEventListener('mouseleave', function(){ tip.classList.remove('on'); });

  /* ---------- month bars ---------- */
  var mb = $('#monthBars');
  var maxRepos = Math.max.apply(null, D.months.map(function(m){ return m.repos; }));
  D.months.forEach(function(m){
    var d = document.createElement('div');
    d.className = 'mb';
    d.title = m.name + ': ' + m.repos + ' repos, ' + fmt(m.commits) + ' commits';
    var bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = m.repos ? Math.max(6, Math.round(m.repos / maxRepos * 100)) + '%' : '3px';
    if(!m.repos) bar.style.background = 'rgba(244,240,231,.12)';
    var lab = document.createElement('span');
    lab.className = 'ml';
    lab.textContent = MONTH_SHORT[m.m - 1];
    d.appendChild(bar); d.appendChild(lab);
    mb.appendChild(d);
  });

  /* ---------- timeline months ---------- */
  var monthsEl = $('#months');
  var quietNotes = {
    1: 'Quiet on GitHub. The year was still being planned.',
    2: 'Quiet on GitHub. Thinking, learning, waiting for the idea.',
    4: 'Quiet on GitHub. May was coming.'
  };
  var byMonth = {};
  D.projects.forEach(function(p){ (byMonth[p.month] = byMonth[p.month] || []).push(p); });
  D.months.forEach(function(m){
    var list = byMonth[m.m] || [];
    var row = document.createElement('div');
    row.className = 'month reveal' + (list.length ? '' : ' quiet');
    var left = document.createElement('div');
    left.innerHTML = '<div class="mname">' + m.name + '</div><div class="mmeta">' +
      (list.length ? list.length + (list.length === 1 ? ' project' : ' projects') + ' · ' + fmt(m.commits) + ' commits' : 'No new repos') + '</div>';
    var right = document.createElement('div');
    if(list.length){
      var wrap = document.createElement('div');
      wrap.className = 'chips';
      list.forEach(function(p){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.innerHTML = '<span>' + p.name + '</span><small>' + p.commits + '</small>';
        b.addEventListener('click', function(){ openProject(p); });
        wrap.appendChild(b);
      });
      right.appendChild(wrap);
    } else {
      var n = document.createElement('div');
      n.className = 'mnote';
      n.textContent = quietNotes[m.m] || 'A quiet month on GitHub.';
      right.appendChild(n);
    }
    row.appendChild(left); row.appendChild(right);
    monthsEl.appendChild(row);
  });

  /* ---------- explorer ---------- */
  var cats = ['All'].concat(Object.keys(D.projects.reduce(function(a,p){ a[p.cat] = 1; return a; }, {})));
  var catCounts = {All: D.projects.length};
  D.projects.forEach(function(p){ catCounts[p.cat] = (catCounts[p.cat] || 0) + 1; });
  // keep a stable, sensible order
  var order = ['All','Education','Hospitality','Business & Finance','Community','Tools & AI','Client websites','Personal'];
  cats = order.filter(function(c){ return c === 'All' || catCounts[c]; });
  var state = { cat: 'All', q: '', sort: 'new' };
  var catsEl = $('#cats'), grid = $('#grid'), countEl = $('#count'), emptyEl = $('#empty');

  cats.forEach(function(c){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cat' + (c === 'All' ? ' on' : '');
    b.innerHTML = c + '<small>' + catCounts[c] + '</small>';
    b.addEventListener('click', function(){
      state.cat = c;
      $$('.cat', catsEl).forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      render();
    });
    catsEl.appendChild(b);
  });

  var qEl = $('#q'), sortEl = $('#sort');
  qEl.addEventListener('input', function(){ state.q = qEl.value.trim().toLowerCase(); render(); });
  sortEl.addEventListener('change', function(){ state.sort = sortEl.value; render(); });

  var MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var CAT_COLOR = {
    'Education': '#2FB8A6', 'Hospitality': '#C59A4A', 'Business & Finance': '#7FA7E8',
    'Community': '#E07A5F', 'Tools & AI': '#B58CE0', 'Client websites': '#7FD1C7', 'Personal': '#E8C27F'
  };

  function render(){
    var list = D.projects.filter(function(p){
      if(state.cat !== 'All' && p.cat !== state.cat) return false;
      if(state.q){
        var hay = (p.name + ' ' + p.desc + ' ' + p.lang + ' ' + p.cat).toLowerCase();
        if(hay.indexOf(state.q) === -1) return false;
      }
      return true;
    });
    if(state.sort === 'new') list.sort(function(a,b){ return b.created.localeCompare(a.created); });
    if(state.sort === 'old') list.sort(function(a,b){ return a.created.localeCompare(b.created); });
    if(state.sort === 'commits') list.sort(function(a,b){ return b.commits - a.commits; });
    if(state.sort === 'az') list.sort(function(a,b){ return a.name.localeCompare(b.name); });

    grid.innerHTML = '';
    var frag = document.createDocumentFragment();
    list.forEach(function(p){
      var c = document.createElement('article');
      c.className = 'card';
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-label', p.name);
      var top = '<div class="c-top"><span class="c-cat" style="color:' + (CAT_COLOR[p.cat] || '#2FB8A6') + '">' + p.cat.toUpperCase() + '</span><span>' + MONTH_SHORT[p.month - 1].toUpperCase() + ' ' + p.created.slice(0,4) + '</span></div>';
      var foot = '<div class="c-foot"><span>' + p.lang + ' · ' + p.commits + ' commits</span>' + (p.url ? '<span class="live">Live ↗</span>' : '') + '</div>';
      c.innerHTML = top + '<h3>' + p.name + '</h3><p>' + p.desc + '</p>' + foot;
      c.addEventListener('click', function(){ openProject(p); });
      c.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openProject(p); } });
      frag.appendChild(c);
    });
    grid.appendChild(frag);
    emptyEl.style.display = list.length ? 'none' : 'block';
    countEl.textContent = 'Showing ' + list.length + ' of ' + D.projects.length + ' projects';
  }
  render();

  $('#dice').addEventListener('click', function(){
    var visible = $$('.card', grid);
    if(!visible.length) return;
    var pick = visible[Math.floor(Math.random() * visible.length)];
    pick.scrollIntoView({behavior:'smooth', block:'center'});
    pick.classList.remove('flash');
    void pick.offsetWidth;
    pick.classList.add('flash');
  });

  /* ---------- languages ---------- */
  var lb = $('#lbars');
  var maxLang = D.langs[0].n;
  D.langs.forEach(function(l){
    var row = document.createElement('div');
    row.className = 'lrow';
    row.innerHTML = '<span class="ln">' + l.name + '</span><span class="lt"><span class="lf" data-w="' + Math.round(l.n / maxLang * 100) + '"></span></span><span class="lv">' + l.n + '</span>';
    lb.appendChild(row);
  });

  /* ---------- modal ---------- */
  var modal = $('#modal');
  function openProject(p){
    $('#mEyebrow').textContent = p.cat.toUpperCase() + ' · ' + MONTHS_FULL[p.month - 1].toUpperCase() + ' ' + p.created.slice(0,4);
    $('#mTitle').textContent = p.name;
    $('#mDesc').textContent = p.desc;
    $('#mMeta').innerHTML = '<span class="pill t">' + p.lang + '</span><span class="pill">' + p.commits + ' commits</span><span class="pill">Started ' + new Date(p.created + 'T00:00:00').toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'}) + '</span>';
    var links = '<a href="' + p.repo + '" target="_blank" rel="noopener">Code on GitHub ↗</a>';
    if(p.url) links = '<a href="' + p.url + '" target="_blank" rel="noopener">Open live site ↗</a>' + links;
    $('#mLinks').innerHTML = links;
    modal.classList.add('on');
  }
  function closeModal(){ modal.classList.remove('on'); }
  $('#mClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){ if(e.target === modal) closeModal(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });

  /* ---------- reveal on scroll ---------- */
  function fillLangs(){ $$('.lf').forEach(function(f){ f.style.width = f.getAttribute('data-w') + '%'; }); }
  function revealAll(){
    $$('.reveal').forEach(function(el){ el.classList.add('in'); });
    fillLangs();
  }
  var ioFired = 0;
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          ioFired++;
          en.target.classList.add('in');
          if(en.target.id === 'lbars' || (en.target.querySelector && en.target.querySelector('.lbars'))) fillLangs();
          io.unobserve(en.target);
        }
      });
    }, {threshold: .12, rootMargin: '0px 0px -40px 0px'});
    $$('.reveal').forEach(function(el){ io.observe(el); });
    // safety net: if the observer never fires (old browser, odd embed), show everything
    setTimeout(function(){ if(ioFired === 0) revealAll(); }, 1800);
  } else {
    revealAll();
  }
})();
