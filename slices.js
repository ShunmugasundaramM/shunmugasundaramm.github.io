// <pf-slices>: seven projects side by side, one slice each. Point at, tap or tab to a slice to widen it.
(function () {
  if (!window.customElements || customElements.get('pf-slices')) return;
  var WORK = [
    ['Pocket', 'Stock and mutual fund app', '/pocket-app/', 'pocket', '#C8FF00', 72],
    ['Pull Logic', 'Supply chain website', '/pull-logic-website/', 'pull-logic', '#0B1020', 58],
    ['ATS', 'Stockbroker website', '/ats/', 'ats', '#B3261E', 80],
    ['Clear Cover', 'Corporate insurance platform', '/clear-cover/', 'clear-cover', '#0F8A4B', 64],
    ['Welocity', 'Print magazine', '/welocity/', 'welocity', '#3B2A8C', 52],
    ['Capital Bridge', 'Brand and website', '/capital-bridge/', 'capital-bridge', '#12A3BF', 74],
    ['LeadSquared', 'Landing page concept', '/leadsquared/', 'leadsquared', '#0A5CFF', 62]
  ];
  var N = WORK.length;
  class Slices extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true;
      this.innerHTML = '<div class="sl-top"><h1>Worth a second look.</h1><p>Shunmugasundaram<br>Senior UI/UX designer, Bengaluru<br>Trading, insurance and B2B products</p></div>' +
        '<nav class="sl-row" aria-label="Selected work">' + WORK.map(function (w, i) {
          return '<a href="' + w[2] + '" style="--i:' + i + '" aria-label="' + w[0] + ', ' + w[1].toLowerCase() + '"><div class="sl-art" style="--c:' + w[4] + ';--p:' + w[5] + '%"><img src="/look/s-' + w[3] + '.webp" width="1300" height="1430" alt=""></div><div class="sl-cap"><b>' + w[0] + '</b><span>' + w[1] + '</span></div></a>';
        }).join('') + '</nav><div class="sl-now"><div><b></b><span></span></div><a>Open project</a></div>';
      var self = this;
      this.links = [].slice.call(this.querySelectorAll('.sl-row a'));
      this.links.forEach(function (a, i) {
        a.addEventListener('pointerdown', function (e) { self.touch = e.pointerType === 'touch'; });
        a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') self.show(i); });
        a.addEventListener('focus', function () { if (a.matches(':focus-visible')) self.show(i); });
        a.addEventListener('click', function (e) { if (self.touch && self.on !== i) { e.preventDefault(); self.show(i); } });
        a.addEventListener('keydown', function (e) {
          self.touch = false;
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (d) { e.preventDefault(); self.links[(i + d + N) % N].focus(); }
        });
      });
      this.show(0);
      requestAnimationFrame(function () { requestAnimationFrame(function () { self.classList.add('is-set'); }); });
    }
    show(i) {
      if (i === this.on) return;
      this.on = i;
      this.links.forEach(function (a, k) { a.classList.toggle('is-open', k === i); });
      var now = this.querySelector('.sl-now');
      now.querySelector('b').textContent = WORK[i][0];
      now.querySelector('span').textContent = WORK[i][1];
      now.querySelector('a').href = WORK[i][2];
      now.querySelector('a').setAttribute('aria-label', 'Open project: ' + WORK[i][0]);
    }
  }
  customElements.define('pf-slices', Slices);

  // <pf-me>: the portrait standing in front of the same seven project colours.
  var REST = [52, 86, 74, 68, 82, 94, 60], HOVER = [78, 70, 90, 80, 70, 76, 88];
  customElements.define('pf-me', class extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true;
      var self = this, bars = document.createElement('div');
      bars.className = 'me-bars';
      bars.setAttribute('aria-hidden', 'true');
      bars.innerHTML = WORK.map(function (w, i) { return '<i style="--i:' + i + ';--c:' + w[4] + ';--h:' + REST[i] + '%;--k:' + HOVER[i] + '%"></i>'; }).join('');
      this.insertBefore(bars, this.firstChild);
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { self.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.25 }).observe(this);
    }
  });
})();
