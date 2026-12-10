(function () {
  var D = window.DATA;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---- timeline: one dot per paper, by year and research area ---- */
  var bands = [
    { k: 'logic', label: 'Logic programming' },
    { k: 'dialogue', label: 'Dialogue systems' },
    { k: 'city', label: 'Language in the city' },
    { k: 'qg', label: 'Question generation and Swedish text' },
    { k: 'llm', label: 'Language and foundation models' },
    { k: 'clinical', label: 'Clinical and medical AI' },
    { k: 'music', label: 'Music and audio' }
  ];
  var years = D.pubs.map(function (p) { return p.y; });
  var y0 = Math.min.apply(null, years), y1 = Math.max.apply(null, years);
  var n = y1 - y0 + 1;
  var cols = 'repeat(' + n + ', 1fr)';

  var root = document.getElementById('timeline');
  var scroll = el('div', 'tl-scroll');
  var inner = el('div', 'tl-inner');
  var detail = el('div', 'tl-detail');
  detail.setAttribute('aria-live', 'polite');
  var pinned = null;

  function show(p, band) {
    detail.textContent = '';
    if (!p) {
      detail.appendChild(el('p', 'note', 'Hover over or tap a dot to see the paper.'));
      return;
    }
    detail.appendChild(el('p', 'tl-meta', p.y + ' · ' + band.label));
    var t = el(p.u ? 'a' : 'span', 'pt', p.t);
    if (p.u) t.href = p.u;
    detail.appendChild(t);
    detail.appendChild(el('span', 'pa', p.a));
    detail.appendChild(el('span', 'pv', p.v));
  }

  bands.forEach(function (band, bi) {
    var papers = D.pubs.filter(function (p) { return p.k === band.k; });
    var row = el('div', 'tl-band s' + (bi + 1));
    var lab = el('p', 'tl-label');
    lab.appendChild(el('span', 'sw'));
    lab.appendChild(document.createTextNode(band.label + ' '));
    lab.appendChild(el('span', 'n', papers.length + ' papers'));
    row.appendChild(lab);
    var plot = el('div', 'tl-plot');
    plot.style.gridTemplateColumns = cols;
    for (var y = y0; y <= y1; y++) {
      var col = el('div', 'tl-col');
      papers.forEach(function (p) {
        if (p.y !== y) return;
        var b = el('button', 'dot');
        b.type = 'button';
        b.setAttribute('aria-label', p.y + ': ' + p.t);
        b.setAttribute('aria-pressed', 'false');
        function on() { show(p, band); }
        b.addEventListener('mouseenter', on);
        b.addEventListener('focus', on);
        b.addEventListener('mouseleave', function () {
          if (pinned) show(pinned.p, pinned.band); else show(null);
        });
        b.addEventListener('click', function () {
          if (pinned) pinned.b.setAttribute('aria-pressed', 'false');
          if (pinned && pinned.b === b) { pinned = null; return; }
          pinned = { b: b, p: p, band: band };
          b.setAttribute('aria-pressed', 'true');
          on();
        });
        col.appendChild(b);
      });
      plot.appendChild(col);
    }
    row.appendChild(plot);
    inner.appendChild(row);
  });

  var axis = el('div', 'tl-axis');
  axis.style.gridTemplateColumns = cols;
  for (var y = y0; y <= y1; y++) {
    axis.appendChild(el('span', y % 5 === 0 ? 'tick' : null, y % 5 === 0 ? String(y) : null));
  }
  inner.appendChild(axis);
  scroll.appendChild(inner);
  root.appendChild(scroll);
  root.appendChild(detail);
  show(null);
  scroll.scrollLeft = scroll.scrollWidth;

  /* ---- bar charts for the project stories ---- */
  function bars(id, rows, max, opts) {
    var box = document.getElementById(id);
    if (!box) return;
    if (opts.legend) {
      var lg = el('p', 'legend');
      opts.legend.forEach(function (name, i) {
        var s = el('span');
        s.appendChild(el('i', 'sw seg' + (i + 1)));
        s.appendChild(document.createTextNode(name));
        lg.appendChild(s);
      });
      box.appendChild(lg);
    }
    var list = el('div', 'bars');
    if (opts.mark) {
      list.style.setProperty('--mark', (100 * opts.mark.at / max) + '%');
      list.classList.add('marked');
      var ml = el('p', 'mark-label');
      ml.appendChild(el('span', null, opts.mark.label));
      list.appendChild(ml);
    }
    rows.forEach(function (r) {
      var own = !opts.own || r[3];
      list.appendChild(el('span', own && opts.own ? 'name own' : 'name', r[0]));
      var track = el('span', 'track');
      r[1].forEach(function (v, i) {
        if (!v) return;
        var seg = el('i', own ? 'seg' + (i + 1) : 'segx');
        seg.style.width = (100 * v / max) + '%';
        track.appendChild(seg);
      });
      list.appendChild(track);
      list.appendChild(el('span', 'val', r[2]));
    });
    box.appendChild(list);
    if (opts.note) box.appendChild(el('p', 'note', opts.note));
  }

  // Boye & Moëll 2025, table 1: [solved correctly, right answer but wrong solution] out of 50
  bars('viz-math', [
    ['o3-mini', [40, 2]], ['o1', [37, 2]], ['deepseek-r1', [36, 4]], ['o1-preview', [30, 2]],
    ['gemini-2.0-pro-exp', [23, 3]], ['gpt-4o', [14, 3]], ['llama-3.3-70B', [10, 1]], ['mixtral-8x7B', [0, 4]]
  ].map(function (r) { return [r[0], r[1], r[1][0] + ' + ' + r[1][1]]; }), 50, {
    legend: ['Solved correctly', 'Right answer, faulty reasoning'],
    note: 'Problems out of 50.'
  });

  // Moëll, Farestam & Beskow 2025, table 5, SMDT column (accuracy in %)
  bars('viz-smlb', [
    ['o3', 87.66], ['GPT-4.1', 85.98], ['Claude 3.5 (Oct)', 85.98], ['Claude 3.7', 84.30],
    ['Claude 3.5 (July)', 83.74], ['GPT-4o', 83.18], ['GPT-4 Turbo', 79.07], ['DeepSeek R1 distill 70B', 77.76],
    ['Llama 3.1 70B', 71.40], ['Llama 3 70B', 69.91], ['Gemini 2.5 Flash + RAG', 65.57], ['Gemma 2 9B', 61.31],
    ['Gemini 2.5 Flash', 52.15], ['Llama 3 8B', 41.68], ['Gemma 7B', 27.48], ['Eir', 25.04], ['Llama 3.1 8B', 6.36]
  ].map(function (r) { return [r[0], [r[1]], r[1].toFixed(1)]; }), 100, {
    mark: { at: 60, label: 'Pass mark 60' },
    note: 'Score on the Swedish Medical Doctors Test, % correct.'
  });

  // Moëll & Sand Aronsson 2025 (Acta Logopaedica 2): Pataka test syllable-rate MSE vs ground truth (16 recordings)
  bars('viz-pataka', [
    ['Wav2Vec2 + alignment', [0.07], '0.07', true],
    ['Human SLP raters (mean of 3)', [1.18], '1.18', false]
  ], 1.4, {
    own: true,
    note: 'Mean squared error on syllable rate across 16 recordings. Lower is better.'
  });

  // Moëll, Sand Aronsson & Akbar 2025 (Frontiers in AI 8, 1616145): DeepSeek R1 on 100 MedQA clinical cases
  bars('viz-r1med', [
    ['100 clinical cases', [93, 7], '93 + 7']
  ], 100, {
    legend: ['Solved accurately (93%)', 'Reasoning errors audited (7%)']
  });

  // Romanou, …, Farestam et al. 2025 (ICLR 2025, INCLUDE): 197,243 local exam QA pairs (22,637 INCLUDE-base)
  bars('viz-include', [
    ['INCLUDE suite', [22637, 174606], '197,243']
  ], 197243, {
    legend: ['INCLUDE-base curated MCQs (22,637)', 'Full regional exam pool (197,243 total)']
  });

  /* ---- NAISS models: scores as reported on each Hugging Face model card ---- */
  function own(rows, digits) {
    return rows.map(function (r) { return [r[0], [r[1]], r[1].toFixed(digits), r[2]]; });
  }
  // hemma-gemma-4-12b-v0.5 card: EuroEval Swedish, 8-task mean, open models up to 12B
  bars('viz-hemma', own([
    ['Hemma Gemma 12B', 59.36, true], ['Bielik 11B', 59.01], ['Gemma 4 12B, before training', 57.28],
    ['Qwen3.5 9B', 54.62], ['Gemma 3 12B', 53.77]
  ], 1), 70, { own: true, note: 'EuroEval Swedish, mean of 8 tasks. Open models up to 12 billion parameters.' });
  // sv-embed-saga-v2 card: aggregate over 6 Swedish MTEB tasks
  bars('viz-saga', own([
    ['Saga v2 · 0.4B', 63.71, true], ['Saga v1 · 0.4B', 62.98], ['multilingual-e5-large · 0.6B', 58.63],
    ['Qwen3-Embedding · 7.6B', 57.99], ['bge-m3 · 0.6B', 57.96]
  ], 1), 70, { own: true, note: 'Mean of 6 Swedish MTEB tasks, with model size in parameters.' });
  // ting-cascade-v1 card: SwedishDecisionBench v1 accuracy (%)
  bars('viz-ting', own([
    ['Ting 4B', 95.16, true], ['Ting 31B', 93.55, true], ['kev-myndighet 4B', 93.46],
    ['kev 27B', 81.21], ['openjev 27B', 78.25]
  ], 1), 100, { own: true, note: 'Accuracy on SwedishDecisionBench, %. The model card includes a reproducibility audit of these results.' });
  // tillsammans card: word error rate on Swedish FLEURS (%)
  bars('viz-asr', own([
    ['Tillsammans', 4.815, true], ['KB-Whisper large', 5.166], ['Pianissimo', 6.498], ['Qwen3-ASR 1.7B', 19.467]
  ], 1), 20, { own: true, note: 'Word error rate on Swedish FLEURS, %. Lower is better.' });
})();

