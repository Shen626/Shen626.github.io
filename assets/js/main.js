/* Mutian Shen — personal site. No dependencies. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* Header: a hairline appears once the page has scrolled. */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 4); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Clips play only while on screen, and never with reduced motion. */
  var clipObserver = null;
  if ("IntersectionObserver" in window && !reduceMotion) {
    clipObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) { e.target.pause(); return; }
        var p = e.target.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      });
    }, { threshold: 0.35 });
  }
  function watchClips(root) {
    if (clipObserver) $$("video[data-autoplay]", root).forEach(function (v) { clipObserver.observe(v); });
  }
  watchClips(document);

  /* Lightbox for figures and clips (delegated, so it also covers entries added later). */
  var lb = $("#lightbox");
  var lbStage = $("#lb-stage");
  var lbCap = $("#lb-cap");
  if (lb && typeof lb.showModal === "function") {
    document.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a.media") : null;
      if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      lbStage.textContent = "";
      var el;
      if (a.getAttribute("data-kind") === "video") {
        el = document.createElement("video");
        el.src = a.getAttribute("href");
        el.controls = true; el.loop = true; el.muted = true; el.playsInline = true; el.autoplay = true;
      } else {
        el = document.createElement("img");
        el.src = a.getAttribute("href");
        var inner = $("img", a);
        el.alt = inner ? inner.alt : "";
      }
      lbStage.appendChild(el);
      lbCap.textContent = a.getAttribute("data-cap") || "";
      lb.showModal();
    });
    $("#lb-close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (ev) {
      if (ev.target === lb || ev.target === lbStage) lb.close();
    });
    lb.addEventListener("close", function () { lbStage.textContent = ""; });
  }

  /* Email: assembled here so the address is not in the markup as a ready-made mailto:. */
  var mail = ["albertshen2026", "u.northwestern.edu"].join("@");
  $$(".js-mail").forEach(function (a) { a.setAttribute("href", "mailto:" + mail); });
})();
