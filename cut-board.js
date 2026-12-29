// <pf-cut-board>: the ATS account-opening flow as an edit, 23 screens cut to 10.
// Screens and their fates (kept, merged, removed) match the lists in /pocket-kyc/.
(function () {
  if (!window.customElements || customElements.get('pf-cut-board')) return;
  var K = 'keep', M = 'merge', C = 'cut';
  // [name, fate, screen it folds into (merged) or rebuilt screen it gives way to (kept)]
  var V1 = [
    ['Mobile number', M, 3], ['Confirm OTP', M, 3], ['Verify PAN', K, 1], ['Confirm the name on the PAN', M, 3],
    ['Date of birth, gender, residency', K, 3], ['Occupation, income, parents', K, 4], ['Nominee: off', M, 6], ['Nominee: on', M, 6],
    ['Choose your bank', M, 11], ['Find your branch', M, 11], ['Branch matched from IFSC', K, 5], ['Verify bank account', K, 6],
    ['Bank proof: choose a document', C], ['Bank proof: empty upload', C], ['Bank proof: uploaded', C], ['DigiLocker', K, 2],
    ['Record a video', K, 7], ['Address proof: choose a document', C], ['Address proof: uploaded', C], ['Signature: sample', M, 21],
    ['Signature uploaded', K, 8], ['Aadhaar eSign', K, 9], ['Account opened', K, 10]
  ];
  var V2 = ['Verify PAN', 'DigiLocker consent', 'Your details, already filled in', 'Personal details', 'Background', 'Bank account', 'In-person check on camera', 'Confirm or retake', 'Upload documents and eSign', 'Application complete'];
  var FATE = { keep: 'kept', merge: 'merged', cut: 'removed' };
  var cuts = [], merges = [], keeps = [];
  V1.forEach(function (s, i) { (s[1] === C ? cuts : s[1] === M ? merges : keeps).push(i); });
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (v) { return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  var part = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var DURATION = 4400;

  class CutBoard extends HTMLElement {
    connectedCallback() {
      if (this.ready) { this.watch(); return; }
      this.ready = true;
      this.t = 0;
      this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.innerHTML =
        '<div class="cb-head"><p class="cb-count"><span class="cb-num">23</span> <span>screens</span></p>' +
        '<p class="cb-say"></p><button type="button" class="cb-play"></button></div>' +
        '<div class="cb-stage" role="img" aria-label="The ATS account-opening flow. The first version had 23 screens: 5 repeat proofs were removed, 8 were merged into a neighbouring screen, and 10 were kept and rebuilt."></div>' +
        '<div class="cb-line"><div class="cb-clips" aria-hidden="true">' + V1.map(function (s) { return '<i class="is-' + s[1] + '"></i>'; }).join('') + '</div>' +
        '<input class="cb-range" type="range" min="0" max="100" step="1" value="0" aria-label="Move between the first version and the rebuilt flow"></div>' +
        '<div class="cb-ends"><span>First version</span><a href="/pocket-kyc/">Read the account opening case study</a><span>Rebuilt</span></div>';
      var stage = this.stage = this.querySelector('.cb-stage');
      this.num = this.querySelector('.cb-num'); this.say = this.querySelector('.cb-say');
      this.play = this.querySelector('.cb-play'); this.range = this.querySelector('.cb-range');
      this.clips = [].slice.call(this.querySelectorAll('.cb-clips i'));
      this.tiles = V1.map(function (s, i) {
        var el = document.createElement('div'); el.className = 'cb-tile is-' + s[1]; el.dataset.i = i;
        el.innerHTML = '<div class="cb-old" style="background-position:' + (i % 8) / 7 * 100 + '% ' + Math.floor(i / 8) * 50 + '%"></div>' +
          (s[1] === K ? '<div class="cb-new" style="background-position:' + ((s[2] - 1) % 5) * 25 + '% ' + Math.floor((s[2] - 1) / 5) * 100 + '%"></div>' : '<div class="cb-mark"></div>');
        stage.appendChild(el); return el;
      });
      var self = this;
      this.play.addEventListener('click', function () { self.go(self.t < .5 ? 1 : 0); });
      this.range.addEventListener('input', function () { self.stop(); self.touched = true; var v = self.range.value / 100; self.set(self.reduce ? Math.round(v) : v); });
      stage.addEventListener('pointerover', function (e) { var el = e.target.closest('.cb-tile'); self.hover = el ? +el.dataset.i : null; self.label(); });
      stage.addEventListener('pointerleave', function () { self.hover = null; self.label(); });
      this.watch();
    }
    disconnectedCallback() { this.stop(); clearTimeout(this.wait); if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect(); }
    watch() {
      var self = this;
      this.ro = new ResizeObserver(function () { self.layout(); }); this.ro.observe(this.stage);
      this.layout();
      if (this.reduce || this.touched) { if (this.reduce && !this.touched) this.set(1); return; }
      // Plays once, the first time most of the board is on screen.
      this.io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) { clearTimeout(self.wait); return; }
        self.wait = setTimeout(function () { self.io.disconnect(); if (!self.touched) self.go(1); }, 1100);
      }, { threshold: .55 });
      this.io.observe(this.stage);
    }
    layout() {
      var W = this.stage.clientWidth; if (!W || W === this.W) return;
      this.W = W;
      var small = W < 640, g = small ? 8 : 12, c1 = small ? 3 : 8, c2 = small ? 2 : 5;
      var w1 = (W - (c1 - 1) * g) / c1, h1 = w1 / 1.6, w2 = (W - (c2 - 1) * g) / c2, h2 = w2 / 1.6;
      var r1 = Math.ceil(23 / c1), H = Math.max(r1 * h1 + (r1 - 1) * g, (10 / c2) * h2 + (10 / c2 - 1) * g);
      var gap1 = Math.max(g, (H - r1 * h1) / (r1 - 1 || 1)); if (!small) gap1 = Math.min(gap1, g + 8);
      this.stage.style.height = Math.ceil(H) + 'px';
      this.k = w1 / w2;
      this.from = V1.map(function (s, i) { return [(i % c1) * (w1 + g), Math.floor(i / c1) * (h1 + gap1)]; });
      this.to = V1.map(function (s) { var n = s[2] - 1; return s[1] === K ? [(n % c2) * (w2 + g), Math.floor(n / c2) * (h2 + g)] : null; });
      this.tiles.forEach(function (el) { el.style.width = w2 + 'px'; el.style.height = h2 + 'px'; });
      this.set(this.t);
    }
    set(t) {
      this.t = t;
      var gone = 0, self = this;
      this.tiles.forEach(function (el, i) {
        var f = V1[i][1], a = self.from[i], x = a[0], y = a[1], k = self.k, o = 1, sy = 1;
        if (f === C) {
          var n = cuts.indexOf(i) * .035, m = part(t, .03 + n, .1 + n), q = ease(part(t, .14 + n, .28 + n));
          el.lastChild.style.opacity = m; sy = 1 - q; o = 1 - part(q, .7, 1); if (q > .5) gone++;
          self.clips[i].classList.toggle('off', q > .5);
        } else if (f === M) {
          var d = merges.indexOf(i) * .02, p = ease(part(t, .34 + d, .5 + d)), h = self.from[V1[i][2] - 1];
          x += (h[0] - x) * p; y += (h[1] - y) * p; o = 1 - part(p, .75, 1); if (p > .6) gone++;
          self.clips[i].classList.toggle('off', p > .6);
        } else {
          var e = keeps.indexOf(i) * .012, r = ease(part(t, .66 + e, .88 + e)), b = self.to[i];
          x += (b[0] - x) * r; y += (b[1] - y) * r; k += (1 - k) * r;
          el.lastChild.style.opacity = part(r, .35, .85);
        }
        el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + k.toFixed(4) + ',' + (k * sy).toFixed(4) + ')';
        el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible';
      });
      this.left = 23 - gone;
      this.num.textContent = this.left;
      if (document.activeElement !== this.range || Math.abs(this.range.value / 100 - t) > .011) this.range.value = Math.round(t * 100);
      this.range.style.setProperty('--p', t);
      this.range.setAttribute('aria-valuetext', this.left + ' screens');
      var b = t < .5 ? 'Play the edit' : 'Back to 23 screens';
      if (!this.busy && this.play.textContent !== b) this.play.textContent = b;
      this.label();
    }
    label() {
      var t = this.t, s;
      if (this.hover != null && !this.busy) {
        var v = V1[this.hover];
        s = t > .9 ? (v[1] === K ? v[2] + '. ' + V2[v[2] - 1] : '') : (this.hover + 1) + '. ' + v[0] + ', ' + FATE[v[1]];
      }
      if (!s) s = t < .02 ? 'The first version asked for the same proof twice.' : t < .34 ? 'Removing 5 screens that repeat a proof.' : t < .66 ? 'Merging 8 half-steps into their neighbours.' : t < .98 ? 'Rebuilding the 10 that are left.' : 'Five named steps, one browser session.';
      if (this.say.textContent !== s) this.say.textContent = s;
    }
    stop() { cancelAnimationFrame(this.raf); this.busy = false; }
    go(to) {
      var self = this, from = this.t, start = 0;
      this.stop(); clearTimeout(this.wait); this.touched = true;
      if (this.reduce) { this.set(to); return; }
      var ms = DURATION * Math.abs(to - from) * (to ? 1 : .45);
      this.busy = true; this.play.textContent = to ? 'Back to 23 screens' : 'Play the edit';
      (function step(now) {
        if (!start) start = now || performance.now();
        var p = ms ? clamp(((now || start) - start) / ms) : 1;
        if (p >= 1) self.busy = false;
        self.set(from + (to - from) * p);
        if (p < 1) self.raf = requestAnimationFrame(step);
      })();
    }
  }
  customElements.define('pf-cut-board', CutBoard);
})();