// Slide decks and the film player in the models band.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('.deck'), function (deck) {
    var figs = deck.querySelectorAll('figure'), pos = deck.querySelector('.pos'), i = 0;
    function go(n) {
      figs[i].classList.remove('on');
      i = (n + figs.length) % figs.length;
      figs[i].classList.add('on');
      pos.textContent = (i + 1) + ' / ' + figs.length;
    }
    deck.querySelector('.prev').addEventListener('click', function () { go(i - 1); });
    deck.querySelector('.next').addEventListener('click', function () { go(i + 1); });
    Array.prototype.forEach.call(figs, function (f) {
      f.querySelector('img').addEventListener('click', function () { go(i + 1); });
    });
  });

  // hidden slides are lazy; fetch them once the page itself has loaded so paging is instant
  window.addEventListener('load', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.slides img[loading]'), function (im) { im.loading = 'eager'; });
  });

  var film = document.getElementById('film');
  if (!film) return;
  var id = film.querySelector('[data-yt]').getAttribute('data-yt');
  function play(t) {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&start=' + (t || 0);
    f.title = 'Hemma, Saga, Ting, Tillsammans: open Swedish AI from NAISS, explained';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    film.textContent = '';
    film.appendChild(f);
  }
  film.querySelector('.film-poster').addEventListener('click', function (e) { e.preventDefault(); play(0); });
  Array.prototype.forEach.call(document.querySelectorAll('a.at[data-t]'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      play(+a.getAttribute('data-t'));
      film.scrollIntoView({ block: 'center' });
    });
  });
})();
