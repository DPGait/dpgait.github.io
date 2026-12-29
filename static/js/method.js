(() => {
  'use strict';
  const { $, all, reduced, easing, reveal } = ResearchPage;

  function initSequences() {
    const strip = $('#strip');
    const rows = all('.frames');
    const picker = $('.subject-picker');
    const choices = all('[data-subject]');
    if (!picker || rows.length < 2) return;
    let selected = choices.findIndex(el => el.getAttribute('aria-pressed') === 'true');
    let request = selected;
    function prepare(row) {
      all('img[data-src]',row).forEach(img => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
    }
    async function choose(index) {
      request = (index + rows.length) % rows.length;
      const next = request;
      if (next === selected) return;
      const row = rows[next];
      prepare(row);
      await Promise.all(all('img',row).map(img => img.decode ? img.decode().catch(()=>{}) : null));
      if (next !== request || next === selected) return;
      const before = strip.getBoundingClientRect().height;
      rows[selected].hidden = true;
      row.hidden = false;
      selected = next;
      choices.forEach((el,i) => el.setAttribute('aria-pressed',String(i === selected)));
      $('#selection').textContent = 'Sequence ' + (selected + 1) + ' of ' + rows.length + '.';
      if (!reduced.matches && strip.animate) {
        strip.getAnimations().forEach(motion => motion.cancel());
        const after = strip.getBoundingClientRect().height;
        strip.animate([{height:before+'px',overflow:'clip'},{height:after+'px',overflow:'clip'}],
          {duration:330,easing});
        reveal(row,5,320);
      }
    }
    choices.forEach((button,i) => {
      button.addEventListener('click', () => choose(i));
      button.addEventListener('pointerenter', () => prepare(rows[i]), {once:true});
      button.addEventListener('focus', () => prepare(rows[i]), {once:true});
    });
    $('.prev',picker).onclick = () => choose(request - 1);
    $('.next',picker).onclick = () => choose(request + 1);
    picker.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      choose(request + (e.key === 'ArrowRight' ? 1 : -1));
      choices[request].focus({preventScroll:true});
    };
    picker.hidden = false;
  }

  function initAnimation() {
    const diagram = $('#architecture-figure');
    if (!diagram) return () => {};
    const still = diagram.getAttribute('src');
    const motion = $('.motion-toggle');
    let play = !reduced.matches;
    function syncDiagram() {
      const animate = play && !$('#architecture').hidden && !document.hidden;
      const src = animate ? diagram.dataset.animation : still;
      if (diagram.getAttribute('src') !== src) diagram.src = src;
      motion.textContent = play ? 'Show Full Diagram' : 'Play Animation';
    }
    motion.onclick = () => {
      play = !play;
      syncDiagram();
    };
    reduced.addEventListener('change',() => {
      play = !reduced.matches;
      syncDiagram();
    });
    document.addEventListener('visibilitychange',syncDiagram);
    diagram.addEventListener('error',() => {
      if (diagram.getAttribute('src') === still) return;
      play = false;
      syncDiagram();
    });
    motion.hidden = false;
    return syncDiagram;
  }

  function initTabs() {
    // Without JavaScript both figures and their descriptions remain readable.
    const methodPicker = $('.method-picker');
    const syncDiagram = initAnimation();
    if (!methodPicker) return syncDiagram();
    const methodTabs = all('[role=tab]',methodPicker);
    const methodBody = $('.method-body');
    let resize;
    function showMethod(index, animate = true) {
      // A second click starts at the current visual height, even mid-transition.
      const smooth = animate && !reduced.matches && methodBody.animate;
      const from = smooth && methodBody.getBoundingClientRect().height;
      resize?.cancel();
      methodTabs.forEach((tab,i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute('aria-selected',String(i === index));
        document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
      });
      syncDiagram();
      if (!smooth) return;
      const to = methodBody.getBoundingClientRect().height;
      if (Math.abs(to - from) > 1) {
        resize = methodBody.animate([
          {height:from+'px',overflow:'clip'},
          {height:to+'px',overflow:'clip'}
        ],{duration:320,easing});
      }
      reveal($('.method-panel:not([hidden])',methodBody),5,280);
    }
    methodTabs.forEach((tab,index) => {
      tab.onclick = () => {
        if (tab.getAttribute('aria-selected') !== 'true') showMethod(index);
      };
      tab.onkeydown = event => {
        const count = methodTabs.length;
        const next = {ArrowLeft:(index + count - 1) % count,ArrowRight:(index + 1) % count,
          Home:0,End:count - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        methodTabs[next].focus({preventScroll:true});
        if (next !== index) showMethod(next);
      };
    });
    const hashIndex = () => methodTabs.findIndex(t => '#' + t.getAttribute('aria-controls') === location.hash);
    showMethod(Math.max(0,hashIndex()),false);
    addEventListener('hashchange',()=>{ if (hashIndex() !== -1) showMethod(hashIndex(),false); });
    methodPicker.hidden = false;
  }

  initSequences();
  initTabs();
})();
