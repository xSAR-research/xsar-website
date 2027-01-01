(function () {
  "use strict";
  var dialog = document.getElementById("honeypot-lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  var image = dialog.querySelector(".honeypot-lightbox-image");
  var close = dialog.querySelector(".honeypot-lightbox-close");
  var trigger = null;

  var links = document.querySelectorAll("a.honeypot-map-link");
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = this;
      var thumb = this.querySelector("img");
      image.alt = thumb ? thumb.alt : "";
      image.src = this.getAttribute("href");
      dialog.showModal();
      close.focus();
    });
  }

  close.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", function () {
    image.removeAttribute("src");
    if (trigger) trigger.focus();
    trigger = null;
  });
})();
