// Keep the poster opaque until the browser has a decoded frame to display.
(() => {
  const video = document.querySelector('#video video');
  const cover = document.querySelector('#video .cover');
  const error = document.querySelector('#video .media-error');
  if (!video || !cover) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const label = cover.getAttribute('aria-label');
  let attempt = 0, frame, fade;

  function reset(failed = false) {
    ++attempt;
    const focusPlayer = failed && document.activeElement === cover;
    if (frame != null) video.cancelVideoFrameCallback?.(frame);
    frame = null;
    fade?.cancel();
    fade = null;
    cover.removeAttribute('aria-busy');
    cover.setAttribute('aria-label', label);
    cover.tabIndex = 0;
    video.controls = cover.hidden = failed;
    if (error) error.hidden = !failed;
    if (focusPlayer) video.focus({preventScroll:true});
  }

  function onEnd() {
    // Leave controls available for replay in the browser's own player.
    if (!video.ended || video.webkitDisplayingFullscreen ||
        document.fullscreenElement === video || document.pictureInPictureElement === video) return;
    const focused = document.activeElement === video;
    reset();
    if (focused) cover.focus({preventScroll:true});
  }
  video.addEventListener('ended', onEnd);
  video.addEventListener('webkitendfullscreen', onEnd);
  video.addEventListener('leavepictureinpicture', onEnd);
  document.addEventListener('fullscreenchange', onEnd);
  video.addEventListener('error', () => reset(true));
  video.addEventListener('playing', () => { if (error) error.hidden = true; });
  video.addEventListener('pause', () => {
    if (cover.hasAttribute('aria-busy') && !fade && !video.ended && !video.error) reset();
  });

  cover.addEventListener('click', async () => {
    if (cover.hidden || cover.hasAttribute('aria-busy')) return;
    const id = ++attempt;
    cover.setAttribute('aria-busy','true');
    cover.setAttribute('aria-label','Preparing video');
    try {
      const playing = video.play();
      if (video.requestVideoFrameCallback) {
        // Listen immediately so a slow connection needn't deliver a second frame.
        const painted = new Promise(done => { frame = video.requestVideoFrameCallback(done); });
        await Promise.all([playing, painted]);
      } else {
        // Older browsers resolve play() at "playing". Leave a paint in between.
        await playing;
        await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      }
    } catch {
      if (id === attempt) reset(true);
      return;
    }
    if (id !== attempt) return;

    frame = null;
    video.controls = true;
    cover.tabIndex = -1;
    if (document.activeElement === cover) video.focus({preventScroll:true});
    function finish() {
      if (id !== attempt) return;
      cover.hidden = true;
      cover.removeAttribute('aria-busy');
      fade?.cancel();
      fade = null;
    }
    if (reduced.matches || !cover.animate) return finish();
    fade = cover.animate([{opacity:1},{opacity:0}], {
      duration:500, easing:'ease-in-out', fill:'forwards'
    });
    fade.onfinish = finish;
  });
  reset(!!video.error || !video.canPlayType('video/mp4'));
})();
