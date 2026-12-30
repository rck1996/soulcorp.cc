/* Living Dot: a small orange point becomes a full-screen face between worlds. */
(() => {
  const products = {
    '/': ['soulcorp', 'Home'],
    '/ito/': ['ito', 'Organize'],
    '/city/': ['city', 'Play'],
    '/soul/': ['soul', 'Assist'],
    '/blank/': ['blank', 'Browse'],
    '/city/one-soul/': ['ØNE SØUL', 'Adventure']
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'soulcorp-living-arrival-v1';
  const pathOf = path => path.endsWith('/') ? path : path + '/';
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let travelling = false, screen = null, animationTimer, sourceDot = null, trip = 0;
  function makeFace(path) {
    const [name, verb] = products[path];
    const overlay = document.createElement('div');
    overlay.className = 'soul-transition';
    overlay.dataset.world = path.split('/').filter(Boolean).at(-1);
    overlay.setAttribute('aria-hidden', 'true');
    const field = document.createElement('div');
    field.className = 'soul-transition-field';
    field.innerHTML = '<div class="soul-transition-face"><i></i><i></i></div><div class="soul-transition-caption"><span class="soul-transition-verb"></span><strong></strong><small>by soulcorp.</small></div>';
    field.querySelector('.soul-transition-verb').textContent = verb;
    field.querySelector('strong').textContent = name + (path.includes('one-soul') ? '' : '.');
    overlay.append(field);
    document.body.append(overlay);
    screen = overlay;
    return overlay;
  }
  function clear() {
    clearTimeout(animationTimer);
    screen?.remove();
    sourceDot?.classList.remove('dot-in-transit');
    sourceDot = null;
    screen = null;
    trip++;
    travelling = false;
    document.documentElement.classList.remove('soul-going');
  }
  // Find the actual dot in the selected product wordmark, even when the
  // user activates the stretched card link or its separate CTA.
  function findOrigin(link) {
    return link.querySelector('.project-dot, .brand .accent') ||
      link.closest('.card, .subproject')?.querySelector('.project-dot');
  }
  async function measureOrigin(link) {
    const dot = findOrigin(link);
    if (dot) {
      let rect = dot.getBoundingClientRect();
      const headerBottom = document.querySelector('.top')?.getBoundingClientRect().bottom || 0;
      if (rect.top < headerBottom + 8 || rect.bottom > innerHeight - 8 ||
          rect.left < 0 || rect.right > innerWidth) {
        // If a mobile card is taller than the screen, first bring its name
        // back into view so the visitor can see exactly where the dot lives.
        dot.scrollIntoView({block:'center', inline:'nearest', behavior:'smooth'});
        await wait(420);
        dot.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
        await wait(100);
      }
      rect = dot.getBoundingClientRect();
      return {dot,x:rect.left+rect.width/2, y:rect.top+rect.height/2, radius:rect.width/2};
    }
    const rect = link.getBoundingClientRect();
    return {dot:null,x:rect.left+rect.width/2, y:rect.top+rect.height/2, radius:8};
  }
  function setGeometry(overlay,x,y,radius) {
    overlay.style.setProperty('--soul-x', x + 'px');
    overlay.style.setProperty('--soul-y', y + 'px');
    overlay.style.setProperty('--soul-r', radius + 'px');
    overlay.style.setProperty('--soul-pulse', Math.max(radius*3, 14) + 'px');
    overlay.style.setProperty('--soul-grow', Math.max(radius*10, 54) + 'px');
    overlay.style.setProperty('--soul-end', (Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+12) + 'px');
  }
  // Keep ordinary anchor semantics (new tabs, modifiers, external links, reduced motion).
  document.addEventListener('click', async event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.altKey || event.shiftKey || link.hasAttribute('download') ||
        (link.target && link.target !== '_self') || motion.matches) return;
    const url = new URL(link.href, location.href), path = pathOf(url.pathname);
    if (url.origin !== location.origin || !products[path] || path === pathOf(location.pathname)) return;
    event.preventDefault();
    if (travelling) return;
    if (screen) clear();
    travelling = true;
    const currentTrip = ++trip;
    const {dot,x,y,radius} = await measureOrigin(link);
    if (!travelling || currentTrip !== trip) return;
    const overlay = makeFace(path);
    sourceDot = dot;
    setGeometry(overlay,x,y,radius);
    // Replace the precise on-page punctuation with its identical orange circle,
    // then dwell on it long enough to make the identity transformation visible.
    sourceDot?.classList.add('dot-in-transit');
    overlay.addEventListener('wheel', e => e.preventDefault(), {passive:false});
    await wait(130);
    if (!travelling || screen !== overlay) return;
    overlay.classList.add('opening');
    await wait(2050);
    if (!travelling || screen !== overlay) return;
    try { sessionStorage.setItem(key, JSON.stringify({path, time: Date.now()})); } catch {}
    location.assign(url.href);
    // A browser cancelling navigation should not leave a blocking overlay.
    animationTimer = setTimeout(clear, 3500);
  });
  // Match the destination only; direct links and reloads do not play an intro.
  try {
    const arrival = JSON.parse(sessionStorage.getItem(key) || 'null');
    sessionStorage.removeItem(key);
    if (!motion.matches && arrival && arrival.path === pathOf(location.pathname) &&
        Date.now() - arrival.time < 15000 && products[arrival.path]) {
      const overlay = makeFace(arrival.path);
      overlay.classList.add('arriving');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (screen !== overlay) return;
        const dot = document.querySelector('.detail-copy h1 .project-dot') ||
          document.querySelector('.top .brand .accent');
        if (dot) {
          // Destination wordmark is visible before the orange screen contracts.
          window.scrollTo({top:0,behavior:'instant'});
          let r = dot.getBoundingClientRect();
          const top = document.querySelector('.top')?.getBoundingClientRect().bottom || 0;
          if (r.top < top+4 || r.bottom > innerHeight-4) {
            dot.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
            r = dot.getBoundingClientRect();
          }
          sourceDot = dot;
          setGeometry(overlay,r.left+r.width/2,r.top+r.height/2,r.width/2);
          dot.classList.add('dot-in-transit');
        } else {
          setGeometry(overlay,innerWidth/2,innerHeight*.45,0);
        }
        overlay.classList.add('reveal');
        // Keep the final circle for a frame; restore the real wordmark
        // when the animated circle is an exact match.
        animationTimer = setTimeout(() => { if (screen === overlay) clear(); }, 1280);
      }));
    }
  } catch {}
  addEventListener('pageshow', e => { if (e.persisted) clear(); });
  addEventListener('keydown', e => { if(e.key === 'Escape' && travelling) clear(); });
})();
