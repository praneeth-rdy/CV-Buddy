/*
 * Google Analytics 4 for property cvbuddy.praneeth-rdy.com. Counts page views only; CV content
 * is never sent. Loads on the live site only, so local copies and development aren't counted.
 */
(() => {
  const GA_ID = 'G-XG9Y8K39F9';
  if (location.hostname !== 'cvbuddy.praneeth-rdy.com') return;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
})();
