/* 데일리템픽 · 무료 유입/클릭 측정 (비용 0원)
 *
 * 1) XKey — 페이지뷰·순방문자·유입경로·외부클릭·상품별 클릭(goal)
 *    대시보드: https://xkey.co.uk/analytics/13CER07MdI9ZewfM
 *    스크립트: <script defer data-site="ilHzPN4E7z" src="https://xkey.co.uk/a.js"></script>
 *    상품 클릭은 data-xkey-goal="022 클릭" 처럼 표시해 goal 로 집계된다.
 *
 * 2) Abacus — 무료 카운터 API (계정 불필요). XKey 대시보드가 안 열릴 때 숫자를
 *    직접 확인하는 백업용. 키 규칙:
 *      views             전체 페이지뷰
 *      views-YYYY-MM-DD  날짜별 페이지뷰
 *      src-<경로>        유입 경로별 (youtube / instagram / threads / direct ...)
 *      click-<상품번호>   상품 클릭 (카드·모달 버튼)
 *      open-<상품번호>    ?p=<상품번호> 로 상품이 열린 횟수
 *      store-click       스마트스토어 배너 클릭
 *    읽기: https://abacus.jasoncameron.dev/get/morepick-shop.github.io/<키>
 */
(function () {
  "use strict";

  var AB = "https://abacus.jasoncameron.dev";
  var NS = "morepick-shop.github.io";
  var goalQueue = [];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function hit(key) {
    try {
      var img = new Image();
      img.referrerPolicy = "no-referrer";
      img.src = AB + "/hit/" + NS + "/" + encodeURIComponent(key) + "?t=" + Date.now();
    } catch (e) { /* 측정 실패는 화면에 영향 없음 */ }
  }

  /* 유입 경로 분류 (utm_source 우선, 없으면 referrer 호스트) */
  function source() {
    var utm = "";
    try { utm = (new URLSearchParams(location.search).get("utm_source") || "").toLowerCase(); } catch (e) {}
    utm = utm.replace(/[^a-z0-9-]/g, "").slice(0, 16);
    if (utm) return "utm-" + utm;

    var host = "";
    try { host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch (e) { host = ""; }
    if (!host) return "direct";
    if (/morepick-shop\.github\.io$/.test(host)) return "internal";
    if (/(^|\.)youtube\.com$/.test(host) || /(^|\.)youtu\.be$/.test(host)) return "youtube";
    if (/(^|\.)instagram\.com$/.test(host)) return "instagram";
    if (/(^|\.)threads\.(net|com)$/.test(host)) return "threads";
    if (/(^|\.)tiktok\.com$/.test(host)) return "tiktok";
    if (/(^|\.)facebook\.com$/.test(host) || /(^|\.)fb\.(com|me)$/.test(host)) return "facebook";
    if (/(^|\.)naver\.com$/.test(host)) return "naver";
    if (/(^|\.)daum\.net$/.test(host) || /(^|\.)kakao\.com$/.test(host)) return "daum";
    if (/(^|\.)google\.[a-z.]+$/.test(host)) return "google";
    return "other-" + host.replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, 20);
  }

  /* XKey goal — a.js 의 클릭 핸들러를 그대로 이용한다(비공개 API 직접 호출 없음) */
  function fireGoal(name) {
    var el = document.getElementById("mpGoalBridge");
    if (!el) {
      if (!document.body) return;
      el = document.createElement("span");
      el.id = "mpGoalBridge";
      el.hidden = true;
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
    }
    el.setAttribute("data-xkey-goal", name);
    try {
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
    } catch (e) {}
  }
  function goal(name) {
    if (document.readyState === "complete") { fireGoal(name); return; }
    goalQueue.push(name);          /* a.js(defer)가 준비되기 전이면 load 뒤에 보낸다 */
  }
  window.addEventListener("load", function () {
    var q = goalQueue.splice(0);
    for (var i = 0; i < q.length; i++) fireGoal(q[i]);
  });

  /* 픽템노트 전용 모음집(/picktem/)은 키를 ptn- 으로 분리해 본 모음집 수치와 섞이지 않게 한다 */
  var PFX = /\/picktem(\/|$)/.test(location.pathname) ? "ptn-" : "";

  /* ── 페이지뷰 ── */
  hit(PFX + "views");
  hit(PFX + "views-" + ymd(new Date()));
  hit(PFX + "src-" + source());

  /* ── 상품 클릭 (카드·모달 구매 버튼: data-mp="022") ── */
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest("[data-mp], #storeBanner") : null;
    if (!t) return;
    if (t.id === "storeBanner") { hit("store-click"); return; }
    var id = t.getAttribute("data-mp");
    if (id) hit("click-" + id);
  }, true);

  /* ── ?p=022 로 상품 시트가 열린 경우 (한 번만) ── */
  var opened = {};
  window.morepickTrack = {
    goal: goal,
    opened: function (id) {
      id = String(id || "");
      if (!/^[0-9]{3}$/.test(id) || opened[PFX + id]) return;
      opened[PFX + id] = 1;
      hit(PFX + "open-" + id);
      goal(PFX + id + " 열림");
    }
  };
})();
