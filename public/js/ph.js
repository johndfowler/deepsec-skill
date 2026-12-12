/* PostHog product analytics for deepsec-skill.dev (US cloud, free plan). Official snippet loader pointed at a
   self-hosted, pinned posthog-js 1.458.0 "no-external" build in /js/vendor/ (byte-identical to npm
   posthog-js@1.458.0 dist/array.no-external.js, Apache-2.0); it never loads scripts from PostHog's CDN.
   Privacy: cookieless (persistence 'memory': no cookies, no localStorage), no person profiles, Do Not Track
   respected, session replay off, inputs masked, no page text captured (mask_all_text). Runs only on the
   production host, so previews and local builds send nothing.
   Error tracking: uncaught errors and unhandled promise rejections are sent as $exception events by the exception
   capture built into this same file (no extra script is loaded); console errors are not captured. */
(function () {
  if (location.hostname !== 'www.deepsec-skill.dev' && location.hostname !== 'deepsec-skill.dev') return;
  /* Do Not Track or Global Privacy Control: never load PostHog, so not even its config request goes out (Dec 11, 2026). */
  var dn = navigator, dw = window;
  if ([dn.doNotTrack, dw.doNotTrack, dn.msDoNotTrack].some(function (v) { return v === '1' || v === 'yes'; }) || dn.globalPrivacyControl === true) return;
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src="/js/vendor/posthog-js-1.458.0.no-external.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  posthog.init('phc_yPnHPhCGGEXYEpjmJFhTCPhXwLPe7zkAyKXVZAJQtBJZ', {
    api_host: 'https://us.i.posthog.com',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-08-30',
    persistence: 'memory',
    person_profiles: 'identified_only',
    respect_dnt: true,
    autocapture: true,
    capture_pageview: true,
    capture_pageleave: true,
    enable_heatmaps: true,
    disable_session_recording: true,
    session_recording: { maskAllInputs: true },
    mask_all_text: true,
    disable_external_dependency_loading: true,
    disable_surveys: true,
    advanced_disable_feature_flags: true,
    capture_exceptions: { capture_unhandled_errors: true, capture_unhandled_rejections: true, capture_console_errors: false }
  });
})();
