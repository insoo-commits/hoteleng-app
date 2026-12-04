/* app-config (HotelEng v2.0): the values the shared PhasaKAO parts in src/kao/ read (stick, menu) */
window.APPCFG = {
  app: "HotelEng",
  store: "he-",
  menu: { follow: true },       /* core menu: the row scrolls to show the pressed button */
  stick: { title: function(){ var B = document.getElementById("bselBtn"), q = function(c){ return (B.querySelector(c) || {}).textContent || ""; };
            return B.querySelector(".ddk") ? (q(".ddn") + " " + q(".ddk")).trim() : B.textContent.trim(); },
           watch: ["bselBtn"] }
};
