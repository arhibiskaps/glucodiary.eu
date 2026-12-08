// GlucoDiary website. Runs only in this tab: nothing is stored or sent anywhere.
document.documentElement.classList.add('js');

// Gallery: on touch screens a tap raises a phone, a second tap (or a tap on another phone) lowers it.
document.addEventListener('DOMContentLoaded', function () {
  var phones = document.querySelectorAll('.gallery .iphone');
  phones.forEach(function (p) {
    p.addEventListener('touchstart', function () {
      var was = p.classList.contains('is-raised');
      phones.forEach(function (o) { o.classList.remove('is-raised'); });
      if (!was) p.classList.add('is-raised');
    }, { passive: true });
  });
});

// Hero phone: show the app's screens one after another (not when the visitor prefers less motion).
document.addEventListener('DOMContentLoaded', function () {
  var box = document.querySelector('[data-slides]');
  if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var imgs = box.querySelectorAll('img');
  if (imgs.length < 2) return;
  var i = 0;
  setTimeout(function next() {
    imgs[i].classList.remove('is-active');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('is-active');
    setTimeout(next, 3200);
  }, 3800);
});

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('demo-form');
  if (!form) return;

  var ru = document.documentElement.lang === 'ru';
  var rows = document.getElementById('demo-rows');
  var line = document.getElementById('demo-line');
  var dots = document.getElementById('demo-dots');
  var error = document.getElementById('demo-error');
  var SVGNS = 'http://www.w3.org/2000/svg';
  var MAX_POINTS = 8, MAX_ROWS = 5;

  function num(text) {
    var s = String(text || '').trim().replace(',', '.');
    if (s === '') return null;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }
  function fmt(n) {
    var s = (Math.round(n * 10) / 10).toString();
    return ru ? s.replace('.', ',') : s;
  }
  function yOf(v) { var c = Math.min(Math.max(v, 2), 18); return 160 - (c - 2) / 16 * 150; }
  function xOf(i, n) { var start = 24 + (MAX_POINTS - n) * 44; return start + i * 44; }

  // Readings already on the sheet (the sample rows).
  var values = Array.prototype.map.call(rows.querySelectorAll('tr'), function (tr) {
    return num(tr.getAttribute('data-g'));
  }).filter(function (v) { return v !== null && !isNaN(v); });

  function draw(newest) {
    var pts = values.slice(-MAX_POINTS);
    var d = pts.map(function (v, i) { return (i ? 'L' : 'M') + xOf(i, pts.length) + ' ' + yOf(v).toFixed(1); }).join(' ');
    line.setAttribute('d', d);
    while (dots.firstChild) dots.removeChild(dots.firstChild);
    pts.forEach(function (v, i) {
      var c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', xOf(i, pts.length));
      c.setAttribute('cy', yOf(v).toFixed(1));
      c.setAttribute('r', 5);
      c.setAttribute('class', 'chart-dot' + (newest && i === pts.length - 1 ? ' new' : ''));
      dots.appendChild(c);
    });
  }
  draw(false);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var g = num(form.elements.glucose.value);
    var bu = num(form.elements.bu.value);
    var ins = num(form.elements.insulin.value);
    if (g === null && bu === null && ins === null) { error.textContent = form.getAttribute('data-err-empty'); return; }
    if ((g !== null && (isNaN(g) || g < 1 || g > 33.3)) || (bu !== null && (isNaN(bu) || bu < 0 || bu > 30)) || (ins !== null && (isNaN(ins) || ins < 0 || ins > 100))) {
      error.textContent = form.getAttribute('data-err-range'); return;
    }
    error.textContent = '';

    var now = new Date();
    var time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    var tr = document.createElement('tr');
    tr.className = 'new';
    [time, g === null ? '' : fmt(g), bu === null ? '' : fmt(bu), ins === null ? '' : fmt(ins)].forEach(function (text) {
      var td = document.createElement('td'); td.textContent = text; tr.appendChild(td);
    });
    rows.appendChild(tr);
    while (rows.children.length > MAX_ROWS) rows.removeChild(rows.firstElementChild);

    if (g !== null) { values.push(g); draw(true); }
    form.reset();
    form.elements.glucose.focus();
  });
});
