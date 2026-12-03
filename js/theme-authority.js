(function(){
  var KEY='mz_settings';
  var THEMES = [
    {id:'mono', n:'Hangat', l:'#8a4413', d:'#c96f32', ol:'#f4efe2', od:'#171410'},
    {id:'biru', n:'Tinta', l:'#2b2620', d:'#ded4c4', ol:'#f4efe2', od:'#171410'},
    {id:'hijau', n:'Hijau', l:'#4f6b3f', d:'#a9c69a', ol:'#f2efe2', od:'#141a10'},
    {id:'kuning', n:'Kuning', l:'#7a5a12', d:'#dcb96a', ol:'#f7f1df', od:'#1a150c'},
    {id:'pink', n:'Pink', l:'#8a3d52', d:'#dfa3b0', ol:'#f8efeb', od:'#1a1013'},
    {id:'oranye', n:'Oranye', l:'#8a4413', d:'#d98b52', ol:'#f8f0e3', od:'#1a120c'}
  ];
  var FONTS = [
    {id:'bawaan', n:'Bawaan', css:''},
    {id:'poppins', n:'Poppins', css:"'Poppins',sans-serif", gf:'Poppins:wght@400;600;800'},
    {id:'nunito', n:'Nunito', css:"'Nunito',sans-serif", gf:'Nunito:wght@400;700;900'},
    {id:'space', n:'Space Grotesk', css:"'Space Grotesk',sans-serif", gf:'Space+Grotesk:wght@400;600;700'},
    {id:'merri', n:'Merriweather', css:"'Merriweather',serif", gf:'Merriweather:wght@400;700;900'},
    {id:'fraunces', n:'Fraunces', css:"'Fraunces','Iowan Old Style',Georgia,serif", gf:'Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700'},
    {id:'kode', n:'JetBrains Mono', css:"'JetBrains Mono',monospace", gf:'JetBrains+Mono:wght@400;700;800'}
  ];
  function find(list, id){
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  var state = {theme:'mono', font:'bawaan'};
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved.theme) state.theme = find(THEMES, saved.theme).id;
    if (saved.font) state.font = find(FONTS, saved.font).id;
  } catch (e) {}

  function apply(doc, st){
    if (!doc || !doc.documentElement) return;
    var h = doc.documentElement;
    var t = find(THEMES, st.theme), f = find(FONTS, st.font);
    if (t.l) h.setAttribute('data-mz-accent', t.id); else h.removeAttribute('data-mz-accent');
    if (f.css) h.setAttribute('data-mz-font', f.id); else h.removeAttribute('data-mz-font');
    var head = doc.head || h;
    var el = doc.getElementById('mz-user-css');
    if (!el) { el = doc.createElement('style'); el.id = 'mz-user-css'; head.appendChild(el); }
    var out = '';
    if (f.css) out += 'html[data-mz-font] body,html[data-mz-font] body button:not(.mz-fo),html[data-mz-font] body input,html[data-mz-font] body textarea{font-family:' + f.css + '!important}';
    el.textContent = out;
    if (window.mzApplyTheme) window.mzApplyTheme();
    var lk = doc.getElementById('mz-user-font');
    if (f.gf) {
      var href = 'https://fonts.googleapis.com/css2?family=' + f.gf + '&display=swap';
      if (!lk) { lk = doc.createElement('link'); lk.id = 'mz-user-font'; lk.rel = 'stylesheet'; head.appendChild(lk); }
      if (lk.getAttribute('href') !== href) lk.setAttribute('href', href);
    } else if (lk) { lk.remove(); }
  }

  window.mzSettings = {
    THEMES: THEMES,
    FONTS: FONTS,
    get: function(){ return {theme: state.theme, font: state.font}; },
    set: function(p){
      if (p.theme) state.theme = find(THEMES, p.theme).id;
      if (p.font) state.font = find(FONTS, p.font).id;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      apply(document, state);
      try {
        var fr = document.getElementById('toolFrame');
        if (fr && fr.contentDocument) apply(fr.contentDocument, state);
      } catch (e) {}
    },
    applyTo: function(doc){ apply(doc, state); }
  };

  window.mzTech = {
    FONTS: { orbitron: { n: 'Orbitron', css: "'Orbitron',sans-serif", gf: 'Orbitron:wght@500;700;900' },
             michroma: { n: 'Michroma', css: "'Michroma',sans-serif", gf: 'Michroma' },
             audiowide: { n: 'Audiowide', css: "'Audiowide',sans-serif", gf: 'Audiowide' },
             oxanium: { n: 'Oxanium', css: "'Oxanium',sans-serif", gf: 'Oxanium:wght@500;700;800' } },
    get: function(){ return { f: state.techFont || '', up: !!state.techUpper }; },
    set: function(p){
      if (p.f !== undefined) state.techFont = ['orbitron','michroma','audiowide','oxanium'].indexOf(p.f) >= 0 ? p.f : '';
      if (p.up !== undefined) state.techUpper = !!p.up;
      applyTech(document);
      try {
        var fr = document.getElementById('toolFrame');
        if (fr && fr.contentDocument) applyTech(fr.contentDocument);
      } catch (e) {}
    },
    applyTo: function(doc){ applyTech(doc); }
  };

  var SEL = 'h1,h2,h3,.brand,.logo,.title,.eyebrow,.banner-title,.pf-name,.profile-name,.nav-btn,.btn,.mz-sl,.stat span,.pf-stats span,.pf-tabs button,.mzs-tabs button,.mzs-head b,.pf-sheet-head b';
  var UPS = 'h1,h2,h3,.brand,.logo,.title,.eyebrow,.banner-title,.nav-btn,.btn,.mz-sl,.stat span,.pf-stats span,.pf-tabs button,.mzs-tabs button,.mzs-head b,.pf-sheet-head b';
  var P = 'html[data-mz-tech] body:not(#mz_) ';
  var st = { f: '', up: 1 };
  try {
    var v = JSON.parse(localStorage.getItem('mz_tech') || '{}');
    if (v.f && ['orbitron','michroma','audiowide','oxanium'].indexOf(v.f) >= 0) st.f = v.f;
    if (v.up === 0) st.up = 0;
  } catch (e) {}

  function pre(list){ return list.split(',').map(function(x){ return P + x; }).join(','); }
  function build(s){
    var f = window.mzTech.FONTS[s.f];
    if (!f) return '';
    var out = pre(SEL) + '{font-family:' + f.css + '!important;letter-spacing:.06em}';
    if (s.up) out += pre(UPS) + '{text-transform:uppercase}';
    return out;
  }
  function applyTech(doc){
    if (!doc || !doc.documentElement) return;
    var h = doc.documentElement, f = window.mzTech.FONTS[st.f], head = doc.head || h;
    if (f) h.setAttribute('data-mz-tech', st.f); else h.removeAttribute('data-mz-tech');
    var el = doc.getElementById('mz-tech-css');
    if (!el) { el = doc.createElement('style'); el.id = 'mz-tech-css'; head.appendChild(el); }
    el.textContent = build(st);
    var lk = doc.getElementById('mz-tech-font');
    if (f) {
      var href = 'https://fonts.googleapis.com/css2?family=' + f.gf + '&display=swap';
      if (!lk) { lk = doc.createElement('link'); lk.id = 'mz-tech-font'; lk.rel = 'stylesheet'; head.appendChild(lk); }
      if (lk.getAttribute('href') !== href) lk.setAttribute('href', href);
    } else if (lk) { lk.remove(); }
  }

  function applyAll(){
    apply(document, {theme: state.theme, font: state.font});
    applyTech(document);
  }

  window.mzApplyTheme=function(){
    var t = state.theme, h=document.documentElement, b=document.body, mode;
    h.setAttribute('data-mz-accent',t);
    if(b){
      try{mode=localStorage.getItem('mz-theme');}catch(e){}
      b.classList.toggle('light-mode',mode==='light');
    }
    return t;
  };

  window.mzSettings.applyTo = function(doc){ apply(doc, {theme: state.theme, font: state.font}); };
  window.mzTech.applyTo = function(doc){ applyTech(doc); };

  try { applyAll(); } catch (e) {}
  document.addEventListener('DOMContentLoaded', function(){ try { applyAll(); } catch(e){} });
  window.mzSettings.get = function(){ return {theme: state.theme, font: state.font}; };
  window.mzTech.get = function(){ return { f: state.techFont || '', up: !!state.techUpper }; };
})();
