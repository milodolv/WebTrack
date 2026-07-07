(function () {
  "use strict";

  var COOKIE = "_webtrack_sid";
  var TTL = 30 * 60 * 1000;
  var siteId = "";
  var endpoint = "";
  var sessionToken = "";

  function getScriptParams() {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src || "";
      if (src.indexOf("track.js") !== -1) {
        try {
          var url = new URL(src);
          siteId = url.searchParams.get("site") || "";
          endpoint = url.origin + "/api/collect?site=" + encodeURIComponent(siteId);
        } catch (e) {}
        return;
      }
    }
  }

  function readCookie(name) {
    var match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return match ? decodeURIComponent(match[1]) : "";
  }

  function writeCookie(name, value) {
    var expires = new Date(Date.now() + TTL).toUTCString();
    document.cookie = name + "=" + encodeURIComponent(value) + "; path=/; expires=" + expires + "; SameSite=Lax";
  }

  function genToken() {
    return "t_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function getSessionToken() {
    var stored = readCookie(COOKIE);
    if (stored) return stored;
    var token = genToken();
    writeCookie(COOKIE, token);
    return token;
  }

  function getUtm() {
    var params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get("utm_source") || undefined,
      utm_medium: params.get("utm_medium") || undefined,
      utm_campaign: params.get("utm_campaign") || undefined,
    };
  }

  function send(payload) {
    if (!siteId || !endpoint) return;
    var body = Object.assign(
      {
        session_token: sessionToken,
        referrer: document.referrer || undefined,
        page_path: window.location.pathname + window.location.search,
        screen_width: window.screen ? window.screen.width : undefined,
        screen_height: window.screen ? window.screen.height : undefined,
      },
      getUtm(),
      payload
    );

    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([JSON.stringify(body)], { type: "application/json" });
        navigator.sendBeacon(endpoint, blob);
      } else {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          keepalive: true,
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function pageview() {
    send({ type: "pageview" });
    writeCookie(COOKIE, sessionToken);
  }

  function track(eventName, metadata) {
    send({
      type: "custom",
      event_name: eventName,
      metadata: metadata || {},
    });
  }

  function identify(revenueAmount) {
    send({
      type: "purchase",
      event_name: "purchase",
      revenue_amount: revenueAmount,
    });
  }

  function onRouteChange() {
    pageview();
  }

  function init() {
    getScriptParams();
    sessionToken = getSessionToken();
    pageview();

    var pushState = history.pushState;
    history.pushState = function () {
      pushState.apply(history, arguments);
      onRouteChange();
    };
    window.addEventListener("popstate", onRouteChange);
  }

  window.webtrack = { track: track, identify: identify };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
