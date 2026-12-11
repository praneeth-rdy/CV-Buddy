/*
 * One-time draft migration for the move to cvbuddy.praneeth-rdy.com.
 *
 * CV Buddy used to live at praneeth-rdy.com/CV-Buddy/. Browsers keep localStorage per origin, so
 * drafts saved there are invisible here. On the first visit to the new address this script loads
 * praneeth-rdy.com/cv-buddy-bridge.html in a hidden frame; that page reads the old drafts and
 * posts them to this origin only. Drafts are copied into empty slots only, so nothing saved
 * here is ever overwritten. Both hosts are the same site, so browsers don't partition the
 * frame's storage.
 *
 * The editor waits for window.CVBuddyMigration before it reads a draft, so it never starts with
 * the sample and saves over a draft that is still on its way. If the old site is unreachable,
 * the editor starts after 4 seconds and the copy is retried on the next visit.
 */
window.CVBuddyMigration = (() => {
  const NEW_HOST = 'cvbuddy.praneeth-rdy.com';
  const OLD_ORIGIN = 'https://praneeth-rdy.com';
  const DONE = 'cvbuddy:migrated';
  const NOTICE = 'cvbuddy:movedNotice';
  const KEYS = ['iitkgpCvData', 'iitmCvData', 'iitbCvData'].flatMap(key => [key, `${key}:beforeReset`]);

  try {
    if (location.hostname !== NEW_HOST) return Promise.resolve();
    if (localStorage.getItem(DONE)) {
      if (localStorage.getItem(NOTICE) === 'pending') showNotice();
      return Promise.resolve();
    }
  } catch (error) {
    return Promise.resolve();
  }

  return new Promise(resolve => {
    const frame = document.createElement('iframe');
    const finish = () => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.remove();
      resolve();
    };
    const timer = setTimeout(finish, 4000);

    function onMessage(event) {
      if (event.origin !== OLD_ORIGIN || event.source !== frame.contentWindow) return;
      if (!event.data || event.data.type !== 'cvbuddy-drafts') return;
      const drafts = event.data.drafts || {};
      let moved = 0;
      try {
        for (const key of KEYS) {
          if (typeof drafts[key] === 'string' && localStorage.getItem(key) === null) {
            localStorage.setItem(key, drafts[key]);
            if (!key.endsWith(':beforeReset')) moved += 1;
          }
        }
        localStorage.setItem(DONE, new Date().toISOString());
        if (moved) localStorage.setItem(NOTICE, 'pending');
      } catch (error) { /* storage full or blocked: retry next visit */ }
      if (moved) showNotice();
      finish();
    }

    window.addEventListener('message', onMessage);
    frame.hidden = true;
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.src = `${OLD_ORIGIN}/cv-buddy-bridge.html`;
    (document.body || document.documentElement).appendChild(frame);
  });

  function showNotice() {
    const render = () => {
      if (document.getElementById('cvbuddy-moved')) return;
      const box = document.createElement('div');
      box.id = 'cvbuddy-moved';
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:1000;'
        + 'max-width:min(560px,calc(100vw - 32px));display:flex;gap:16px;align-items:flex-start;'
        + 'padding:14px 16px 14px 18px;border-radius:12px;background:#214f40;color:#fbfaf7;'
        + 'font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.18)';
      const text = document.createElement('p');
      text.style.margin = '0';
      text.innerHTML = '<strong>CV Buddy has a new home at cvbuddy.praneeth-rdy.com.</strong> '
        + 'Your saved drafts came with you. Thank you for building your CV with us.';
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Got it';
      close.style.cssText = 'flex:none;border:1px solid rgba(251,250,247,.5);background:transparent;color:inherit;'
        + 'border-radius:999px;padding:4px 12px;font:inherit;font-size:14px;cursor:pointer';
      close.addEventListener('click', () => {
        try { localStorage.removeItem(NOTICE); } catch (error) {}
        box.remove();
      });
      box.append(text, close);
      document.body.appendChild(box);
    };
    if (document.body) render(); else document.addEventListener('DOMContentLoaded', render, { once: true });
  }
})();
