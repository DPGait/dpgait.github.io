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

  initSequences();
})();
