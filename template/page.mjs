import {readFileSync} from 'node:fs';
import {asset, dimensions, emphasis, escape, expect, external, text} from './markup.mjs';
import {metadata, masthead, titleLines, bibtex} from './paper.mjs';
import {renderResults} from './render-results.mjs';
import {renderMethod} from './method.mjs';
import {icon} from './icons.mjs';

const layout = readFileSync(new URL('./page.html',import.meta.url),'utf8');

function video(p) {
  const v = p.video;
  const source = asset(v.src), name = escape(p.name);
  return `<div class="cinema" data-reveal>
      <video${dimensions(v)} preload="none" controls playsinline aria-label="${name} paper presentation" poster="static/images/video-poster.svg" src="${source}">
        <a href="${source}">Open the ${name} presentation</a>
      </video>
      <button type="button" class="cover" aria-label="Play the ${name} presentation" hidden>
        ${p.logo ? `<img class="cover-logo" src="${asset(p.logo)}" width="384" height="384" alt="">` : ''}
        <span class="cover-copy">
          <span class="cover-title">${name}</span>
          <span class="cover-caption">${titleLines(p.title)}</span>
          <span class="play">${icon('play')}</span>
        </span>
        ${v.duration ? `<span class="duration">${escape(v.duration)}</span>`:''}
      </button>
    </div>
    <p class="media-error" role="status" hidden>This browser could not play the video. <a href="${source}">Open the original MP4</a> in a player that supports H.264.</p>
    <noscript><a class="text-link" href="${source}">Open Original Video ↗</a></noscript>`;
}

// Match the original text first. Only the renderer may insert markup.
function paragraph(value, note = {}) {
  text(value,'abstract paragraph');
  const {terms = [], highlight} = note;
  expect(Array.isArray(terms),'abstractNotes.terms must be an array');
  function match(phrase, tag) {
    text(phrase,'abstract phrase');
    const start = value.indexOf(phrase);
    expect(start >= 0,'Abstract phrase not found: ' + phrase);
    return {start, end:start + phrase.length, tag};
  }
  const ranges = terms.map(t => match(t,'strong'));
  if (highlight != null) ranges.push(match(highlight,'mark'));
  let copy = '', cursor = 0;
  for (const {start,end,tag} of ranges.sort((a,b) => a.start - b.start)) {
    expect(start >= cursor,'Abstract phrases must not overlap');
    copy += escape(value.slice(cursor,start)) + `<${tag}>${escape(value.slice(start,end))}</${tag}>`;
    cursor = end;
  }
  // Keep the last few words together without changing copied spaces.
  return copy + escape(value.slice(cursor)).replace(/(\S+\s+\S+\s+\S+)\s*$/, phrase =>
    phrase.length <= 33 ? `<span class="line-end">${phrase}</span>` : phrase);
}

function abstract(p) {
  const hints = p.hyphenation ? ` data-hyphenation="${escape(p.hyphenation)}"` : '';
  const notes = p.abstractNotes;
  expect(notes == null || (Array.isArray(notes) && notes.length === p.abstract.length),
    'Provide one abstractNotes entry per paragraph or omit abstractNotes');
  const parts = p.abstract.map((s,i) => {
    const note = notes?.[i];
    if (!note) return `<p>${paragraph(s)}</p>`;
    const glyph = ['focus','project','chart'][i];
    const heading = note.label ? `<h3>${glyph ? icon(glyph) : ''}${text(note.label,'abstract label')}</h3>` : '';
    return `<div class="abstract-part">${heading}<p>${paragraph(s,note)}</p></div>`;
  });
  return `<div class="prose" data-reveal${hints}>
      ${parts.join('\n      ')}
    </div>`;
}

