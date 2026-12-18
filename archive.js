(() => {
  const root = document.documentElement;
  const all = selector => document.querySelectorAll(selector);
  const language = document.getElementById('language');
  function setLanguage(lang) {
    root.lang = lang;
    const ko = lang === 'ko';
    const heading = document.querySelector('h1 span[lang="' + lang + '"]');
    document.title = (heading?.textContent || (ko ? '작품 지도' : 'Selected works')) + (ko ? ' — 이수민' : ' — Sumin Lee');
    all('[data-scale="out"]').forEach(b => b.ariaLabel = ko ? '축소' : 'Zoom out');
    all('[data-scale="in"]').forEach(b => b.ariaLabel = ko ? '확대' : 'Zoom in');
  }
  setLanguage(root.lang);
  language.onclick = () => {
    setLanguage(root.lang === 'en' ? 'ko' : 'en');
    try { localStorage.setItem('iict.language', root.lang); } catch {}
  };
  window.addEventListener('pageshow', () => {
    try { setLanguage(localStorage.getItem('iict.language') === 'ko' ? 'ko' : 'en'); } catch {}
  });
  all('[data-open]').forEach(button => {
    const dialog = document.getElementById(button.dataset.open);
    button.onclick = () => dialog.showModal();
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
    dialog.querySelectorAll('a').forEach(link => link.addEventListener('click', () => dialog.close()));
  });

  const map = document.getElementById('map');
  if (!map) return;
  const sheet = document.getElementById('sheet');
  let x = 0, y = 0, scale = 1, drag, moved = false;
  const clamp = (v,min,max) => Math.max(min, Math.min(max,v));
  function paint() {
    const limit = Math.max(.15, scale / 2 - .17);
    x = clamp(x, -map.clientWidth * limit, map.clientWidth * limit);
    y = clamp(y, -map.clientHeight * limit, map.clientHeight * limit);
    sheet.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }
  function zoom(multiplier, cx = 0, cy = 0) {
    const next = clamp(scale * multiplier, .72, 3.2);
    x = cx + (x - cx) * next / scale;
    y = cy + (y - cy) * next / scale;
    scale = next;
    paint();
  }
  function reset() {
    scale = 1; x = 0; y = 0;
    paint();
    highlight('');
  }
  function highlight(id) {
    all('.caption > div').forEach(el => el.hidden = el.id !== 'note' + id);
    all('.lines polyline').forEach(el => el.classList.toggle('current', el.dataset.group === id));
  }
  all('[data-scale]').forEach(b => {
    b.onclick = () => b.dataset.scale === 'reset' ? reset() : zoom(b.dataset.scale === 'in' ? 1.26 : 1/1.26);
  });
  map.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const dy = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    zoom(Math.exp(-clamp(dy,-160,160)*.0017),event.clientX-map.clientWidth/2,event.clientY-map.clientHeight/2);
  }, { passive:false });
  map.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    moved = false;
    drag = { id:e.pointerId, x, y, startX:e.clientX, startY:e.clientY };
  });
  map.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
    if (!moved) {
      if (Math.hypot(dx,dy) < 6) return;
      moved = true;
      map.setPointerCapture(e.pointerId);
      map.classList.add('moving');
      highlight('');
    }
    x = drag.x + dx; y = drag.y + dy;
    paint();
  });
  const release = e => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    map.classList.remove('moving');
  };
  ['pointerup','pointercancel'].forEach(type => window.addEventListener(type, release));
  map.addEventListener('click', e => {
    if (moved && e.detail) e.preventDefault();
  }, true);
  all('.plate').forEach(a => {
    a.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && !drag) highlight(a.dataset.group);
    });
    a.addEventListener('pointerleave', () => highlight(''));
    a.addEventListener('focus', () => {
      if (!a.matches(':focus-visible')) return;
      const r = a.getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight - 70 || r.left < 0 || r.right > innerWidth) {
        x += (innerWidth - r.left - r.right) / 2;
        y += (innerHeight - r.top - r.bottom) / 2;
        paint();
      }
      highlight(a.dataset.group);
    });
    a.addEventListener('blur', () => highlight(''));
  });
  window.addEventListener('resize', reset);
})();
