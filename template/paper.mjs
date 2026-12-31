import {asset, escape, expect, external, href, text} from './markup.mjs';
import {icon, sprig} from './icons.mjs';

export function titleLines(title) {
  return title.map((line,i) => i ? `<span>${escape(line)}</span>` : escape(line)).join(' ');
}

export function metadata(p, visible) {
  const title = p.title.join(' ');
  const parts = [`<title>${escape(p.name)} · ${escape(title)}</title>`];
  function meta(key,value) {
    if (value) parts.push(`<meta ${key.startsWith('og:')?'property':'name'}="${key}" content="${escape(value)}">`);
  }
  meta('description',p.description || title);
  meta('keywords',p.keywords);
  meta('theme-color','#f3fcf9');
  meta('citation_title',title);
  for (const author of p.authors) meta('citation_author',author.citeAs || author.name);
  meta('citation_conference_title',p.citation?.booktitle);
  meta('citation_journal_title',p.citation?.journal);
  meta('citation_publication_date',p.citation?.year);
  meta('citation_doi',p.citation?.doi);
  if (p.url) {
    const url = external(p.url);
    expect(p.url.endsWith('/'),'url must end in a slash, including for project subpaths');
    parts.push(`<link rel="canonical" href="${url}">`);
    meta('og:url',p.url);
  }
  if (p.paperPdf) {
    href(p.paperPdf);
    if (p.url || /^https?:/.test(p.paperPdf)) meta('citation_pdf_url',new URL(p.paperPdf,p.url).href);
  }
  meta('og:title',p.name + ' · ' + p.title[0].replace(/:$/, ''));
  meta('og:description',[...p.title.slice(1),p.venue,p.location,p.highlight].filter(Boolean).join(' · ') || p.description);
  if (p.shareImage && p.url) meta('og:image',new URL(p.shareImage,p.url).href);
  if (p.favicon) parts.push(`<link rel="icon" href="${asset(p.favicon)}">`);
  if (p.shareImage) parts.push(`<link rel="apple-touch-icon" href="${asset(p.shareImage)}">`);
  if (p.analytics) {
    expect(/^[a-z0-9.-]+$/.test(p.analytics.host || '') && /^G-[0-9A-Z]+$/.test(p.analytics.id || ''),'Check analytics.host and analytics.id');
    parts.push(`<meta name="site-analytics" content="${p.analytics.id}" data-host="${p.analytics.host}">`);
  }
  parts.push('<link rel="stylesheet" href="static/css/index.css">');
  for (const script of ['index','viewer',visible.has('method') && 'method',visible.has('video') && 'video'].filter(Boolean)) {
    parts.push(`<script src="static/js/${script}.js" defer></script>`);
  }
  return parts.join('\n  ');
}

function authorLink(a, affiliations) {
  const name = text(a.name,'author.name');
  const ids = a.affiliations || [];
  expect(ids.every(i => Number.isInteger(i) && i >= 1 && i <= affiliations.length), 'Unknown affiliation for ' + a.name);
  const link = a.url ? `<a href="${external(a.url)}">${name}</a>` : name;
  const numbers = ids.length ? `<sup>${ids.join(',')}</sup>` : '';
  const mark = a.corresponding ? `<span class="corresponding" title="Corresponding author">${icon('mail')}<span class="sr"> (corresponding author)</span></span>` : '';
  return `<span>${link}${numbers}${mark}</span>`;
}

function resource(r, i, name) {
  const colors = ['mint','rose','sky','amber','lilac','lime'];
  const color = r.color || colors[i % colors.length];
  expect(colors.includes(color),'Unknown resource color ' + color);
  let extra = '';
  if (r.preview) {
    const {pages,prefix} = r.preview;
    expect(Number.isSafeInteger(pages) && pages > 0 && pages <= 1000,'Invalid preview page count');
    extra = ` data-view data-pages="${pages}" data-prefix="${asset(prefix)}" data-caption="${escape(name+' '+r.label)}"`;
  }
  const path = href(r.href);
  if (!path.startsWith('#')) extra += ' target="_blank" rel="noopener"';
  const symbol = r.icon ? `<span aria-hidden="true">${escape(r.icon)}</span>` : '';
  return `<a href="${path}" data-color="${color}"${extra}>${symbol}${text(r.label,'resource.label')}</a>`;
}

export function masthead(p, visible) {
  const {name,logo,venue,location,flag,highlight,authors,affiliations=[],resources=[]} = p;
  const mark = logo ? `<img src="${asset(logo)}" width="96" height="96" alt="" fetchpriority="high">` : '';
  const zoom = logo && p.logoFull;
  const decorated = p.titleOrnament === 'sprigs';
  expect(!p.titleOrnament || decorated, 'Unknown titleOrnament, use "sprigs" or omit it');
  expect(!flag || location, 'Provide a location for the conference flag');
  const flagImage = flag ? `<img src="${asset(flag)}" alt=""> ` : '';
  const badges = [
    venue && `<span>${escape(venue)}</span>`,
    location && `<span class="venue-location">${flagImage}${text(location,'location')}</span>`,
    highlight && `<strong>${escape(highlight)}</strong>`
  ].filter(Boolean);
  const links = resources.filter(r => !['#video','#method','#results','#acknowledgement','#bibtex'].includes(r.href) || visible.has(r.href.slice(1)));
  return `<header class="masthead">
    <div class="paper-heading">
      <div class="wordmark">
        ${decorated ? sprig('left') : ''}
        ${zoom ? `<a href="${asset(p.logoFull)}" data-view data-caption="${escape(name)} logo" aria-label="Enlarge ${escape(name)} logo">${mark}</a>` : mark}
        <span>${escape(name)}</span>
        ${decorated ? sprig('right') : ''}
      </div>
      <h1>${titleLines(p.title)}</h1>
    </div>
    ${badges.length ? `<p class="venue">${badges.join(' ')}</p>` : ''}
    <p class="authors">
      ${authors.map(a=>authorLink(a,affiliations)).join('\n      ')}
    </p>
    ${affiliations.length ? `<p class="affiliations">${affiliations.map((org,i)=>`<span><sup>${i+1}</sup>${text(org,'affiliation')}</span>`).join('')}</p>` : ''}
    ${links.length ? `<nav class="resources" aria-label="Project resources">
      ${links.map((r,i)=>resource(r,i,name)).join('\n      ')}
    </nav>` : ''}
  </header>`;
}

export function bibtex(p) {
  const {type='inproceedings',key,...fields} = p.citation;
  expect(/^[a-z]+$/i.test(type) && /^[\w.:-]+$/.test(key || ''),'Invalid citation type or key');
  const author = p.authors.map(a=>a.citeAs || a.name).join(' and ');
  const entries = {author,title:p.title.join(' '),...fields};
  expect(!('author' in fields || 'title' in fields),'Title and authors come from project metadata');
  const lines = Object.entries(entries).map(([field,value])=>{
    expect(/^[a-z]+$/i.test(field) && ['string','number'].includes(typeof value),'Invalid citation field ' + field);
    return `  ${field.padEnd(9)} = {${value}}`;
  });
  return `@${type}{${key},\n${lines.join(',\n')}\n}`;
}
