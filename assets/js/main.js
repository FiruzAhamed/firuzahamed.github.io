/* Shared behaviour for all pages. */
(function () {
  'use strict';

  var nav = document.querySelector('.nav');
  var links = document.getElementById('navLinks');
  var toggle = document.getElementById('navToggle');
  var toTop = document.getElementById('toTop');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function onScroll() {
    if (nav) nav.classList.toggle('is-stuck', window.scrollY > 8);
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Placeholder if an image path is missing, so layout never collapses.
  function placeholder(w, h, label) {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<rect fill="#eef2f4" width="' + w + '" height="' + h + '"/>' +
      '<text fill="#8b959f" font-family="IBM Plex Mono, monospace" font-size="13" text-anchor="middle" x="' + (w / 2) + '" y="' + (h / 2 + 5) + '">' + label + '</text></svg>'
    );
  }

  document.querySelectorAll('.portrait img').forEach(function (img) {
    img.onerror = function () { this.onerror = null; this.src = placeholder(400, 448, 'FN'); };
  });
  document.querySelectorAll('.event-photos img').forEach(function (img) {
    img.onerror = function () { this.onerror = null; this.src = placeholder(420, 260, 'Photo'); };
  });

  // Talks & Events: filter buttons.
  var filters = document.getElementById('eventFilters');
  if (filters) {
    filters.hidden = false;
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      filters.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      document.querySelectorAll('.event').forEach(function (ev) {
        ev.hidden = btn.dataset.filter !== 'all' && ev.dataset.kind !== btn.dataset.filter;
      });
    });
  }

  // Photo viewer. Without JavaScript the links simply open the photo.
  var photoLinks = document.querySelectorAll('.event-photos a');
  if (photoLinks.length && window.HTMLDialogElement) {
    var viewer = document.createElement('dialog');
    viewer.className = 'viewer';
    viewer.setAttribute('aria-label', 'Photo viewer');
    viewer.innerHTML = '<img alt=""><div class="viewer-bar"><p></p>' +
      '<button type="button" data-step="-1">Previous</button><button type="button" data-step="1">Next</button>' +
      '<button type="button" data-close>Close</button></div>';
    document.body.appendChild(viewer);
    var group = [], at = 0;
    var show = function (i) {
      at = (i + group.length) % group.length;
      var alt = group[at].querySelector('img').alt;
      viewer.querySelector('img').src = group[at].href;
      viewer.querySelector('img').alt = alt;
      viewer.querySelector('p').textContent = alt;
      viewer.querySelectorAll('[data-step]').forEach(function (b) { b.hidden = group.length < 2; });
    };
    photoLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        group = Array.prototype.slice.call(a.parentNode.querySelectorAll('a'));
        show(group.indexOf(a));
        viewer.showModal();
      });
    });
    viewer.addEventListener('click', function (e) {
      if (e.target === viewer || e.target.hasAttribute('data-close')) viewer.close();
      else if (e.target.dataset.step) show(at + Number(e.target.dataset.step));
    });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
  }
})();
