(function () {
  var targetOrigin = 'https://www.qrispon.nl';
  var path = window.location.pathname || '/';
  if (path.charAt(0) !== '/') path = '/' + path;
  var target =
    targetOrigin +
    path +
    (window.location.search || '') +
    (window.location.hash || '');

  var redirected = false;
  function doRedirect() {
    if (redirected) return;
    redirected = true;
    window.location.replace(target);
  }

  var host = (window.location.hostname || '').toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    typeof fetch !== 'function'
  ) {
    doRedirect();
    return;
  }

  function createSessionToken() {
    try {
      var existing = window.sessionStorage.getItem('qrispon_tab_sid');
      if (existing && existing.length >= 8) return existing;
      var created =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '')
          : Math.random().toString(36).slice(2) + Date.now().toString(36);
      window.sessionStorage.setItem('qrispon_tab_sid', created);
      return created;
    } catch (_e) {
      return Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
  }

  function detectDevice() {
    var width = window.innerWidth || 1024;
    if (width < 768) return 'Mobiel';
    if (width < 1024) return 'Tablet';
    return 'Desktop';
  }

  var referrer = 'Direct';
  try {
    if (document.referrer) {
      var refUrl = new URL(document.referrer);
      if (refUrl.hostname && refUrl.hostname !== window.location.hostname) {
        referrer = refUrl.hostname.slice(0, 200);
      }
    }
  } catch (_e) {
    referrer = 'Direct';
  }

  var utmSource = '';
  var utmCampaign = '';
  try {
    var params = new URLSearchParams(window.location.search || '');
    utmSource = (params.get('utm_source') || '').slice(0, 80);
    utmCampaign = (params.get('utm_campaign') || '').slice(0, 100);
  } catch (_e) {
    utmSource = '';
    utmCampaign = '';
  }

  var SUPABASE_RPC_URL =
    'https://ahrqyhtzygdgpbhatude.supabase.co/rest/v1/rpc/record_qrispon_visit';
  var SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_xnd4ysjB1orOUVDtOb6_7A_RSxP-GKR';

  var payload = {
    p_site_key: 'qrk_qrispon_com_02',
    p_session_token: createSessionToken(),
    p_path: path.slice(0, 300),
    p_title: (document.title || '').slice(0, 160),
    p_referrer: referrer,
    p_utm_source: utmSource,
    p_utm_campaign: utmCampaign,
    p_device: detectDevice(),
    p_region: 'Nederland',
    p_event_name: 'pageview',
    p_duration_sec: 0,
  };

  setTimeout(doRedirect, 350);

  try {
    fetch(SUPABASE_RPC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: 'Bearer ' + SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: 'omit',
    }).then(doRedirect, doRedirect);
  } catch (_e) {
    doRedirect();
  }
})();
