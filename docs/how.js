/* iMessage Connector — how-it-works page: the diagram plays its six steps in a loop, and each step
   is a button. Fails safe: without this file the steps stay a plain numbered list under the diagram. */
(function () {
  'use strict';
  var list = document.querySelector('[data-steps]');
  var say = document.querySelector('[data-say]');
  if (!list || !say) return;
  var reduce = /[?&]rm=1\b/.test(location.search) ||
    !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var txt = say.querySelector('[data-txt]');
  var tech = say.querySelector('[data-tech]');
  var toggle = say.querySelector('[data-toggle]');
  var nodes = document.querySelectorAll('.flow .node');
  var links = document.querySelectorAll('.flow .link');
  var current = 0, timer = null;

  var steps = Array.prototype.map.call(list.children, function (li, i) {
    var ps = li.querySelectorAll('p');
    var states = {};
    li.getAttribute('data-links').split(' ').forEach(function (l) { var p = l.split(':'); states[p[0]] = p[1]; });
    var b = document.createElement('button');
    b.type = 'button';
    [String(i + 1), li.querySelector('h3').textContent].forEach(function (t) {
      var s = document.createElement('span'); s.textContent = t; b.appendChild(s);
    });
    b.addEventListener('click', function () { stop(); show(i); });
    var step = { text: ps[0].textContent, tech: ps[1].innerHTML, on: li.getAttribute('data-on').split(' '), links: states, button: b };
    li.textContent = '';
    li.appendChild(b);
    return step;
  });

  function show(i) {
    current = i;
    var s = steps[i];
    txt.textContent = s.text;
    tech.innerHTML = s.tech;
    steps.forEach(function (o, j) {
      if (j === i) o.button.setAttribute('aria-current', 'step'); else o.button.removeAttribute('aria-current');
    });
    nodes.forEach(function (n) { n.classList.toggle('on', s.on.indexOf(n.getAttribute('data-n')) !== -1); });
    links.forEach(function (l) { l.className = 'link ' + (s.links[l.getAttribute('data-l')] || ''); });
  }
  // Announced only when the person chose the step: a loop must not talk over a screen reader.
  function stop() { clearInterval(timer); timer = null; say.setAttribute('aria-live', 'polite'); toggle.textContent = say.getAttribute('data-play'); }
  function start() {
    clearInterval(timer);
    say.setAttribute('aria-live', 'off');
    timer = setInterval(function () { if (!document.hidden) show((current + 1) % steps.length); }, 4500);
    toggle.textContent = say.getAttribute('data-pause');
  }
  toggle.addEventListener('click', function () { if (timer) stop(); else start(); });

  var asked = /^#step-([1-6])$/.exec(location.hash);
  list.classList.add('is-live');
  say.hidden = false;
  show(asked ? asked[1] - 1 : 0);
  if (asked || reduce) stop(); else start();
})();
