/* 픽템노트 · 무료 유입/클릭 측정 (비용 0원)
 *
 * Abacus — 무료 카운터 API (계정 불필요). 데일리템픽과 같은 호스트
 * (morepick-shop.github.io)를 쓰므로 키 앞에 `ptn-` 을 붙여 집계를 분리한다.
 *   ptn-views             전체 페이지뷰
 *   ptn-views-YYYY-MM-DD  날짜별 페이지뷰
 *   ptn-src-<경로>        유입 경로별 (youtube / instagram / threads / direct ...)
 *   ptn-click-<상품번호>   상품 클릭 (카드·모달 버튼)
 *   ptn-open-<상품번호>    ?p=<상품번호> 로 상품이 열린 횟수
 *   읽기: https://abacus.jasoncameron.dev/get/morepick-shop.github.io/ptn-views
 */
(function () {
  "use strict";

  var AB = "https://abacus.jasoncameron.dev";
  var NS = "morepick-shop.github.io";
  var P = "ptn-";

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function hit(key) {
    try {
      var img = new Image();
      img.referrerPolicy = "no-referrer";
      img.src = AB + "/hit/" + NS + "/" + encodeURIComponent(P + key) + "?t=" + Date.now();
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
    if (/(^|\.)litt\.ly$/.test(host)) return "littly";
    if (/(^|\.)naver\.com$/.test(host)) return "naver";
    if (/(^|\.)daum\.net$/.test(host) || /(^|\.)kakao\.com$/.test(host)) return "daum";
    if (/(^|\.)google\.[a-z.]+$/.test(host)) return "google";
    return "other-" + host.replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, 20);
  }

  /* ── 페이지뷰 ── */
  hit("views");
  hit("views-" + ymd(new Date()));
  hit("src-" + source());

  /* ── 상품 클릭 (카드·모달 구매 버튼: data-mp="001") ── */
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest("[data-mp]") : null;
    if (!t) return;
    var id = t.getAttribute("data-mp");
    if (id) hit("click-" + id);
  }, true);

  /* ── ?p=001 로 상품 시트가 열린 경우 (한 번만) ── */
  var opened = {};
  window.morepickTrack = {
    goal: function () {},
    opened: function (id) {
      id = String(id || "");
      if (!/^[0-9]{3}$/.test(id) || opened[id]) return;
      opened[id] = 1;
      hit("open-" + id);
    }
  };
})();
