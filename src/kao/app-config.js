/* app-config (HotelEng v2.0): the values the shared PhasaKAO parts in src/kao/ read (stick, menu) */
window.APPCFG = {
  app: "HotelEng",
  store: "he-",
  menu: { follow: true },       /* core menu: the row scrolls to show the pressed button */
  phone: { labels: {set: "학습 설정", lesson: "묶음", all: "연속", sq: "찾기", close: "닫기", sqp: "배운 표현과 문장을 찾아요."} },   /* core phone v1.1: phone lesson dock / 찾기 (RYU 2026-12-08) */
  pband: { name: "HotelEng", sub: "Hotel Service English", right: '<span class="ppill"><i></i>Global Hotelier</span>',   /* core pband: phone main top = intro band (RYU 2026-12-07) */
           home: function(){ if (window.HE && HE.intro) HE.intro(); } },
  stick: { title: function(){ var B = document.getElementById("bselBtn"), q = function(c){ return (B.querySelector(c) || {}).textContent || ""; };
            return B.querySelector(".ddk") ? (q(".ddn") + " " + q(".ddk")).trim() : B.textContent.trim(); },
           watch: ["bselBtn"] }
};
