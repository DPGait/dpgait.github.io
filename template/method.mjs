import {asset, dimensions, emphasis, escape, expect, text} from './markup.mjs';
import {icon} from './icons.mjs';

function figure(item, caption, architecture = false) {
  const animation = architecture && item.animation
    ? ` id="architecture-figure" data-animation="${asset(item.animation)}"` : '';
  return `<a href="${asset(item.image)}" data-view data-caption="${escape(caption)}" class="figure-link">
    <img${animation} src="${asset(item.thumbnail || item.image)}"${dimensions(item)}
      loading="lazy" decoding="async" alt="${text(item.alt,'figure.alt')}">
    <span class="expand">${icon('expand')}</span>
  </a>`;
}

function gallery({sequences, sequenceLabel = 'Sequence', caption = ''}) {
  if (!sequences?.length) return '';
  const thumbs = [], rows = sequences.map((frames, i) => {
    expect(Array.isArray(frames) && frames.length > 0, 'Missing frames for sequence ' + (i+1));
    const links = frames.map((frame, j) => {
      const [file, width, height] = typeof frame === 'string' ? [frame] : frame;
      const src = asset(file);
      if (j === Math.floor(frames.length/2)) thumbs.push(
        `<button type="button" data-subject="${i}" aria-pressed="${i===0}" aria-label="Show sequence ${i+1}"><img src="${src}" alt="" width="36" height="43"></button>`);
      const label = `${escape(sequenceLabel)} ${i+1} · Frame ${j+1} of ${frames.length}`;
      return `<a class="frame" href="${src}" data-view data-caption="${label}"><img ${i ? 'data-src':'src'}="${src}"${dimensions({width,height})} alt="${label}"></a>`;
    });
    return `<div class="frames" data-sequence="${i}"${i?' hidden':''}>
      ${links.join('\n      ')}
    </div>`;
  });
  return `<div id="strip" role="group" aria-label="${escape(sequenceLabel)}">${rows.join('\n')}</div>
    <div class="subject-picker" role="group" aria-label="Choose a sequence" hidden>
      <button type="button" class="prev" aria-label="Previous sequence">${icon('previous')}</button>
      ${thumbs.join('\n      ')}
      <button type="button" class="next" aria-label="Next sequence">${icon('next')}</button>
    </div>
    <p class="caption"><span id="selection" aria-live="polite" aria-atomic="true">Sequence 1 of ${rows.length}.</span> ${escape(caption)}</p>`;
}

function motivation(item) {
  const hasIntro = item.comparisonTitle && item.comparisonText;
  const compare = item.image ? `<figure class="comparison">
    ${hasIntro ? `<figcaption>
      <h3>${text(item.comparisonTitle,'comparisonTitle')}</h3>
      <p>${emphasis(item.comparisonText)}</p>
    </figcaption>` : ''}
    ${figure(item,item.comparisonTitle || item.title)}
  </figure>` : '';
  return `<div class="figures${item.image?'':' text-only'}">
    ${compare}
    <div class="gallery">
      <h3>${text(item.title,'motivation.title')}</h3>
      <p>${emphasis(item.text)}</p>
      ${item.sequences?.length ? `<div class="sequences">${gallery(item)}</div>` : ''}
    </div>
  </div>`;
}

function architecture(item, name) {
  const explanation = item.steps?.length
    ? `<ol class="pipeline-steps">${item.steps.map(step =>
        `<li><h3>${text(step.title,'step.title')}</h3><p>${emphasis(step.text)}</p></li>`).join('\n      ')}</ol>`
    : `<p>${emphasis(item.text)}</p>`;
  return `<figure class="pipeline">
    ${item.title ? `<h3 class="pipeline-title">${text(item.title,'architecture.title')}</h3>` : ''}
    ${figure(item,name + ' Architecture',true)}
    ${item.animation ? '<button type="button" class="motion-toggle" hidden aria-controls="architecture-figure">Play Animation</button>':''}
    <figcaption>${explanation}</figcaption>
  </figure>`;
}

export function renderMethod({method, name}) {
  const panels = [];
  if (method.motivation) panels.push(['motivation','Motivation',motivation(method.motivation)]);
  if (method.architecture) panels.push(['architecture','Architecture',architecture(method.architecture,name)]);
  expect(panels.length,'method needs motivation or architecture');
  if (panels.length === 1) return `<div class="method-body" id="${panels[0][0]}" data-reveal>${panels[0][2]}</div>`;
  const buttons = panels.map(([id,label],i) =>
    `<button type="button" id="tab-${id}" role="tab" aria-controls="${id}" aria-selected="${!i}" tabindex="${i?-1:0}">${label}</button>`);
  return `<div class="method-picker" role="tablist" aria-label="Explore ${escape(name)}" hidden>
    ${buttons.join('\n    ')}
  </div>
  <div class="method-body" data-reveal>
    ${panels.map(([id,,content])=>`<div class="method-panel" id="${id}" role="tabpanel" aria-labelledby="tab-${id}">${content}</div>`).join('\n    ')}
  </div>`;
}
