(function () {
  "use strict";

  var SITE_KEY = "";
  var ENDPOINT = "";

  function getScriptConfig() {
    var script = document.currentScript;
    if (script) {
      SITE_KEY = script.getAttribute("data-site") || "";
      try {
        ENDPOINT = new URL(script.src).origin + "/api/collect";
      } catch (e) {
        ENDPOINT = "/api/collect";
      }
      return;
    }
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src || "";
      if (src.indexOf("track.js") !== -1) {
        SITE_KEY = scripts[i].getAttribute("data-site") || "";
        try {
          ENDPOINT = new URL(src).origin + "/api/collect";
        } catch (e2) {
          ENDPOINT = "/api/collect";
        }
        return;
      }
    }
  }

  function getVisitorId() {
    var id = localStorage.getItem("wt_vid");
    if (!id) {
      id = "v_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("wt_vid", id);
    }
    return id;
  }

  function getUtm() {
    var params = new URLSearchParams(window.location.search);
    return {
      utmSource: params.get("utm_source") || undefined,
      utmMedium: params.get("utm_medium") || undefined,
      utmCampaign: params.get("utm_campaign") || undefined,
    };
  }

  function send(payload) {
    if (!SITE_KEY || !ENDPOINT) return;
    var body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "application/json" });
        navigator.sendBeacon(ENDPOINT, blob);
      } else {
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: body,
          keepalive: true,
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function track(type, extra) {
    send(
      Object.assign(
        {
          siteKey: SITE_KEY,
          visitorId: getVisitorId(),
          type: type,
          path: location.pathname + location.search,
          referrer: document.referrer || undefined,
          screenW: window.screen ? window.screen.width : undefined,
          screenH: window.screen ? window.screen.height : undefined,
        },
        getUtm(),
        extra || {}
      )
    );
  }

  function collectWebVitals() {
    var vitals = { path: location.pathname + location.search };
    var sent = false;

    function flush() {
      if (sent) return;
      sent = true;
      track("event", { eventName: "web_vital", metadata: vitals });
    }

    try {
      if ("PerformanceObserver" in window) {
        try {
          new PerformanceObserver(function (list) {
            var entries = list.getEntries();
            var last = entries[entries.length - 1];
            if (last) vitals.lcp = Math.round(last.startTime);
          }).observe({ type: "largest-contentful-paint", buffered: true });
        } catch (e) {}

        try {
          var cls = 0;
          new PerformanceObserver(function (list) {
            list.getEntries().forEach(function (e) {
              if (!e.hadRecentInput) cls += e.value;
            });
            vitals.cls = Math.round(cls * 1000) / 1000;
          }).observe({ type: "layout-shift", buffered: true });
        } catch (e) {}

        try {
          new PerformanceObserver(function (list) {
            list.getEntries().forEach(function (e) {
              vitals.inp = Math.round(e.duration);
            });
          }).observe({ type: "event", buffered: true, durationThreshold: 16 });
        } catch (e) {}
      }

      var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      if (nav) {
        vitals.ttfb = Math.round(nav.responseStart - nav.requestStart);
        vitals.fcp = Math.round(nav.domContentLoadedEventEnd - nav.startTime);
      }

      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") flush();
      });
      setTimeout(flush, 10000);
    } catch (e) {}
  }

  function pageview() {
    track("pageview");
  }

  function onRouteChange() {
    pageview();
  }

  function init() {
    getScriptConfig();
    pageview();
    collectWebVitals();

    var pushState = history.pushState;
    history.pushState = function () {
      pushState.apply(history, arguments);
      onRouteChange();
    };
    window.addEventListener("popstate", onRouteChange);
  }

  window.webtrack = {
    getVisitorId: getVisitorId,
    event: function (name, metadata) {
      track("event", { eventName: name, metadata: metadata });
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
