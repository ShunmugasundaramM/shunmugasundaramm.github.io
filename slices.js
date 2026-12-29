// <pf-slices>: one photograph cut into seven slices. Each slice opens into a piece of work.
(function () {
  if (!window.customElements || customElements.get('pf-slices')) return;
  var WORK = [
    ['Pocket', 'Stock and mutual fund app', '/pocket-app/', 'pocket'],
    ['Clear Cover', 'Corporate insurance platform', '/clear-cover/', 'clear-cover'],
    ['ATS', 'Stockbroker website', '/ats/', 'ats'],
    ['Pull Logic', 'Brand identity', '/pulllogic-brand/', 'pull-logic'],
    ['Welocity', 'Print magazine', '/welocity/', 'welocity'],
    ['Capital Bridge', 'Brand and website', '/capital-bridge/', 'capital-bridge'],
    ['Hornbill', 'Festival photographs', '#photographs', 'hornbill']
  ];
  var N = WORK.length, SHIFT = [2.2, -1.6, 1.1, 0, -1.2, 1.8, -2.4];
  class Slices extends HTMLElement {
    connectedCallback() {
      if (this.ready) { this.observe(); return; }
      this.ready = true;
      this.on = -1;
      this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.innerHTML = '<div class="sl-photo" role="img" aria-label="A performer at the Kulasai Dasara festival, face painted red and blue, looking straight at the camera">' +
        WORK.map(function (w, i) { return '<div class="sl-cut" style="--i:' + i + ';--s:' + SHIFT[i] + '%"><div></div></div>'; }).join('') + '</div>' +
        '<div class="sl-work" aria-hidden="true">' + WORK.map(function (w, i) { return '<div class="sl-pane" style="--i:' + i + '"><img alt="" data-src="/look/' + w[3] + '.webp"></div>'; }).join('') + '</div>' +
        '<div class="sl-shade"></div>' +
        '<nav class="sl-links" aria-label="Selected work">' + WORK.map(function (w) { return '<a href="' + w[2] + '" aria-label="' + w[0] + ', ' + w[1].toLowerCase() + '"><span>' + w[0] + '</span></a>'; }).join('') + '</nav>' +
        '<div class="sl-words"><div class="sl-intro"><h1>Worth a second look.</h1><p class="sl-role">Shunmugasundaram, senior UI/UX designer in Bengaluru.<br>Trading, insurance and B2B products.</p></div>' +
        '<div class="sl-title" aria-hidden="true"><b></b><p></p></div><a class="sl-open" tabindex="-1" aria-hidden="true">Open project</a></div>';
      var self = this;
      this.panes = [].slice.call(this.querySelectorAll('.sl-pane'));
      this.links = [].slice.call(this.querySelectorAll('.sl-links a'));
      this.label = this.querySelector('.sl-title'); this.openLink = this.querySelector('.sl-open');
      var nav = this.querySelector('.sl-links');
      this.links.forEach(function (a, i) {
        a.addEventListener('focus', function () { if (a.matches(':focus-visible')) self.show(i); });
        a.addEventListener('click', function (e) { if (self.touch && self.tapped !== i) { e.preventDefault(); self.tapped = i; self.show(i); } });
      });
      nav.addEventListener('pointerdown', function (e) { self.touch = e.pointerType === 'touch'; self.used = true; });
      nav.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') { self.tapped = self.at(e.clientX); }
        self.used = true; self.show(self.at(e.clientX));
      });
      nav.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') self.show(-1); });
      this.addEventListener('focusout', function (e) { if (!self.contains(e.relatedTarget) && !self.touch) self.show(-1); });
      this.addEventListener('keydown', function (e) {
        var i = self.links.indexOf(document.activeElement);
        if (i < 0) return;
        if (e.key === 'Escape') self.show(-1);
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); self.links[(i + d + N) % N].focus(); }
      });
      this.observe();
      requestAnimationFrame(function () { requestAnimationFrame(function () { self.classList.add('is-set'); }); });
      setTimeout(function () { self.panes.forEach(function (p) { var m = p.firstChild; m.src = m.dataset.src; }); }, 500);
      // One slice opens by itself, once, to show that the picture can be opened.
      if (!this.reduce) this.demo = setTimeout(function () {
        if (self.used || self.on >= 0 || scrollY > 200) return;
        self.show(0); setTimeout(function () { if (!self.used && self.on === 0 && !self.contains(document.activeElement)) self.show(-1); }, 2200);
      }, 2600);
    }
    disconnectedCallback() { clearTimeout(this.demo); if (this.io) this.io.disconnect(); document.documentElement.classList.remove('on-photo'); }
    observe() {
      this.io = new IntersectionObserver(function (e) { document.documentElement.classList.toggle('on-photo', e[0].isIntersecting); }, { rootMargin: '-68px 0px 0px 0px' });
      this.io.observe(this);
    }
    at(x) { var r = this.getBoundingClientRect(); return Math.max(0, Math.min(N - 1, Math.floor((x - r.left) / r.width * N))); }
    show(i) {
      if (i === this.on) return;
      this.on = i;
      this.panes.forEach(function (p, k) { p.classList.toggle('is-open', k === i); });
      this.links.forEach(function (a, k) { a.classList.toggle('is-on', k === i); });
      this.classList.toggle('is-open', i >= 0);
      if (i < 0) return;
      this.label.firstChild.textContent = WORK[i][0]; this.label.lastChild.textContent = WORK[i][1];
      this.openLink.href = WORK[i][2];
      this.openLink.textContent = i === N - 1 ? 'See the photographs' : 'Open project';
    }
  }
  customElements.define('pf-slices', Slices);
})();