function thanks({acknowledgement:{text:copy,links=[]}}) {
  const items = links.map(item=>{
    const symbol = ['pose','steps','speed'].includes(item.icon) ? item.icon : 'project';
    return `<li>
          <a href="${external(item.url)}" target="_blank" rel="noopener">
            <span class="credit-symbol">${icon(symbol)}</span>
            <span class="credit-label"><strong>${text(item.name,'credit')}</strong>
            ${item.team ? `<span>${escape(item.team)}</span>` : ''}</span>
            ${icon('external')}
          </a>
          ${item.text ? `<p>${escape(item.text)}</p>` : ''}
        </li>`;
  });
  return `<div class="prose thanks" data-reveal>
      <p>${text(copy,'acknowledgement.text')}</p>
      ${items.length ? `<ul>${items.join('\n        ')}</ul>` : ''}
    </div>`;
}

function reference(p) {
  return `<div class="reference" data-reveal>
      <button id="copy" type="button" hidden>${icon('copy')}<span aria-live="polite">Copy</span></button>
      <pre><code id="citation">${escape(bibtex(p))}</code></pre>
    </div>`;
}

// The same list drives the jump links, section order and optional components.
const sections = {
  video:           {symbol:'🎬',title:'Video',render:video},
  abstract:        {symbol:'📖',title:'Abstract',render:abstract},
  method:          {symbol:'🧩',title:'Method',render:renderMethod},
  results:         {symbol:'📊',title:'Performance Comparison',nav:'Results',render:(_,data)=>renderResults(data)},
  acknowledgement: {symbol:'🙏',title:'Acknowledgement',render:thanks},
  bibtex:          {symbol:'📚',title:'BibTeX',field:'citation',render:reference}
};

function navigation(ids,first) {
  const links = ids.map(id=>`<a href="#${id}">${sections[id].nav || sections[id].title}</a>`);
  return `<a class="skip" href="#${first}">Skip to research</a>
  <nav class="chapters" aria-label="Page sections">
    <button class="nav-toggle" type="button" aria-controls="chapter-links" aria-expanded="false" hidden>
      <svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      <span>Overview</span><span class="sr"> · Page sections</span>
    </button>
    <div id="chapter-links">
      <a href="#top" aria-current="location">Overview</a>
      ${links.join('\n      ')}
    </div>
  </nav>`;
}

export function renderPage(p, data) {
  text(p.name,'name');
  expect(Array.isArray(p.title) && p.title.length >= 1 && p.title.length <= 2,
    'title must be an array with one or two lines');
  p.title.forEach(t=>text(t,'title'));
  expect(Array.isArray(p.authors) && p.authors.length,'Provide at least one author');
  expect(Array.isArray(p.abstract) && p.abstract.length,'Provide at least one abstract paragraph');
  const order = p.order || Object.keys(sections);
  expect(Array.isArray(order) && new Set(order).size === order.length &&
    order.every(id=>Object.hasOwn(sections,id)) && order.includes('abstract'), 'Check order and include abstract');
  const ids = order.filter(id=>p[sections[id].field || id]);
  const visible = new Set(ids);
  const body = [];
  if (p.highlights?.length) {
    const items = p.highlights.map(({text,href})=>
      `<li>${emphasis(text,href === '#results' && !visible.has('results') ? null : href)}</li>`);
    body.push(`<section class="summary measure" id="summary" aria-labelledby="summary-h">
      <h2 id="summary-h"><span aria-hidden="true">💡</span> TL;DR</h2>
      <ul>
        ${items.join('\n        ')}
      </ul>
    </section>`);
  }
  for (const id of ids) {
    const {title,symbol,render} = sections[id];
    const width = ['method','results'].includes(id) ? 'wide' : 'measure';
    body.push(`<section id="${id}" class="section ${width}" aria-labelledby="${id}-h">
      <h2 id="${id}-h" data-reveal><span aria-hidden="true">${symbol}</span> ${title}</h2>
      ${render(p,data)}
    </section>`);
  }
  const slots = {
    head:metadata(p,visible), navigation:navigation(ids,p.highlights?.length?'summary':ids[0]),
    header:masthead(p,visible), sections:body.join('\n\n    ')
  };
  return layout.replace(/\{\{(icon:)?([\w-]+)\}\}/g, (_,isIcon,key) => {
    const html = isIcon ? icon(key) : slots[key];
    expect(typeof html === 'string','Unknown template slot ' + key);
    return html;
  });
}
