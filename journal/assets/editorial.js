/* ==========================================================================
   ARTHUR SOLARIS — THE SOLARIS JOURNAL (Auto-Publish Compatible Renderer)
   Reads semantic <div class="card"> entries directly from #journal DOM so any
   new article pushed after <!-- archive --> automatically inherits the Eastern
   minimalist layout, Chinese volume numbering, and curated fine-art plates.
   ========================================================================== */
(function () {
  'use strict';

  var PLATES = {
    ziwei: 'assets/plate-ziwei.jpg',
    jiazi: 'assets/plate-jiazi.jpg',
    dingwei: 'assets/plate-dingwei.jpg',
    qimen: 'assets/plate-qimen.jpg'
  };

  var SLUG_PLATE_MAP = {
    'p-7020270102000000': { img: PLATES.ziwei, caption: '紫微斗數・匠心與格局' },
    'p-6000000000000001': { img: PLATES.jiazi, caption: '甲子日柱・印星與主見' },
    'ding-wei-2027': { img: PLATES.dingwei, caption: '丁未流年・正財與庫藏' }
  };

  var KIND_META = {
    ziwei: { label: '紫微斗數', caption: '紫微斗數・星曜格局', pool: [PLATES.ziwei, PLATES.qimen, PLATES.jiazi, PLATES.dingwei] },
    bazi: { label: '八字四柱', caption: '八字四柱・氣機進退', pool: [PLATES.jiazi, PLATES.dingwei, PLATES.ziwei, PLATES.qimen] },
    qimen: { label: '奇門遁甲', caption: '奇門遁甲・時空佈局', pool: [PLATES.qimen, PLATES.dingwei, PLATES.ziwei, PLATES.jiazi] },
    astro: { label: '西洋占星', caption: '西洋占星・星盤座標', pool: [PLATES.qimen, PLATES.jiazi, PLATES.ziwei, PLATES.dingwei] },
    general: { label: '命理專欄', caption: '亞瑟昭策・思想專刊', pool: [PLATES.ziwei, PLATES.jiazi, PLATES.dingwei, PLATES.qimen] }
  };

  var CATEGORIES = [
    { key: 'all', label: '全部卷目' },
    { key: 'ziwei', label: '紫微斗數' },
    { key: 'bazi', label: '八字四柱' },
    { key: 'qimen', label: '奇門遁甲' },
    { key: 'astro', label: '西洋占星' }
  ];

  var CN_DIGITS = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];

  function toVolumeLabel(n) {
    if (n <= 0) return '卷壹';
    if (n < 10) return '卷' + CN_DIGITS[n];
    if (n === 10) return '卷拾';
    if (n < 20) return '卷拾' + CN_DIGITS[n % 10];
    if (n < 100) {
      var tens = Math.floor(n / 10);
      var ones = n % 10;
      return '卷' + CN_DIGITS[tens] + '拾' + (ones ? CN_DIGITS[ones] : '');
    }
    return '卷' + String(n);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inferKind(rawKind, metaText, title) {
    var k = (rawKind || '').trim().toLowerCase();
    if (k === 'ziwei' || k === 'bazi' || k === 'qimen' || k === 'astro') return k;
    var combined = (metaText + ' ' + title);
    if (/紫微/.test(combined)) return 'ziwei';
    if (/八字|日柱|流年|丁未|甲子|四柱/.test(combined)) return 'bazi';
    if (/奇門/.test(combined)) return 'qimen';
    if (/占星|星盤|土星|金星/.test(combined)) return 'astro';
    return 'general';
  }

  function extractSlug(href) {
    if (!href) return '';
    return href.replace(/^https?:\/\/[^/]+/i, '').replace(/^\/?journal\//i, '').replace(/^\/+|\/+$/g, '');
  }

  function cleanTitle(rawTitle, kindLabel) {
    var t = (rawTitle || '').trim();
    // Keep meaningful prefixes like "甲子日柱｜" or "2027 丁未年｜", only trim redundant exact category prefix
    if (t.indexOf(kindLabel + '｜') === 0) {
      return t.slice((kindLabel + '｜').length).trim();
    }
    if (t.indexOf('八字｜') === 0 && kindLabel === '八字四柱') {
      return t.slice(3).trim();
    }
    return t;
  }

  function parseArticles() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#journal .card'));
    var usedCounter = { ziwei: 0, bazi: 0, qimen: 0, astro: 0, general: 0 };

    return cards.map(function (card, idx) {
      var smallEl = card.querySelector('small[data-kind]') || card.querySelector('small');
      var h2El = card.querySelector('h2');
      var pEl = card.querySelector('p');
      var linkEl = card.querySelector('a[href]');
      var customImgEl = card.querySelector('img[src]');

      var metaText = smallEl ? smallEl.textContent.trim() : '';
      var rawTitle = h2El ? h2El.textContent.trim() : '';
      var excerpt = pEl ? pEl.textContent.trim() : '';
      var href = linkEl ? linkEl.getAttribute('href') : '#';
      var slug = extractSlug(href);

      var dateMatch = metaText.match(/\d{4}[./-]\d{2}[./-]\d{2}/);
      var date = dateMatch ? dateMatch[0].replace(/-/g, '.') : '';

      var kind = inferKind(smallEl ? smallEl.getAttribute('data-kind') : '', metaText, rawTitle);
      var meta = KIND_META[kind] || KIND_META.general;
      var title = cleanTitle(rawTitle, meta.label);

      var imgSrc = '';
      var caption = meta.caption;

      if (customImgEl && customImgEl.getAttribute('src')) {
        imgSrc = customImgEl.getAttribute('src');
      } else if (SLUG_PLATE_MAP[slug]) {
        imgSrc = SLUG_PLATE_MAP[slug].img;
        caption = SLUG_PLATE_MAP[slug].caption;
      } else {
        var poolIdx = usedCounter[kind] % meta.pool.length;
        usedCounter[kind] += 1;
        imgSrc = meta.pool[poolIdx];
      }

      return {
        id: slug || ('essay-' + (idx + 1)),
        num: String(idx + 1).padStart(2, '0'),
        vol: toVolumeLabel(idx + 1),
        kind: kind,
        kindLabel: meta.label,
        date: date,
        title: title,
        fullTitle: rawTitle || title,
        excerpt: excerpt,
        href: href,
        image: imgSrc,
        caption: caption
      };
    });
  }

  function getCategoryFromHash() {
    var h = (window.location.hash || '').replace('#', '').toLowerCase();
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].key === h) return h;
    }
    return 'all';
  }

  function mountShell() {
    var root = document.getElementById('solaris-editorial-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'solaris-editorial-root';
      document.body.insertBefore(root, document.body.firstChild);
    }

    var articles = parseArticles();
    if (!articles.length) return;

    document.body.classList.add('solaris-editorial-ready');

    var activeCategory = getCategoryFromHash();
    var limit = 18;
    var focusedId = null;

    root.innerHTML = [
      '<div class="se-paper-grain" aria-hidden="true"></div>',
      '<header class="se-header">',
      '  <div class="se-wrap se-header-inner">',
      '    <a href="https://arthur-solaris.com/" class="se-brand" aria-label="亞瑟昭策 ARTHUR SOLARIS 官網首頁">',
      '      <svg class="se-brand-mark" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
      '        <path d="M19 46 L31 15 L43 46" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />',
      '        <path d="M29 19 C18 19 18 30 28 33 C38 36 38 49 23 50 C14 50 11 43 16 36" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />',
      '        <line x1="36" y1="10" x2="46" y2="34" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" />',
      '        <circle cx="49" cy="18" r="3" fill="currentColor" />',
      '        <circle cx="49" cy="18" r="5.4" stroke="currentColor" stroke-width="0.9" />',
      '      </svg>',
      '      <span class="se-brand-text">',
      '        <span class="se-brand-zh">亞瑟昭策</span>',
      '        <span class="se-brand-en">ARTHUR SOLARIS</span>',
      '      </span>',
      '    </a>',
      '    <nav class="se-nav" aria-label="主導覽">',
      '      <a href="https://arthur-solaris.com/">官網</a>',
      '      <a href="#top" class="se-nav-active">專欄</a>',
      '      <a href="https://arthur-solaris.com/arthur-solaris-app/" class="se-nav-app">排盤 App</a>',
      '      <a href="https://arthur-solaris.com/#application" class="se-nav-cta">預約諮詢</a>',
      '    </nav>',
      '  </div>',
      '</header>',
      '<main id="top" class="se-wrap se-main">',
      '  <section class="se-masthead">',
      '    <div class="se-masthead-grid">',
      '      <div class="se-title-lockup">',
      '        <span class="se-mini-seal" aria-hidden="true">昭策</span>',
      '        <div>',
      '          <p class="se-eyebrow">THE SOLARIS JOURNAL · 丁未歲次</p>',
      '          <h1 class="se-h1">命理專欄</h1>',
      '        </div>',
      '      </div>',
      '      <p class="se-intro">不談宿命恐嚇，在財務報表與直覺之間，<br>以東方術數與現代結構，為關鍵抉擇標出進退座標。</p>',
      '    </div>',
      '  </section>',
      '  <div class="se-catbar">',
      '    <div id="seCatList" class="se-catlist" role="navigation" aria-label="文章分類"></div>',
      '    <span id="seCount" class="se-count"></span>',
      '  </div>',
      '  <div id="seCanvas"></div>',
      '  <footer class="se-footer">',
      '    <div class="se-footer-inner">',
      '      <div>',
      '        <p class="se-colophon-motto">以理入命，見局而行。</p>',
      '        <p class="se-colophon-sub">ARTHUR SOLARIS · STRATEGY &amp; METAPHYSICS ADVISORY</p>',
      '      </div>',
      '      <div class="se-footer-links">',
      '        <a href="https://arthur-solaris.com/arthur-solaris-app/" class="se-ink-link">免費體驗排盤 App ↗</a>',
      '        <a href="https://arthur-solaris.com/#application" class="se-ink-link se-ink-link--cinnabar">預約一對一保密諮詢 →</a>',
      '      </div>',
      '    </div>',
      '  </footer>',
      '</main>'
    ].join('');

    var catListEl = document.getElementById('seCatList');
    var countEl = document.getElementById('seCount');
    var canvasEl = document.getElementById('seCanvas');

    function renderCategories() {
      catListEl.innerHTML = CATEGORIES.map(function (c) {
        var cnt = c.key === 'all'
          ? articles.length
          : articles.filter(function (a) { return a.kind === c.key; }).length;
        var cls = 'se-cat-btn'
          + (activeCategory === c.key ? ' is-active' : '')
          + (cnt === 0 && c.key !== 'all' ? ' is-empty' : '');
        return '<button type="button" data-cat="' + c.key + '" class="' + cls + '">' + escapeHtml(c.label) + '</button>';
      }).join('');

      var btns = catListEl.querySelectorAll('[data-cat]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          var nextCat = this.getAttribute('data-cat');
          activeCategory = nextCat;
          limit = 18;
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', nextCat === 'all' ? '#all' : '#' + nextCat);
          }
          render();
        });
      }
    }

    function render() {
      renderCategories();

      var filtered = activeCategory === 'all'
        ? articles
        : articles.filter(function (a) { return a.kind === activeCategory; });

      countEl.textContent = String(filtered.length).padStart(2, '0') + ' ESSAYS';

      if (!filtered.length) {
        canvasEl.innerHTML = '<div class="se-empty">此分類尚待新卷收錄，敬請期待後續發表。</div>';
        return;
      }

      var showLead = activeCategory === 'all';
      var lead = showLead ? filtered[0] : null;
      var archiveAll = showLead ? filtered.slice(1) : filtered;
      var archiveVisible = archiveAll.slice(0, limit);
      var hasMore = archiveAll.length > limit;

      if (archiveVisible.length && !archiveVisible.some(function (a) { return a.id === focusedId; })) {
        focusedId = archiveVisible[0].id;
      }
      var activeScroll = archiveVisible.find(function (a) { return a.id === focusedId; }) || archiveVisible[0] || lead;

      var html = '';

      if (lead) {
        html += [
          '<section class="se-lead-section">',
          '  <a href="' + escapeHtml(lead.href) + '" class="se-lead-card">',
          '    <div class="se-lead-media">',
          '      <div class="se-lead-spine" aria-hidden="true">',
          '        <span class="se-vtext se-lead-spine-vol">' + escapeHtml(lead.vol) + '・當期首選</span>',
          '        <span class="se-vtext se-lead-spine-cap">' + escapeHtml(lead.caption) + '</span>',
          '      </div>',
          '      <div class="se-lead-plate-wrap">',
          '        <div class="se-plate se-plate--4x3">',
          '          <img src="' + escapeHtml(lead.image) + '" alt="' + escapeHtml(lead.fullTitle) + '" class="se-plate-img" />',
          '        </div>',
          '      </div>',
          '    </div>',
          '    <div class="se-lead-body">',
          '      <div class="se-meta-row">',
          '        <span class="se-meta-vol">' + escapeHtml(lead.vol) + '</span>',
          '        <span class="se-meta-rule" aria-hidden="true"></span>',
          '        <span class="se-meta-kind">' + escapeHtml(lead.kindLabel) + '</span>',
          lead.date ? '        <span class="se-meta-date">· ' + escapeHtml(lead.date) + '</span>' : '',
          '      </div>',
          '      <h2 class="se-lead-title">' + escapeHtml(lead.title) + '</h2>',
          '      <p class="se-lead-excerpt">' + escapeHtml(lead.excerpt) + '</p>',
          '      <div class="se-lead-foot">',
          '        <span class="se-ink-link">展卷閱讀 →</span>',
          '      </div>',
          '    </div>',
          '  </a>',
          '</section>'
        ].join('');
      }

      if (archiveVisible.length) {
        var rowsHtml = archiveVisible.map(function (item) {
          var isAct = item.id === activeScroll.id;
          return [
            '<a href="' + escapeHtml(item.href) + '" data-scroll-row="' + escapeHtml(item.id) + '" class="se-row' + (isAct ? ' is-active' : '') + '">',
            '  <div class="se-row-vol-col" aria-hidden="true">',
            '    <span class="se-vtext se-row-vol">' + escapeHtml(item.vol) + '</span>',
            '  </div>',
            '  <div class="se-row-main">',
            '    <div class="se-row-meta">',
            '      <span class="se-meta-kind">' + escapeHtml(item.kindLabel) + '</span>',
            item.date ? '      <span class="se-meta-date">' + escapeHtml(item.date) + '</span>' : '',
            '    </div>',
            '    <h3 class="se-row-title">' + escapeHtml(item.title) + '</h3>',
            '    <p class="se-row-excerpt">' + escapeHtml(item.excerpt) + '</p>',
            '    <div class="se-row-mobile-plate">',
            '      <div class="se-plate se-plate--16x10">',
            '        <img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.fullTitle) + '" loading="lazy" class="se-plate-img" />',
            '      </div>',
            '    </div>',
            '  </div>',
            '</a>'
          ].join('');
        }).join('');

        html += [
          '<section class="se-archive-section">',
          '  <div class="se-section-bar">',
          '    <span>' + (showLead ? 'ARCHIVE · 典藏卷目' : 'CURATED SELECTION · 分類卷目') + '</span>',
          '    <span class="se-section-hint">移入篇目預覽畫幅・點擊展卷閱讀</span>',
          '  </div>',
          '  <div class="se-archive-grid">',
          '    <div class="se-rows">' + rowsHtml + '</div>',
          '    <div class="se-scroll-col">',
          '      <a id="seScrollStage" href="' + escapeHtml(activeScroll.href) + '" class="se-scroll-stage">',
          '        <div class="se-scroll-frame">',
          '          <div class="se-scroll-plate-wrap">',
          '            <div class="se-plate se-plate--4x5">',
          '              <img id="seScrollImg" src="' + escapeHtml(activeScroll.image) + '" alt="' + escapeHtml(activeScroll.fullTitle) + '" class="se-plate-img" />',
          '            </div>',
          '          </div>',
          '          <div class="se-scroll-margin" aria-hidden="true">',
          '            <span id="seScrollCap" class="se-vtext se-scroll-cap">' + escapeHtml(activeScroll.caption) + '</span>',
          '            <span id="seScrollNum" class="se-vtext se-scroll-num">NO.' + escapeHtml(activeScroll.num) + '</span>',
          '          </div>',
          '        </div>',
          '        <div class="se-scroll-foot">',
          '          <p id="seScrollQuote" class="se-scroll-quote">' + escapeHtml(activeScroll.excerpt) + '</p>',
          '          <span class="se-ink-link">展卷閱讀 →</span>',
          '        </div>',
          '      </a>',
          '    </div>',
          '  </div>',
          hasMore ? '  <div class="se-more-wrap"><button type="button" id="seLoadMore" class="se-more-btn">展開更多卷目</button></div>' : '',
          '</section>'
        ].join('');
      }

      canvasEl.innerHTML = html;

      // Wire silky desktop hanging-scroll swap on hover / keyboard focus
      var rowEls = canvasEl.querySelectorAll('[data-scroll-row]');
      var stageEl = document.getElementById('seScrollStage');
      var imgEl = document.getElementById('seScrollImg');
      var capEl = document.getElementById('seScrollCap');
      var numEl = document.getElementById('seScrollNum');
      var quoteEl = document.getElementById('seScrollQuote');

      function activateRow(id) {
        if (id === focusedId) return;
        var found = archiveVisible.find(function (a) { return a.id === id; });
        if (!found || !imgEl) return;
        focusedId = id;

        for (var j = 0; j < rowEls.length; j++) {
          rowEls[j].classList.toggle('is-active', rowEls[j].getAttribute('data-scroll-row') === id);
        }

        imgEl.style.opacity = '0.32';
        window.setTimeout(function () {
          imgEl.src = found.image;
          imgEl.alt = found.fullTitle;
          imgEl.style.opacity = '1';
          if (capEl) capEl.textContent = found.caption;
          if (numEl) numEl.textContent = 'NO.' + found.num;
          if (quoteEl) quoteEl.textContent = found.excerpt;
          if (stageEl) stageEl.setAttribute('href', found.href);
        }, 125);
      }

      for (var k = 0; k < rowEls.length; k++) {
        rowEls[k].addEventListener('mouseenter', function () {
          activateRow(this.getAttribute('data-scroll-row'));
        });
        rowEls[k].addEventListener('focus', function () {
          activateRow(this.getAttribute('data-scroll-row'));
        });
      }

      var moreBtn = document.getElementById('seLoadMore');
      if (moreBtn) {
        moreBtn.addEventListener('click', function () {
          limit += 18;
          render();
        });
      }
    }

    window.addEventListener('hashchange', function () {
      var hashCat = getCategoryFromHash();
      if (hashCat !== activeCategory) {
        activeCategory = hashCat;
        limit = 18;
        render();
      }
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountShell);
  } else {
    mountShell();
  }
})();
