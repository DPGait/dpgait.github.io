(() => {
  'use strict';
  const { $, all, reveal } = ResearchPage;
  // Links still point to the full files on browsers without a native dialog.
  const viewer = $('#viewer');
  if (viewer?.showModal) {
    const viewport = $('.viewport',viewer);
    const img = $('img',viewport);
    const stepper = $('.stepper',viewer);
    const zoom = $('#zoom');
    let group = [], position = 0, comic = false;
    const original = $('#original');
    const prev = $('.prev',stepper);
    const nextButton = $('.next',stepper);
    const setZoom = on => {
      viewport.classList.toggle('zoomed',on);
      zoom.setAttribute('aria-pressed',String(on));
      zoom.setAttribute('aria-label',on ? 'Fit image' : 'Zoom in');
      viewport.scrollTo(0,0);
    };
    function renderImage(next) {
      const total = comic ? Number(group[0].dataset.pages) : group.length;
      if (comic && (next < 0 || next >= total)) return;
      position = (next + total) % total;
      const link = comic ? group[0] : group[position];
      const label = link.dataset.caption;
      $('#view-label').textContent = label;
      img.alt = comic ? label + ', page ' + (position+1) : $('img',link)?.alt || label;
      img.hidden = zoom.disabled = false;
      $('.preview-error',viewport).hidden = true;
      img.onerror = () => {
        if (!viewer.open || !img.hasAttribute('src')) return;
        img.hidden = zoom.disabled = true;
        $('.preview-error',viewport).hidden = false;
      };
      img.onload = () => {
        viewport.style.setProperty('--image-width',img.naturalWidth+'px');
        if (viewer.open) reveal(img,3,180);
      };
      img.src = comic ? link.dataset.prefix + '-' + (position+1) + '.jpg' : link.href;
      original.href = link.href;
      original.textContent = comic ? 'PDF ↗' : '↗';
      original.classList.toggle('pdf',comic);
      original.setAttribute('aria-label',comic ? 'Open the full comic PDF in a new tab' : 'Open original image in a new tab');
      stepper.hidden = total < 2;
      prev.disabled = comic && position === 0;
      nextButton.disabled = comic && position === total-1;
      prev.setAttribute('aria-label', comic ? 'Previous page' : 'Previous frame');
      nextButton.setAttribute('aria-label', comic ? 'Next page' : 'Next frame');
      viewport.classList.toggle('is-frame',!comic && total > 1);
      viewport.classList.toggle('is-comic',comic);
      $('span',stepper).textContent = (position + 1) + ' / ' + total;
      setZoom(false);
    }
    all('[data-view]').forEach(link => {
      link.addEventListener('click',e => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        comic = !!link.dataset.pages;
        group = link.classList.contains('frame') ? all('.frame',link.parentElement) : [link];
        renderImage(group.indexOf(link));
        viewer.showModal();
        reveal(viewer,10,260);
      });
    });
    zoom.onclick = img.onclick = event => {
      const enlarged = !viewport.classList.contains('zoomed');
      const x = event.target === img ? event.offsetX / img.clientWidth : .5;
      const y = event.target === img ? event.offsetY / img.clientHeight : .5;
      setZoom(enlarged);
      if (enlarged) viewport.scrollTo(img.clientWidth*x - viewport.clientWidth/2,
        img.clientHeight*y - viewport.clientHeight/2);
    };
    $('#close').onclick = () => viewer.close();
    prev.onclick = () => renderImage(position - 1);
    nextButton.onclick = () => renderImage(position + 1);
    viewer.addEventListener('click',e => { if (e.target === viewer || e.target === viewport) viewer.close(); });
    viewer.addEventListener('close',() => img.removeAttribute('src'));
    viewer.addEventListener('keydown',e => {
      if (stepper.hidden || viewport.classList.contains('zoomed')) return;
      if (['ArrowRight','ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        renderImage(position + (e.key === 'ArrowRight' ? 1 : -1));
      }
    });
    let start;
    viewport.addEventListener('touchstart',e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },{passive:true});
    viewport.addEventListener('touchend',e => {
      if (!start || stepper.hidden || viewport.classList.contains('zoomed')) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(44,Math.abs(dy)*1.4)) renderImage(position + (dx < 0 ? 1 : -1));
    },{passive:true});
  }
})();
