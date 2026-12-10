(function () {
  var D = window.DATA;
  var periods = [
    { label: 'All', from: 0, to: 9999 },
    { label: '2020s', from: 2020, to: 2029 },
    { label: '2010s', from: 2010, to: 2019 },
    { label: '2000s', from: 2000, to: 2009 },
    { label: '1990s', from: 1990, to: 1999 }
  ];
  var state = { q: '', period: periods[0] };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fold(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  }
  function title(text, url) {
    var t = el(url ? 'a' : 'span', 'pt', text);
    if (url) t.href = url;
    return t;
  }
  // Group rows by year, newest first, into "year | list" blocks.
  function byYear(items, renderItem) {
    var frag = document.createDocumentFragment();
    var block, list, year;
    items.forEach(function (it) {
      if (it.y !== year) {
        year = it.y;
        block = el('div', 'yr');
        block.appendChild(el('h3', null, String(year)));
        list = el('ul');
        block.appendChild(list);
        frag.appendChild(block);
      }
      list.appendChild(renderItem(it));
    });
    return frag;
  }

  function renderPubs() {
    var q = fold(state.q.trim());
    var rows = D.pubs.filter(function (p) {
      return p.y >= state.period.from && p.y <= state.period.to &&
        (!q || fold(p.t + ' ' + p.a + ' ' + p.v).indexOf(q) !== -1);
    });
    var box = document.getElementById('publist');
    box.textContent = '';
    document.getElementById('count').textContent =
      rows.length === D.pubs.length ? rows.length + ' papers' : rows.length + ' of ' + D.pubs.length + ' papers';
    if (!rows.length) {
      box.appendChild(el('p', 'empty', 'No papers match that search.'));
      return;
    }
    box.appendChild(byYear(rows, function (p) {
      var li = el('li');
      li.appendChild(title(p.t, p.u));
      li.appendChild(el('span', 'pa', p.a));
      li.appendChild(el('span', 'pv', p.v));
      return li;
    }));
  }

  var chips = document.getElementById('chips');
  periods.forEach(function (p) {
    var b = el('button', null, p.label);
    b.type = 'button';
    b.setAttribute('aria-pressed', p === state.period ? 'true' : 'false');
    b.addEventListener('click', function () {
      state.period = p;
      Array.prototype.forEach.call(chips.children, function (c) {
        c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
      });
      renderPubs();
    });
    chips.appendChild(b);
  });
  document.getElementById('q').addEventListener('input', function (e) {
    state.q = e.target.value;
    renderPubs();
  });

  D.pubs.sort(function (a, b) { return b.y - a.y; });
  document.getElementById('n-pubs').textContent = D.pubs.length;
  document.getElementById('n-msc').textContent = D.msc.length + D.bsc.length;
  document.getElementById('n-phd').textContent = D.phd.length;
  renderPubs();

  function thesis(t) {
    var li = el('li');
    li.appendChild(title(t.t, t.u));
    li.appendChild(el('span', 'pa', t.n + (t.s ? ' · supervised by ' + t.s : '')));
    return li;
  }
  document.getElementById('msc').appendChild(byYear(D.msc, thesis));
  document.getElementById('bsc').appendChild(byYear(D.bsc, thesis));

  var phd = document.getElementById('phd');
  D.phd.forEach(function (t) {
    var li = el('li');
    li.appendChild(el('span', 'tname', t.n + ', ' + t.y));
    var m = el('span', 'meta');
    m.appendChild(title(t.t, t.u));
    li.appendChild(m);
    phd.appendChild(li);
  });

  var mapInfo = document.getElementById('map-info');
  var stops = document.querySelectorAll('.se-stop');
  if (mapInfo && stops.length) {
    var defaultHtml = mapInfo.innerHTML;
    var pinnedStop = null;
    function showStop(s) {
      if (!s) {
        mapInfo.innerHTML = defaultHtml;
        return;
      }
      mapInfo.textContent = '';
      var b = el('strong', null, s.getAttribute('data-node') + ': ');
      mapInfo.appendChild(b);
      mapInfo.appendChild(document.createTextNode(s.getAttribute('data-desc')));
    }
    Array.prototype.forEach.call(stops, function (s) {
      s.addEventListener('mouseenter', function () { showStop(s); });
      s.addEventListener('focus', function () { showStop(s); });
      s.addEventListener('mouseleave', function () { showStop(pinnedStop); });
      s.addEventListener('blur', function () { showStop(pinnedStop); });
      s.addEventListener('click', function () {
        if (pinnedStop) pinnedStop.classList.remove('is-active');
        if (pinnedStop === s) {
          pinnedStop = null;
          showStop(null);
        } else {
          pinnedStop = s;
          s.classList.add('is-active');
          showStop(s);
        }
      });
    });
  }
})();
