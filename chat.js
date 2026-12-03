(() => {
  const $ = id => document.getElementById(id);
  const root = $('gc'), list = $('gc-list'), thread = $('gc-thread'), input = $('gc-input'), act = $('gc-action'), status = $('gc-status');
  const palette = ['#ff7b7b', '#c792ea', '#4dd0e1', '#ffd166', '#7bd88f', '#ff9f68', '#6fa8ff'];
  const bgs = ['#7c3aed', '#0f766e', '#be185d', '#b45309', '#1d4ed8', '#15803d'];
  const IC = {
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    back: '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v4"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bars: '<path d="M6 20V10M12 20V4M18 20v-6"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-4-1L3 20l1-5.5a8.5 8.5 0 1 1 17-3z"/>'
  };
  const ic = (k, s = 22) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>';
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function colorFor(name) {
    let h = 0;
    for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  }
  function inkFor(bg) {
    const n = parseInt(String(bg).slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#14130f' : '#ffffff';
  }
  const ini = name => (String(name).trim()[0] || '?').toUpperCase();
  function ago(ts) {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return 'baru saja';
    if (m < 60) return m + ' mnt lalu';
    return Math.floor(m / 60) + ' jam lalu';
  }
  function clock(ts) {
    if (!ts) return '';
    const d = new Date(ts), now = new Date();
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    if (now - d < 604800000) return d.toLocaleDateString('id-ID', { weekday: 'short' });
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' });
  }
  function fullTime(ts) {
    return new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }
  function avatarEl(name, avatar, size) {
    const av = el('div', 'gc-av');
    const bg = colorFor(name);
    av.style.cssText = 'width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.42) + 'px;background:' + bg + ';color:' + inkFor(bg);
    if (avatar) {
      const img = new Image();
      img.alt = ''; img.referrerPolicy = 'no-referrer'; img.src = avatar;
      img.onerror = () => { img.remove(); av.textContent = ini(name); };
      av.appendChild(img);
    } else av.textContent = ini(name);
    return av;
  }
  function groupAvatar(size) {
    const av = el('div', 'gc-av gc-av-group');
    av.style.cssText = 'width:' + size + 'px;height:' + size + 'px';
    av.innerHTML = ic('users', Math.round(size * 0.46));
    return av;
  }

  let cid = ls.get('chat_cid') || '';
  if (!cid) { cid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls.set('chat_cid', cid); }

  const HTTPS_IMG = /^https:\/\/[^\s"'<>]{1,280}$/;
  function authProfile() {
    let name = '', avatar = '';
    try {
      const p = window.currentUserProfile;
      if (p && typeof p === 'object') {
        if (typeof p.name === 'string') name = p.name.trim().slice(0, 20);
        if (typeof p.photoURL === 'string' && HTTPS_IMG.test(p.photoURL)) avatar = p.photoURL;
      }
    } catch {}
    try {
      if (window.firebase && firebase.apps && firebase.apps.length) {
        const u = firebase.auth().currentUser;
        if (u) {
          if (!name && typeof u.displayName === 'string') name = u.displayName.trim().slice(0, 20);
          if (!avatar && typeof u.photoURL === 'string' && HTTPS_IMG.test(u.photoURL)) avatar = u.photoURL;
        }
      }
    } catch {}
    return { name, avatar };
  }
  function profile() {
    let name = ls.get('chat_name');
    let avatar = ls.get('chat_avatar') || '';
    if (avatar && !HTTPS_IMG.test(avatar)) avatar = '';
    if (!name || !avatar) {
      const auth = authProfile();
      if (!name) name = auth.name;
      if (!avatar) avatar = auth.avatar;
    }
    return { name, avatar };
  }
  function saveName(name) {
    const n = String(name || '').trim().slice(0, 20);
    if (n) ls.set('chat_name', n);
  }
  function showNameBar() {
    $('gc-profilebar').hidden = false;
    status.textContent = 'Isi nama dulu buat chat.';
    const inp = $('gc-nameinput');
    if (!inp.value) inp.value = profile().name || '';
    inp.focus();
  }
  function hideNameBar() { $('gc-profilebar').hidden = true; }
  function ensureProfile() {
    const p = profile();
    if (!p.name) { showNameBar(); return null; }
    hideNameBar();
    return p;
  }

  let data = { messages: [], stories: [], notes: [], online: 1, dms: [], members: [], dm: null };
  let active = null, pane = 'chat', find = '';
  let msgSig = null, storySig = null, noteSig = null, listSig = null;
  let replyTo = null, loadedOnce = false, force = true, storyTimer = null;
  let bellOn = ls.get('chat_bell') !== '0';
  let clearTs = parseInt(ls.get('chat_clear'), 10) || 0;
  let ac = null, rec = null, recording = false;
  let isOwner = false, banned = false, bans = [], lastTs = 0, sending = false;

  $('gc-users').innerHTML = ic('users');
  $('gc-back').innerHTML = ic('back');
  $('gc-cmenu').innerHTML = ic('more');
  $('gc-eye').innerHTML = ic('eye');
  $('gc-sticker').innerHTML = ic('smile');
  $('gc-peer').appendChild(groupAvatar(38));
  function syncBell() { $('gc-bell').innerHTML = ic('bell') + (bellOn ? '<i class="gc-bdot"></i>' : ''); }
  function syncTheme() { $('gc-theme').innerHTML = ic(root.classList.contains('light') ? 'sun' : 'moon'); }
  function setLight(on) {
    root.classList.toggle('light', on);
    document.body.classList.toggle('light-mode', on);
    syncTheme();
  }
  function renderMe() {
    const p = profile();
    const box = $('gc-me');
    box.textContent = '';
    box.appendChild(avatarEl(p.name || '?', p.avatar, 32));
  }
  function syncAct() {
    if (recording) { act.classList.add('rec'); act.innerHTML = ic('stop'); return; }
    act.classList.remove('rec');
    act.innerHTML = input.value.trim() ? ic('send') : ic('mic');
  }
  if (ls.get('chat_light') === '1') setLight(true);
  else if (ls.get('chat_light') === '0') setLight(false);
  else syncTheme();
  if (ls.get('chat_hidetop') === '1') $('gc-top').hidden = true;
  syncBell(); renderMe(); syncAct();

  function initAudio() {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      if (!ac) ac = new A();
      if (ac.state === 'suspended' && ac.resume) {
        const p = ac.resume();
        if (p && p.catch) p.catch(() => {});
      }
    } catch {}
  }
  function tone() {
    try {
      if (!ac) return;
      const o = ac.createOscillator(), g = ac.createGain();
      o.connect(g); g.connect(ac.destination);
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.08, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25);
      o.start(); o.stop(ac.currentTime + 0.25);
    } catch {}
  }
  function beep() {
    initAudio();
    if (ac && ac.state === 'suspended' && ac.resume) {
      const p = ac.resume();
      if (p && p.then) { p.then(tone).catch(() => {}); return; }
    }
    tone();
  }
  // AudioContext hanya dibuat/dibangkitkan saat ada gerakan pengguna
  document.addEventListener('click', initAudio, { once: true });
  document.addEventListener('keydown', initAudio, { once: true });

  async function needLogin() {
    status.textContent = 'Sesi berakhir. Muat ulang lalu masuk lagi.';
  }
  async function post(body) {
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, await authHeaders()), body: JSON.stringify(Object.assign({ cid }, body)) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (d.banned) setBanned(true);
        if (r.status === 401) { await needLogin(); return false; }
        status.textContent = d.message || 'Gagal.';
        return false;
      }
      status.textContent = '';
      return d;
    } catch { status.textContent = 'Koneksi bermasalah.'; return false; }
  }

  // === Navigasi: daftar chat, story, dan percakapan ========================
  function setPane(p) {
    pane = p;
    root.dataset.pane = p;
    $('gc-pane-chat').hidden = p !== 'chat';
    $('gc-pane-story').hidden = p !== 'story';
    document.querySelectorAll('#gc-tabs button').forEach(b => {
      const on = b.dataset.gt === p;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (p === 'story') { renderStories(); renderNotes(); }
  }
  function renderConvHead() {
    const dm = !!active;
    $('gc-cname').textContent = dm ? ((data.dm && data.dm.name) || active) : 'Chat Global';
    $('gc-csub').textContent = dm ? 'Chat pribadi' : data.online + ' orang online';
    const peer = $('gc-peer');
    peer.textContent = '';
    peer.appendChild(dm ? avatarEl((data.dm && data.dm.name) || active, data.dm && data.dm.avatar, 38) : groupAvatar(38));
  }
  function openChat(name) {
    const next = name || null;
    if (next !== active) data.dm = null;
    active = next;
    root.dataset.view = 'conv';
    $('gc-conv').hidden = false;
    $('gc-pane-chat').hidden = true;
    $('gc-pane-story').hidden = true;
    $('gc-tabs').hidden = true;
    clearReply(); hideEmoji(); hideNameBar();
    status.textContent = '';
    force = true;
    msgSig = null;
    renderConvHead();
    thread.textContent = '';
    renderThread();
    load();
  }
  function closeChat() {
    if (recording) cancelRec();
    active = null;
    data.dm = null;
    root.dataset.view = 'list';
    $('gc-conv').hidden = true;
    $('gc-tabs').hidden = false;
    clearReply(); hideEmoji(); hideNameBar();
    setPane(pane);
    renderChatList();
    load();
  }
  $('gc-tabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-gt]');
    if (b) setPane(b.dataset.gt);
  });
  $('gc-back').addEventListener('click', closeChat);
  $('gc-cmenu').addEventListener('click', openConvMenu);
  $('gc-find').addEventListener('input', e => { find = e.target.value; renderChatList(); });
  $('gc-eye').addEventListener('click', () => {
    const top = $('gc-top');
    top.hidden = !top.hidden;
    ls.set('chat_hidetop', top.hidden ? '1' : '0');
  });

  // === Daftar chat =========================================================
  const previewOf = (m, dm) => {
    if (!m) return '';
    const body = m.aud ? 'Pesan suara' : (m.text || '');
    if (dm) return (m.mine ? 'Kamu: ' : '') + body;
    return (m.mine ? 'Kamu: ' : (m.name ? m.name + ': ' : '')) + body;
  };
  function chatRow(o) {
    const row = el('button', 'gc-chat');
    row.type = 'button';
    row.appendChild(o.group ? groupAvatar(46) : avatarEl(o.name, o.avatar, 46));
    const body = el('div', 'gc-chat-body');
    const top = el('div', 'gc-chat-top');
    top.append(el('b', 'gc-chat-name', o.name), el('span', 'gc-chat-time', o.ts ? clock(o.ts) : ''));
    const bot = el('div', 'gc-chat-bot');
    bot.appendChild(el('span', 'gc-chat-prev', o.preview || 'Belum ada pesan'));
    if (o.badge) bot.appendChild(el('span', 'gc-chat-badge', o.badge));
    body.append(top, bot);
    row.appendChild(body);
    row.addEventListener('click', () => openChat(o.group ? null : o.name));
    return row;
  }
  function renderChatList() {
    const q = find.trim().toLowerCase();
    const hit = (s) => !q || String(s).toLowerCase().includes(q);
    list.textContent = '';
    const last = data.messages[data.messages.length - 1];
    const chats = [{ group: true, name: 'Chat Global', preview: previewOf(last, false) || 'Ruang obrolan semua orang', ts: last ? last.ts : 0, badge: data.online + ' online' }];
    (data.dms || []).forEach(d => {
      chats.push({ group: false, name: d.name, avatar: d.avatar, preview: previewOf(d.last, true) || 'Chat pribadi', ts: d.ts });
    });
    const shown = chats.filter(c => hit(c.name) || hit(c.preview));
    const dmNames = new Set((data.dms || []).map(d => String(d.name).toLowerCase()));
    const contacts = (data.members || []).filter(m => !dmNames.has(String(m.name).toLowerCase()) && hit(m.name));
    if (!shown.length && !contacts.length) {
      const empty = el('div', 'gc-empty');
      empty.append(el('b', '', 'Tidak ketemu'), el('span', '', q ? 'Coba nama lain.' : 'Belum ada chat.'));
      list.appendChild(empty);
      return;
    }
    shown.forEach(c => list.appendChild(chatRow(c)));
    if (contacts.length) {
      list.appendChild(el('div', 'gc-sec', 'Kontak'));
      contacts.forEach(m => {
        const row = chatRow({ group: false, name: m.name, avatar: m.avatar, preview: 'Mulai chat pribadi', ts: 0 });
        list.appendChild(row);
      });
    }
  }

  // === Cerita & catatan ====================================================
  function openStory(s) {
    const ov = $('gc-overlay');
    ov.textContent = '';
    ov.style.background = bgs[s.bg % bgs.length];
    const bar = el('div', 'gc-ov-bar'); bar.appendChild(document.createElement('i'));
    const top = el('div', 'gc-ov-top');
    const who = el('div');
    who.append(el('b', '', s.name), el('small', '', ago(s.ts)));
    top.append(avatarEl(s.name, s.avatar, 40), who);
    ov.append(bar, top, el('div', 'gc-ov-body', s.text));
    ov.hidden = false;
    clearTimeout(storyTimer);
    storyTimer = setTimeout(closeStory, 6000);
  }
  function closeStory() { clearTimeout(storyTimer); $('gc-overlay').hidden = true; }
  $('gc-overlay').addEventListener('click', closeStory);

  function openComposer(o) {
    const old = $('gc-sheet');
    if (old) old.remove();
    if (!$('gc-sheet-css')) {
      const st = document.createElement('style');
      st.id = 'gc-sheet-css';
      st.textContent = '#gc-sheet textarea::placeholder{color:var(--ui-text-3)}#gc-sheet button{font:inherit;cursor:pointer}';
      document.head.appendChild(st);
    }
    const p0 = profile();
    const C = sheetColors();
    let bg = Math.floor(Math.random() * bgs.length);

    const wrap = el('div');
    wrap.id = 'gc-sheet';
    wrap.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:var(--ui-overlay);overscroll-behavior:contain';
    const panel = el('div');
    panel.style.cssText = 'width:100%;max-width:520px;box-sizing:border-box;background:' + C.bg + ';color:' + C.fg + ';border:1px solid var(--ui-border-hi);border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,.45);padding:16px;max-height:90vh;overflow-y:auto;display:flex;flex-direction:column;gap:12px';

    const head = el('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px';
    const title = el('b', '', o.title);
    title.style.cssText = 'font:500 24px/1.05 var(--ui-display);letter-spacing:-.02em'; title.style.setProperty('font-weight','500','important');
    const x = el('button', '', 'Tutup');
    x.type = 'button';
    x.style.cssText = 'background:none;border:0;color:' + C.mu + ';font:500 11px var(--ui-font);letter-spacing:0;text-transform:none';
    head.append(title, x);
    panel.appendChild(head);

    let nameIn = null;
    if (!p0.name) {
      nameIn = el('input');
      nameIn.type = 'text';
      nameIn.maxLength = 20;
      nameIn.placeholder = 'Nama kamu (maks 20 huruf)';
      nameIn.style.cssText = 'padding:11px 12px;border:1px solid' + C.ln + ';border-radius:10px;background:' + C.fi + ';color:' + C.fg + ';font:inherit;outline:0';
      panel.appendChild(nameIn);
    }

    const ta = el('textarea');
    ta.maxLength = o.max;
    ta.rows = o.colors ? 4 : 3;
    ta.placeholder = o.placeholder;
    ta.value = o.initial || '';
    let box = ta;
    if (o.colors) {
      box = el('div');
      box.style.cssText = 'border:1px solid var(--ui-border-hi);border-radius:12px;padding:18px;min-height:130px;display:flex;align-items:center;justify-content:center;transition:background .2s';
      ta.style.cssText = 'width:100%;box-sizing:border-box;background:transparent;border:0;outline:0;resize:none;color:#fff;text-align:center;font:inherit;font-size:1.25rem;font-weight:700;text-shadow:0 1px 3px rgba(0,0,0,.35)';
      box.appendChild(ta);
      box.style.background = bgs[bg];
    } else {
      ta.style.cssText = 'width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid' + C.ln + ';border-radius:10px;background:' + C.fi + ';color:' + C.fg + ';font:inherit;resize:none;outline:0';
    }
    panel.appendChild(box);

    const cnt = el('div', '', ta.value.length + '/' + o.max);
    cnt.style.cssText = 'text-align:right;font:500 11px var(--ui-font);letter-spacing:0;color:' + C.mu;
    ta.addEventListener('input', () => { cnt.textContent = ta.value.length + '/' + o.max; });
    panel.appendChild(cnt);

    if (o.colors) {
      const row = el('div');
      row.style.cssText = 'display:flex;gap:10px;justify-content:center;flex-wrap:wrap';
      const dots = [];
      const mark = () => dots.forEach((d, i) => { d.style.borderColor = i === bg ? C.fg : 'transparent'; });
      bgs.forEach((c, i) => {
        const d = el('button');
        d.type = 'button';
        d.setAttribute('aria-label', 'Warna ' + (i + 1));
        d.style.cssText = 'width:32px;height:32px;border:1px solid transparent;background:' + c + ';border-radius:8px';
        d.addEventListener('click', () => { bg = i; box.style.background = c; mark(); });
        row.appendChild(d);
        dots.push(d);
      });
      mark();
      panel.appendChild(row);
    }

    if (o.hint) {
      const note = el('div', '', o.hint);
      note.style.cssText = 'font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;color:' + C.mu;
      panel.appendChild(note);
    }

    const hint = el('div');
    hint.style.cssText = 'min-height:1.2em;font-size:.82rem;color:var(--ui-negative)';
    panel.appendChild(hint);

    const acts = el('div');
    acts.style.cssText = 'display:flex;gap:10px';
    const go = el('button', '', o.cta);
    go.type = 'button';
    go.style.cssText = 'flex:1;padding:12px;border:1px solid var(--ui-accent);border-radius:10px;background:var(--ui-accent);color:var(--ui-on-accent);font:500 11px var(--ui-font);letter-spacing:0;text-transform:none';

    let busy = false;
    const close = () => { wrap.remove(); };
    const submit = async remove => {
      if (busy) return;
      const t = remove ? '' : ta.value.trim();
      let name = p0.name;
      if (!name) {
        name = ((nameIn && nameIn.value) || '').trim().slice(0, 20);
        if (!name) { hint.textContent = 'Isi namamu dulu.'; return; }
      }
      if (!t && !o.allowEmpty) { hint.textContent = 'Tulisannya masih kosong.'; return; }
      busy = true;
      go.disabled = true;
      hint.textContent = '';
      const res = await o.send(name, p0.avatar, t, bg);
      busy = false;
      go.disabled = false;
      if (res) {
        if (!p0.name) { saveName(res.name || name); renderMe(); }
        close();
      } else hint.textContent = status.textContent || 'Gagal, coba lagi.';
    };

    if (o.removable) {
      const rm = el('button', '', 'Hapus');
      rm.type = 'button';
      rm.style.cssText = 'padding:12px 18px;border:1px solid var(--ui-border);border-radius:10px;background:none;color:var(--ui-negative);font:500 11px var(--ui-font);letter-spacing:0;text-transform:none';
      rm.addEventListener('click', () => submit(true));
      acts.appendChild(rm);
    }
    go.addEventListener('click', () => submit(false));
    acts.appendChild(go);
    panel.appendChild(acts);

    x.addEventListener('click', close);
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(false); }
    });
    wrap.appendChild(panel);
    document.body.appendChild(wrap);
    ta.focus();
  }

  function addStory() {
    openComposer({
      title: 'Story baru', cta: 'Kirim story', max: 140, colors: true,
      placeholder: 'Apa yang lagi kamu pikirin?',
      hint: 'Story tampil di tab Story, bukan di daftar chat.',
      send: async (name, avatar, text, bg) => {
        const d = await post({ type: 'story', name, avatar, text, bg });
        if (d) { storySig = null; setPane('story'); load(); }
        return d;
      }
    });
  }
  function addNote(current) {
    openComposer({
      title: 'Catatan', cta: 'Simpan', max: 60, initial: current || '',
      allowEmpty: true, removable: !!current, placeholder: 'Tulis catatan singkat...',
      send: async (name, avatar, text) => {
        const d = await post({ type: 'note', name, avatar, text });
        if (d) { noteSig = null; load(); }
        return d;
      }
    });
  }

  function storyItem(name, avatar, story, own) {
    const it = el('div', 'gc-item');
    const ring = el('div', 'gc-ring ' + (story ? 'on' : 'dashed'));
    ring.appendChild(avatarEl(name, avatar, 60));
    if (own) {
      const plus = el('button', 'gc-plus');
      plus.type = 'button';
      plus.innerHTML = ic('plus', 14);
      plus.addEventListener('click', e => { e.stopPropagation(); addStory(); });
      ring.appendChild(plus);
    }
    it.append(ring, el('div', 'gc-lbl', own ? 'Story-mu' : name), el('div', 'gc-sub', story ? ago(story.ts) : (own ? 'Tambah' : '')));
    it.addEventListener('click', () => { if (story) openStory(story); else if (own) addStory(); });
    return it;
  }
  function renderStories() {
    const me = profile();
    const box = $('gc-stories');
    box.textContent = '';
    const mine = data.stories.find(s => s.mine) || null;
    const byUser = new Map();
    data.stories.filter(s => !s.mine).forEach(s => { if (!byUser.has(s.name)) byUser.set(s.name, s); });
    box.appendChild(storyItem(me.name || 'Kamu', me.avatar, mine, true));
    byUser.forEach((s, name) => box.appendChild(storyItem(name, s.avatar, s, false)));
  }

  function noteItem(name, avatar, note, own) {
    const it = el('div', 'gc-item');
    const b = el('div', 'gc-nb' + (note ? '' : ' new'));
    if (note) {
      const h = el('div', 'gc-nh');
      h.innerHTML = ic('bars', 12);
      h.appendChild(el('span', '', own ? 'Catatanmu' : name));
      b.append(h, el('div', 'gc-nt', note.text));
    } else b.textContent = 'Catatan baru';
    it.append(b, el('div', 'gc-dots'), avatarEl(name, avatar, 56), el('div', 'gc-lbl', own ? 'Catatanmu' : name));
    if (own) it.addEventListener('click', () => addNote(note ? note.text : ''));
    return it;
  }
  function renderNotes() {
    const me = profile();
    const box = $('gc-notes');
    box.textContent = '';
    const mine = data.notes.find(n => n.mine) || null;
    box.appendChild(noteItem(me.name || 'Kamu', me.avatar, mine, true));
    data.notes.filter(n => !n.mine).forEach(n => box.appendChild(noteItem(n.name, n.avatar, n, false)));
  }

  // === Lembar menu & profil ================================================
  async function authHeaders() {
    try {
      if (window.firebase && firebase.apps && firebase.apps.length) {
        const u = firebase.auth().currentUser;
        if (u) return { Authorization: 'Bearer ' + await u.getIdToken() };
      }
    } catch {}
    return {};
  }
  function setBanned(v) {
    if (banned === v) return;
    banned = v;
    input.disabled = v;
    input.placeholder = v ? 'Akunmu diblokir dari chat' : 'Tulis pesan';
    act.disabled = v;
    status.textContent = v ? 'Akunmu diblokir dari chat oleh admin.' : '';
  }
  function sheetColors() {
    return {
      bg: 'var(--ui-surface)', fg: 'var(--ui-text)', mu: 'var(--ui-text-3)',
      ln: 'var(--ui-border)', fi: 'var(--ui-raised)',
      ac: 'var(--ui-accent)', on: 'var(--ui-on-accent)'
    };
  }
  function openSheet(title) {
    const old = $('gc-sheet2');
    if (old) old.remove();
    const C = sheetColors();
    const wrap = el('div');
    wrap.id = 'gc-sheet2';
    wrap.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:var(--ui-overlay);overscroll-behavior:contain';
    const panel = el('div');
    panel.style.cssText = 'width:100%;max-width:520px;box-sizing:border-box;background:' + C.bg + ';color:' + C.fg + ';border:1px solid var(--ui-border-hi);border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,.45);padding:16px;max-height:88vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px';
    const head = el('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px';
    const t = el('b', '', title);
    t.style.cssText = 'font:500 24px/1.05 var(--ui-display);letter-spacing:-.02em'; t.style.setProperty('font-weight','500','important');
    const x = el('button', '', 'Tutup');
    x.type = 'button';
    x.style.cssText = 'background:none;border:0;color:' + C.mu + ';font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;cursor:pointer';
    head.append(t, x);
    panel.appendChild(head);
    const close = () => wrap.remove();
    x.addEventListener('click', close);
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    wrap.appendChild(panel);
    document.body.appendChild(wrap);
    return { panel, close, C };
  }
  function menuBtn(C, label, color, fn, armedLabel) {
    const b = el('button', '', label);
    b.type = 'button';
    b.style.cssText = 'padding:12px;border:1px solid' + C.ln + ';border-radius:10px;background:' + C.fi + ';color:' + color + ';font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;text-align:center;cursor:pointer';
    let armed = false;
    b.addEventListener('click', () => {
      if (armedLabel && !armed) { armed = true; b.textContent = armedLabel; b.style.borderColor = color; return; }
      fn();
    });
    return b;
  }
  function openProfile() {
    const sh = openSheet('Profil');
    const p = profile();
    const row = el('div');
    row.style.cssText = 'display:flex;align-items:center;gap:12px';
    row.appendChild(avatarEl(p.name || '?', p.avatar, 56));
    const info = el('div');
    info.style.cssText = 'min-width:0';
    info.append(el('b', '', p.name || 'Belum ada nama'), el('div', '', p.avatar ? 'Foto dari tautan' : 'Pakai inisial'));
    info.lastChild.style.cssText = 'font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;color:' + sh.C.mu;
    row.appendChild(info);
    sh.panel.appendChild(row);

    const nameIn = el('input');
    nameIn.type = 'text'; nameIn.maxLength = 20; nameIn.value = p.name || '';
    nameIn.placeholder = 'Nama (maks 20 huruf)';
    nameIn.style.cssText = 'padding:11px 12px;border:1px solid' + sh.C.ln + ';border-radius:10px;background:' + sh.C.fi + ';color:' + sh.C.fg + ';font:inherit;outline:0';
    sh.panel.appendChild(nameIn);

    const avIn = el('input');
    avIn.type = 'url'; avIn.value = p.avatar || '';
    avIn.placeholder = 'Link foto https://... (opsional)';
    avIn.style.cssText = 'padding:11px 12px;border:1px solid' + sh.C.ln + ';border-radius:10px;background:' + sh.C.fi + ';color:' + sh.C.fg + ';font:inherit;outline:0';
    sh.panel.appendChild(avIn);

    const hint = el('div');
    hint.style.cssText = 'min-height:1.1em;font:500 11px var(--ui-font);color:var(--ui-negative)';
    sh.panel.appendChild(hint);

    const save = el('button', '', 'Simpan profil');
    save.type = 'button';
    save.style.cssText = 'padding:12px;border:1px solid' + sh.C.ac + ';border-radius:10px;background:' + sh.C.ac + ';color:' + sh.C.on + ';font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;cursor:pointer';
    save.addEventListener('click', () => {
      const n = nameIn.value.trim().slice(0, 20);
      const a = avIn.value.trim();
      if (!n) { hint.textContent = 'Nama tidak boleh kosong.'; nameIn.focus(); return; }
      if (a && !HTTPS_IMG.test(a)) { hint.textContent = 'Link foto harus diawali https://'; return; }
      ls.set('chat_name', n);
      if (a) ls.set('chat_avatar', a); else ls.del('chat_avatar');
      storySig = null; noteSig = null; msgSig = null;
      renderMe(); sh.close(); load();
    });
    sh.panel.appendChild(save);
  }
  function openMembers() {
    const sh = openSheet('Kontak');
    const lab = text => {
      const d = el('div', '', text);
      d.style.cssText = 'margin:4px 0 0;font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;color:' + sh.C.mu;
      return d;
    };
    const row = text => {
      const r = el('div', '', text);
      r.style.cssText = 'padding:10px 12px;border:1px solid ' + sh.C.ln + ';border-radius:10px;background:' + sh.C.fi + ';overflow-wrap:anywhere';
      return r;
    };
    let members = (data.members || []).slice();
    if (!members.length) {
      const names = [...new Set(data.messages.map(m => m.name).concat(data.stories.map(s => s.name), data.notes.map(n => n.name)))];
      members = names.filter(n => n && n !== profile().name).map(name => ({ name, avatar: '' }));
    }
    sh.panel.appendChild(lab('Mulai chat pribadi (' + members.length + ')'));
    if (!members.length) sh.panel.appendChild(row('Belum ada anggota lain.'));
    members.forEach(m => {
      const b = el('button');
      b.type = 'button';
      b.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:1px solid ' + sh.C.ln + ';border-radius:10px;background:' + sh.C.fi + ';color:' + sh.C.fg + ';text-align:left;font:inherit;cursor:pointer';
      b.append(avatarEl(m.name, m.avatar, 38));
      const txt = el('div');
      txt.style.cssText = 'min-width:0;flex:1';
      txt.append(el('b', '', m.name), el('div', '', 'Chat pribadi'));
      txt.lastChild.style.cssText = 'font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;color:' + sh.C.mu;
      b.appendChild(txt);
      b.appendChild(el('span', '', '→'));
      b.addEventListener('click', () => { sh.close(); openChat(m.name); });
      sh.panel.appendChild(b);
    });
    if (isOwner) {
      sh.panel.appendChild(lab('Diblokir (' + bans.length + ')'));
      if (!bans.length) sh.panel.appendChild(row('Tidak ada.'));
      bans.forEach(bn => {
        const r = el('div');
        r.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 12px;border:1px solid ' + sh.C.ln + ';border-radius:10px;background:' + sh.C.fi;
        const nm = el('span', '', bn.name || '(tanpa nama)');
        nm.style.overflowWrap = 'anywhere';
        const un = el('button', '', 'Cabut');
        un.type = 'button';
        un.style.cssText = 'padding:7px 12px;border:1px solid ' + sh.C.ln + ';border-radius:8px;background:none;color:var(--ui-positive);font:500 11px var(--ui-font);letter-spacing:0;text-transform:none;cursor:pointer';
        un.addEventListener('click', async () => {
          un.disabled = true;
          if (await post({ type: 'unban', banId: bn.id })) { await load(); sh.close(); openMembers(); }
          else un.disabled = false;
        });
        r.append(nm, un);
        sh.panel.appendChild(r);
      });
    }
  }
  function toggleClear(sh) {
    sh.close();
    if (clearTs) {
      clearTs = 0; ls.del('chat_clear');
      status.textContent = 'Semua pesan ditampilkan lagi.';
    } else {
      clearTs = Date.now(); ls.set('chat_clear', String(clearTs));
      status.textContent = 'Tampilan chat dibersihkan (hanya di perangkat ini).';
    }
    msgSig = null; force = true; load();
  }
  function openConvMenu() {
    const sh = openSheet(active || 'Chat Global');
    sh.panel.appendChild(menuBtn(sh.C, 'Profil saya', sh.C.fg, () => { sh.close(); openProfile(); }));
    sh.panel.appendChild(menuBtn(sh.C, 'Kontak', sh.C.fg, () => { sh.close(); openMembers(); }));
    if (active) sh.panel.appendChild(menuBtn(sh.C, 'Buka Chat Global', sh.C.fg, () => { sh.close(); openChat(null); }));
    sh.panel.appendChild(menuBtn(sh.C, clearTs ? 'Tampilkan lagi pesan' : 'Bersihkan tampilan', clearTs ? sh.C.fg : 'var(--ui-negative)', () => toggleClear(sh)));
  }
  function openMsgMenu(m) {
    const mine = !!m.mine;
    const canDel = mine || (!active && isOwner);
    const canBan = !active && isOwner && !mine;
    const sh = openSheet(active || m.name || 'Pesan');
    const prev = el('div', '', (m.text || '🎤 Pesan suara').slice(0, 100));
    prev.style.cssText = 'color:' + sh.C.mu + ';font-size:.9rem;overflow-wrap:anywhere';
    sh.panel.appendChild(prev);
    sh.panel.appendChild(menuBtn(sh.C, 'Balas', sh.C.fg, () => { sh.close(); setReply(m); }));
    if (canDel) {
      sh.panel.appendChild(menuBtn(sh.C, 'Hapus untuk semua', 'var(--ui-negative)', async () => {
        sh.close();
        const body = { type: 'delete', id: m.id };
        if (active) body.dm = active;
        if (await post(body)) { msgSig = null; await load(); }
      }, 'Ketuk lagi untuk menghapus'));
    }
    if (canBan) {
      sh.panel.appendChild(menuBtn(sh.C, 'Ban pengguna', 'var(--ui-negative)', async () => {
        sh.close();
        if (await post({ type: 'ban', id: m.id })) {
          await load();
          status.textContent = m.name + ' diblokir dari chat.';
        }
      }, 'Ketuk lagi untuk mem-ban ' + m.name));
    }
  }
  try {
    if (window.firebase && firebase.apps && firebase.apps.length) {
      firebase.auth().onAuthStateChanged(() => { msgSig = null; load(); });
    }
  } catch {}

  // === Balasan & daftar pesan ==============================================
  function setReply(m) {
    replyTo = { id: m.id, name: m.name, text: (m.text || '🎤 Pesan suara').slice(0, 80) };
    $('gc-rname').textContent = m.name;
    $('gc-rtext').textContent = m.text || '🎤 Pesan suara';
    $('gc-replybar').classList.add('on');
    input.focus();
  }
  function clearReply() { replyTo = null; $('gc-replybar').classList.remove('on'); }
  $('gc-rx').addEventListener('click', clearReply);

  function renderThread() {
    const src = active ? ((data.dm && data.dm.messages) || []) : data.messages;
    const msgs = src.filter(m => m.ts > clearTs);
    const near = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 100;
    thread.textContent = '';
    if (!msgs.length) {
      const empty = el('div', 'gc-empty');
      const mark = el('div', 'gc-empty-mark');
      mark.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 10-3.3 6.4L21 20l-1.2-3.4A8 8 0 0021 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>';
      empty.append(mark,
        el('b', '', active ? 'Belum ada pesan' : 'Belum ada obrolan'),
        el('span', '', active ? 'Mulai chat pribadi dengan ' + active + '.' : 'Buka Chat Global atau pilih kontak, lalu sapa duluan.'));
      thread.appendChild(empty);
      return;
    }
    let day = '', prev = null;
    msgs.forEach(m => {
      const d = new Date(m.ts), key = d.toDateString();
      if (key !== day) {
        day = key; prev = null;
        thread.appendChild(el('div', 'gc-day', key === new Date().toDateString() ? 'Hari ini'
          : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })));
      }
      const mine = !!m.mine;
      const first = !prev || prev.name !== m.name;
      const row = el('div', 'gc-row' + (mine ? ' me' : '') + (first ? ' first' : '') + (active ? ' dm' : ''));
      if (!active && !mine) row.appendChild(first ? avatarEl(m.name, m.avatar, 34) : el('div', 'gc-sp'));
      const bub = el('div', 'gc-bub');
      if (!active && !mine && first) {
        const n = el('span', 'gc-name', m.name);
        n.style.color = colorFor(m.name);
        bub.appendChild(n);
      }
      if (m.reply && m.reply.name) {
        const q = el('div', 'gc-quote');
        q.append(el('b', '', m.reply.name), el('span', '', m.reply.text));
        bub.appendChild(q);
      }
      bub.append((m.aud ? voiceEl(m) : el('span', 'gc-text', m.text)),
        el('span', 'gc-time', fullTime(m.ts)));
      bub.addEventListener('click', () => openMsgMenu(m));
      row.appendChild(bub);
      thread.appendChild(row);
      prev = m;
    });
    if (near || force) { thread.scrollTop = thread.scrollHeight; force = false; }
  }

  async function load() {
    const target = active;
    try {
      let url = '/api/chat?cid=' + encodeURIComponent(cid) + '&name=' + encodeURIComponent(profile().name || '');
      if (target) url += '&dm=' + encodeURIComponent(target);
      const r = await fetch(url, { cache: 'no-store', headers: await authHeaders() });
      const d = await r.json().catch(() => ({}));
      if (active !== target) return;
      if (!r.ok) { status.textContent = d.message || 'Gagal memuat chat.'; return; }
      status.textContent = '';
      data.messages = d.messages || [];
      data.stories = d.stories || [];
      data.notes = d.notes || [];
      data.dms = d.dms || [];
      data.members = d.members || [];
      data.online = d.online || 1;
      data.dm = target ? (d.dm || null) : null;
      isOwner = !!d.isOwner; bans = d.bans || [];
      setBanned(!!d.banned);
      if (banned) status.textContent = 'Akunmu diblokir dari chat oleh admin.';
      $('gc-online').textContent = data.online + ' online';
      if (target) renderConvHead();

      const gsig = data.messages.map(m => m.id).join(',');
      const dsig = target && data.dm ? data.dm.messages.map(m => m.id).join(',') : '';
      const sig = target + '|' + gsig + '|' + dsig + '|' + isOwner;
      if (sig !== msgSig) {
        const fresh = data.messages.filter(m => m.ts > lastTs && !m.mine);
        if (loadedOnce && bellOn && fresh.length) beep();
        data.messages.forEach(m => { if (m.ts > lastTs) lastTs = m.ts; });
        msgSig = sig;
        renderThread();
      }
      const ss = data.stories.map(s => s.id).join(',');
      if (ss !== storySig) { storySig = ss; renderStories(); }
      const ns = JSON.stringify(data.notes);
      if (ns !== noteSig) { noteSig = ns; renderNotes(); }
      const lsig = JSON.stringify([find, data.online, data.messages.length ? data.messages[data.messages.length - 1].id : '', data.dms, data.members]);
      if (lsig !== listSig) { listSig = lsig; renderChatList(); }
      loadedOnce = true;
    } catch { status.textContent = 'Koneksi bermasalah.'; }
  }

  async function sendMsg() {
    if (sending || banned || recording) return;
    const text = input.value.trim();
    if (!text) return;
    const p = ensureProfile();
    if (!p) return;
    sending = true;
    input.value = ''; syncAct();
    act.disabled = true;
    try {
      const body = active
        ? { type: 'dm', to: active, name: p.name, text, avatar: p.avatar, reply: replyTo }
        : { name: p.name, text, avatar: p.avatar, reply: replyTo };
      const d = await post(body);
      if (d) {
        saveName(d.name || p.name);
        clearReply(); force = true; msgSig = null;
        hideEmoji(); renderMe(); await load();
      } else if (!input.value) input.value = text;
    } finally {
      sending = false; act.disabled = false; syncAct();
    }
  }

  // === Rekam suara: inline, tanpa pop-up ===================================
  let mr = null, chunks = [], recStart = 0, recTick = null, recCancel = false, recStream = null;
  const fmt = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  function stopTracks() { if (recStream) recStream.getTracks().forEach(t => t.stop()); recStream = null; }
  function endRec() {
    clearInterval(recTick); recording = false;
    input.readOnly = false; input.placeholder = 'Tulis pesan';
    $('gc-recbar').hidden = true;
    stopTracks(); syncAct();
  }
  function cancelRec() {
    recCancel = true;
    if (mr && mr.state !== 'inactive') mr.stop();
    else endRec();
  }
  async function toggleVoice() {
    if (recording) { if (mr && mr.state !== 'inactive') mr.stop(); else endRec(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { status.textContent = 'Browser ini belum mendukung rekam suara.'; return; }
    const p = ensureProfile();
    if (!p) return;
    try {
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch { status.textContent = 'Izin mikrofon ditolak. Izinkan lewat setelan situs Chrome.'; return; }
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
    chunks = []; recCancel = false;
    try { mr = new MediaRecorder(recStream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 }); }
    catch { stopTracks(); status.textContent = 'Gagal memulai rekaman.'; return; }
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onerror = () => { recCancel = true; endRec(); status.textContent = 'Rekam suara gagal. Coba lagi.'; };
    mr.onstop = async () => {
      const dur = Math.max(1, Math.round((Date.now() - recStart) / 1000));
      const type = mr.mimeType || mime || 'audio/webm';
      endRec();
      if (recCancel || !chunks.length || sending) return;
      sending = true;
      act.disabled = true;
      try {
        const blob = new Blob(chunks, { type });
        if (blob.size > 280000) { status.textContent = 'Rekaman terlalu besar, coba lebih pendek.'; return; }
        const dataUrl = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(''); r.readAsDataURL(blob); });
        if (!dataUrl) { status.textContent = 'Gagal membaca rekaman.'; return; }
        const body = active
          ? { type: 'dm', to: active, name: p.name, text: '', avatar: p.avatar, reply: replyTo, audio: dataUrl, dur }
          : { name: p.name, text: '', avatar: p.avatar, reply: replyTo, audio: dataUrl, dur };
        const d = await post(body);
        if (d) {
          saveName(d.name || p.name);
          clearReply(); force = true; msgSig = null; await load();
        }
      } finally {
        sending = false; act.disabled = false; syncAct();
      }
    };
    recStart = Date.now(); recording = true;
    input.value = ''; input.readOnly = true; syncAct();
    $('gc-recbar').hidden = false;
    $('gc-rectime').textContent = '0:00';
    recTick = setInterval(() => {
      const t = Math.round((Date.now() - recStart) / 1000);
      $('gc-rectime').textContent = fmt(t);
      if (t >= 40 && mr.state === 'recording') mr.stop();
    }, 250);
    mr.start();
  }
  $('gc-reccancel').addEventListener('click', cancelRec);

  const audCache = new Map();
  let curAudio = null, curReset = null, curBtn = null;
  const PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  function voiceEl(m) {
    const box = el('div', 'gc-voice');
    const btn = el('button', 'gc-play');
    btn.type = 'button'; btn.innerHTML = PLAY;
    const track = el('div', 'gc-track'), fill = document.createElement('i');
    track.appendChild(fill);
    box.append(btn, track, el('span', 'gc-vdur', fmt(m.dur || 1)));
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      if (curAudio && curBtn === btn) { if (curAudio.paused) curAudio.play(); else curAudio.pause(); return; }
      if (curAudio) curAudio.pause();
      if (curReset) curReset();
      btn.disabled = true;
      let url = audCache.get(m.id);
      if (!url) {
        try {
          const r = await fetch('/api/chat?audio=' + encodeURIComponent(m.id), { cache: 'no-store' });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.audio) { status.textContent = d.message || 'Audio tidak tersedia.'; btn.disabled = false; return; }
          url = d.audio; audCache.set(m.id, url);
        } catch { status.textContent = 'Koneksi bermasalah.'; btn.disabled = false; return; }
      }
      btn.disabled = false;
      const a = new Audio(url);
      const reset = () => { btn.innerHTML = PLAY; fill.style.width = '0'; if (curBtn === btn) { curAudio = null; curBtn = null; curReset = null; } };
      curAudio = a; curBtn = btn; curReset = reset;
      a.addEventListener('timeupdate', () => {
        const d = a.duration && isFinite(a.duration) ? a.duration : (m.dur || 1);
        fill.style.width = Math.min(100, a.currentTime / d * 100) + '%';
      });
      a.addEventListener('play', () => { btn.innerHTML = PAUSE; });
      a.addEventListener('pause', () => { if (!a.ended) btn.innerHTML = PLAY; });
      a.addEventListener('ended', reset);
      a.play().catch(() => { status.textContent = 'Gagal memutar audio.'; reset(); });
    });
    return box;
  }

  // === Aksi komposer =======================================================
  act.addEventListener('click', () => {
    if (recording) { toggleVoice(); return; }
    if (sending) return;
    if (input.value.trim()) sendMsg(); else toggleVoice();
  });
  input.addEventListener('input', syncAct);
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (recording) { toggleVoice(); return; }
    if (sending) return;
    sendMsg();
  });

  $('gc-namesave').addEventListener('click', () => {
    const n = $('gc-nameinput').value.trim().slice(0, 20);
    if (!n) { $('gc-nameinput').focus(); return; }
    ls.set('chat_name', n);
    hideNameBar(); status.textContent = '';
    storySig = null; noteSig = null; msgSig = null;
    renderMe(); load();
  });
  $('gc-nameinput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); $('gc-namesave').click(); }
  });

  $('gc-theme').addEventListener('click', () => {
    const on = !root.classList.contains('light');
    setLight(on);
    ls.set('chat_light', on ? '1' : '0');
  });
  $('gc-bell').addEventListener('click', () => {
    bellOn = !bellOn;
    ls.set('chat_bell', bellOn ? '1' : '0');
    syncBell();
    if (bellOn) beep();
  });
  $('gc-users').addEventListener('click', openMembers);
  $('gc-me').addEventListener('click', openProfile);
  $('gc-sticker').addEventListener('click', () => $('gc-emoji').classList.toggle('on'));

  const emo = '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😗 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 😐 😑 😶 😏 😒 🙄 😬 😌 😔 😪 😴 😷 🤒 🤕 🤢 🤮 🥵 🥶 🥴 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😲 😳 🥺 😦 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 👻 👽 🤖 💩 🙈 🙉 🙊 👍 👎 👌 ✌️ 🤞 🤟 🤘 👈 👉 👆 👇 👋 🤝 👏 🙌 🙏 💪 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💯 💢 💥 💫 💦 🔥 ✨ ⭐ 🎉 🎊 🎁 🏆 ⚽ 🎮 🎧 🎵 📱 💻 💬 👀 ✅ ❌ ⚠️ 🍕 🍔 🍟 🍜 🍗 ☕ 🍺 🐶 🐱 🐹 🐸 🐵 🌹 🌈 ☀️ 🌙'.split(' ');
  const ep = $('gc-emoji');
  emo.forEach(e => {
    const b = el('button', '', e);
    b.type = 'button';
    b.addEventListener('click', () => { input.value += e; syncAct(); input.focus(); });
    ep.appendChild(b);
  });
  function hideEmoji() { ep.classList.remove('on'); }

  setInterval(() => { if (!document.hidden) load(); }, 8000);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.dataset.view === 'conv') closeChat();
  });
  setPane('chat');
  renderChatList();
  load();
  setTimeout(syncTheme, 0);
})();
