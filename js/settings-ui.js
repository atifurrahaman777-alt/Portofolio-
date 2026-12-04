(function(){
  var S = window.mzSettings;
  if (!S) return;
  var fo = document.getElementById('mzFonts');
  var tl = document.getElementById('mzThemes');
  var rs = document.getElementById('mzReset');
  if (!fo && !tl) return;

  var previewLoaded = false;
  function loadPreview(){
    if (previewLoaded) return;
    previewLoaded = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@600&family=Nunito:wght@700&family=Space+Grotesk:wght@600&family=Merriweather:wght@700&family=JetBrains+Mono:wght@700&display=swap';
    document.head.appendChild(l);
  }

  function render(){
    if (tl) {
      tl.replaceChildren();
      S.THEMES.forEach(function(t){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mz-th' + (t.id === S.get().theme ? ' sel' : '');
        b.style.backgroundColor = t.d;
        b.style.color = t.od;
        b.style.width = '36px';
        b.style.height = '36px';
        b.style.borderRadius = '50%';
        b.title = t.n;
        b.addEventListener('click', function(){ S.set({theme: t.id}); render(); });
        tl.appendChild(b);
      });
    }
    if (fo) {
      fo.replaceChildren();
      S.FONTS.forEach(function(f){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mz-fo' + (f.id === S.get().font ? ' sel' : '');
        var name = document.createElement('b');
        name.textContent = f.n;
        var sm = document.createElement('small');
        sm.textContent = 'Aa Bb Cc 123';
        if (f.css) { name.style.fontFamily = f.css; sm.style.fontFamily = f.css; }
        b.append(name, sm);
        b.addEventListener('click', function(){ S.set({font: f.id}); render(); });
        fo.appendChild(b);
      });
    }
  }

  if (rs) rs.addEventListener('click', function(){ S.set({theme: 'mono', font: 'bawaan'}); render(); });

  document.querySelectorAll('[data-tab="tab-pengaturan"]').forEach(function(b){
    b.addEventListener('click', loadPreview);
  });

  var fr = document.getElementById('toolFrame');
  if (fr) fr.addEventListener('load', function(){
    try { S.applyTo(fr.contentDocument); } catch (e) {}
  });

  render();
})();
