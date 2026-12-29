// Classic deferred scripts keep file:// previews and static hosting equivalent.
const ResearchPage = (() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.2,.72,.24,1)';
  function reveal(el, distance = 16, duration = 520, delay = 0) {
    if (reduced.matches || !el?.animate) return;
    el.animate([
      {opacity:0, transform:'translateY(' + distance + 'px)'},
      {opacity:1, transform:'none'}
    ], {duration, delay, easing, fill:'backwards'});
  }

  function initTitleOrnament() {
    const mark = $('.wordmark');
    if (!$('.sprig',mark)) return;
    const title = $('.paper-heading h1');
    // A balanced line can be much shorter than its block on a phone.
    function align() {
      const range = document.createRange();
      const nodes = document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
      let width = 0;
      while (nodes.nextNode()) {
        range.selectNodeContents(nodes.currentNode);
        for (const rect of range.getClientRects()) width = Math.max(width,rect.width);
      }
      const brand = $('span',mark).offsetWidth + ($('img',mark)?.offsetWidth || 0);
      mark.style.setProperty('--heading-ink',Math.max(width,brand + 3 * parseFloat(getComputedStyle(mark).gap)) + 'px');
    }
    align();
    document.fonts?.ready.then(align);
    if ('ResizeObserver' in window) new ResizeObserver(align).observe(title);
    else addEventListener('resize',align);
  }

  function initReveals() {
    // Only observe below-the-fold content. No script is required for first paint.
    if ('IntersectionObserver' in window && !reduced.matches) {
      const observer = new IntersectionObserver(entries => {
        let order = 0;
        for (const {isIntersecting, target} of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          reveal(target, 16, 520, Math.min(order++, 3) * 45);
        }
      }, {rootMargin:'0px 0px 24px'});
      all('[data-reveal]').forEach(el => {
        if (el.getBoundingClientRect().top >= innerHeight) observer.observe(el);
      });
      if (scrollY < 10 && !location.hash) {
        all('.wordmark img, .wordmark span').forEach((el,i) => reveal(el, 8, 460, [45,0,90][i]));
        all('.sprig svg').forEach(el => reveal(el, 5, 520, 95));
        reveal($('.resources'), 7, 420, 80);
      }
    }
  }

  function initHyphenation() {
    // Some mobile browsers lack an English hyphenation dictionary. Give
    // long words optional break points only in narrow, justified paragraphs.
    const phone = matchMedia('(max-width:520px)');
    const hints = $('#abstract .prose').dataset.hyphenation;
    if (!hints) return;
    const breakPoints = new Map(hints.split(' ').map(word=>[word.replace(/-/g,''),word.replace(/-/g,'\u00ad')]));
    function wrapAbstract() {
      const walker = document.createTreeWalker($('#abstract .prose'),NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const text = node.data.replace(/\u00ad/g,'');
        node.data = phone.matches ? text.replace(/[a-zA-Z]+/g,word => breakPoints.get(word) || word) : text;
      }
    }
    if (phone.matches) wrapAbstract();
    phone.addEventListener('change',wrapAbstract);
  }

  function initTables() {
    const tabs = all('.table-picker button');
    const panels = all('.result-panel');
    if (!panels.length) return;
    const primary = tabs.find(tab=>tab.getAttribute('aria-pressed') === 'true').getAttribute('aria-controls');
    function showTable(id, animate = true) {
      if (!panels.some(panel => panel.id === id)) return;
      tabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.getAttribute('aria-controls') === id)));
      panels.forEach(panel => { panel.hidden = panel.id !== id; });
      if (animate) reveal(document.getElementById(id), 6, 330);
    }
    const hashTable = () => panels.find(panel => '#' + panel.id === location.hash);
    showTable(hashTable()?.id || primary,false);
    $('.table-picker').hidden = tabs.length < 2;
    tabs.forEach(tab => {
      tab.onclick = () => showTable(tab.getAttribute('aria-controls'));
    });
    const showMainScore = () => showTable(primary,false);
    all('a[href="#results"]').forEach(link=>link.addEventListener('click',showMainScore));
    addEventListener('hashchange', () => {
      if (hashTable()) showTable(hashTable().id,false);
      if (location.hash === '#results') showMainScore();
    });
  }

  function initCopy() {
    const copy = $('#copy');
    const citation = $('#citation');
    if (!copy || !citation) return;
    let reset;
    copy.hidden = false;
    copy.onclick = async () => {
      const label = $('span',copy);
      try {
        await navigator.clipboard.writeText(citation.textContent);
        label.textContent = 'Copied!';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(citation);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        let copied = false;
        try { copied = document.execCommand('copy'); } catch {}
        if (copied) selection.removeAllRanges();
        label.textContent = copied ? 'Copied!' : 'Selected · Copy manually';
      }
      clearTimeout(reset);
      reset = setTimeout(() => label.textContent = 'Copy',2400);
    };
  }

  function initNavigation() {
    // Use the same anchors for desktop navigation and the compact section menu.
    const nav = $('.chapters');
    const toggle = $('.nav-toggle');
    const links = all('#chapter-links a');
    const targets = links.map(link => document.getElementById(link.hash.slice(1)));
    const up = $('.back-top');
    const narrow = matchMedia('(max-width:864px)');
    function setMenu(open) {
      toggle.setAttribute('aria-expanded',String(open));
      if (open) reveal($('#chapter-links'),-5,180);
    }
    toggle.hidden = false;
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('keydown',event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus({preventScroll:true});
      }
    });
    document.addEventListener('click',event => {
      if (!nav.contains(event.target) || event.target.closest('#chapter-links a')) setMenu(false);
    });
    nav.addEventListener('focusout',event => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
    });
    narrow.addEventListener('change',() => setMenu(false));

    let active = -1;
    let pending = false;
    const track = $('#chapter-links');
    function alignHighlight() {
      if (narrow.matches || active < 0) return;
      const link = links[active];
      track.style.setProperty('--active-width',link.offsetWidth + 'px');
      track.style.setProperty('--active-x',link.offsetLeft + 'px');
      track.classList.add('tracking');
    }
    function updateNavigation() {
      pending = false;
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      let index = 0;
      const threshold = narrow.matches ? 78 : 104;
      for (let i = 1; i < targets.length; i++) {
        if (targets[i].getBoundingClientRect().top > threshold) break;
        index = i;
      }
      // Multiple anchors can share the final scroll position on a tall display.
      if (atBottom && (scrollY > 0 || location.hash)) {
        const chosen = links.findIndex(link => link.hash === location.hash);
        index = chosen > 0 && targets[chosen].getBoundingClientRect().top >= threshold - 44
          ? chosen : links.length - 1;
      }
      if (active !== index) {
        links.forEach((link,i) => {
          if (i === index) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
        $('span',toggle).textContent = links[index].textContent;
        active = index;
        alignHighlight();
      }
      const hide = scrollY < Math.min(540,innerHeight * .65);
      if (up.hidden !== hide) up.hidden = hide;
    }
    function scheduleNav() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(updateNavigation);
    }
    addEventListener('scroll',scheduleNav,{passive:true});
    addEventListener('resize',scheduleNav);
    addEventListener('resize',alignHighlight);
    document.fonts?.ready.then(alignHighlight);
    addEventListener('hashchange',scheduleNav);
    if ('ResizeObserver' in window) new ResizeObserver(scheduleNav).observe(document.body);
    updateNavigation();
  }

  function initAnalytics() {
    const config = $('meta[name=site-analytics]');
    if (config && config.dataset.host === location.hostname) {
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + config.content;
      window.dataLayer = window.dataLayer || [];
      function gtag() { window.dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config',config.content);
      document.head.append(tag);
    }
  }

  initTitleOrnament();
  initHyphenation();
  initTables();
  initCopy();
  initNavigation();
  initReveals();
  initAnalytics();
  return { $, all, reduced, easing, reveal };
})();
