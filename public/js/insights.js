/* Vercel Web Analytics + Speed Insights loader with a privacy gate (Dec 11, 2026).
   Do Not Track ('1' or 'yes' on navigator.doNotTrack, window.doNotTrack or navigator.msDoNotTrack) or Global Privacy
   Control (navigator.globalPrivacyControl === true): the collector scripts are never loaded, so nothing is sent.
   Otherwise both collectors load same-origin (/_vercel/insights/script.js, /_vercel/speed-insights/script.js), and
   Vercel's documented beforeSend hook re-checks before every event (returning null drops it). Both free, cookieless. */
(function (w, n, d) {
  function off() {
    var v = [n.doNotTrack, w.doNotTrack, n.msDoNotTrack];
    for (var i = 0; i < v.length; i++) if (v[i] === '1' || v[i] === 'yes') return true;
    return n.globalPrivacyControl === true;
  }
  function gate(e) { return off() ? null : e; }
  w.va = w.va || function () { (w.vaq = w.vaq || []).push(arguments); };
  w.si = w.si || function () { (w.siq = w.siq || []).push(arguments); };
  w.va('beforeSend', gate);
  w.si('beforeSend', gate);
  if (off()) return;
  ['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js'].forEach(function (src) {
    var s = d.createElement('script'); s.src = src; s.defer = true; d.head.appendChild(s);
  });
})(window, navigator, document);
