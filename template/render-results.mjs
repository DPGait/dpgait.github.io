import {escape, external} from './markup.mjs';
function check(ok, message) {
  if (!ok) throw new Error('results.json: ' + message);
}

function list(items, field) {
  check(Array.isArray(items) && items.length > 0, field + ' must be a nonempty array');
  return items;
}

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function text(value, field) {
  check(typeof value === 'string' && value.trim(), field + ' must be nonempty text');
  return escape(value);
}

// One cell or caption fragment. Strings preserve trailing zeros and special values.
function fragment(value) {
  let tag = '';
  if (record(value)) {
    const keys = Object.keys(value);
    check(keys.length === 1 && ['bold', 'underline'].includes(keys[0]), 'use {bold: ...} or {underline: ...}');
    tag = keys[0] === 'bold' ? 'strong' : 'u';
    value = value[keys[0]];
  }
  check(typeof value === 'string' || Number.isFinite(value), 'expected a string or finite number');
  return tag ? `<${tag}>${escape(value)}</${tag}>` : escape(value);
}

export function primaryTableId(data) {
  const tables = list(data?.tables, 'tables');
  const ids = new Set(['results', 'results-h']);
  for (const table of tables) {
    const id = table?.id;
    check(typeof id === 'string' && /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id), 'invalid table id: ' + id);
    check(!ids.has(id) && !ids.has(id + '-note'), 'duplicate id: ' + id);
    ids.add(id).add(id + '-note');
  }
  const { defaultTable = tables.length === 1 ? tables[0].id : undefined } = data;
  check(tables.some(t => t.id === defaultTable), 'defaultTable must name an existing table');
  return defaultTable;
}

function methodIndex(methods) {
  check(record(methods), 'methods must be an object');
  const index = new Map();
  for (const [name, method] of Object.entries(methods)) {
    check(name.trim() && record(method), 'invalid method: ' + name);
    const { label = name, url, source, ours = false } = method;
    let html = text(label, name + '.label');
    check(typeof ours === 'boolean', name + '.ours must be boolean');
    if (url !== undefined) {
      let link;
      try { link = external(url); }
      catch { throw new Error('results.json: ' + name + '.url must be an absolute HTTP(S) URL'); }
      html = `<a href="${link}" target="_blank" rel="noopener" title="Open the ${escape(name)} paper in a new tab">${html}</a>`;
    }
    index.set(name, { html, source, ours });
  }
  return index;
}

// Each string is a metric. Nested column groups span their leaf metrics.
// A short branch fills the remaining header rows with a single rowspan.
function header(table) {
  const { id, methodLabel = 'Method', groupLabel, sourceLabel } = table;
  const fixed = [text(methodLabel, id + '.methodLabel')];
  if (groupLabel !== undefined) fixed.unshift(text(groupLabel, id + '.groupLabel'));
  if (sourceLabel !== undefined) fixed.push(text(sourceLabel, id + '.sourceLabel'));
  const levels = [];
  function visit(columns, depth) {
    const row = levels[depth] ??= [];
    let count = 0;
    for (const col of list(columns, id + '.columns')) {
      const leaf = typeof col === 'string';
      const label = text(leaf ? col : col?.label, id + ' column label');
      const width = leaf ? 1 : visit(col.columns, depth + 1);
      row.push({ label, width, leaf });
      count += width;
    }
    return count;
  }
  const count = visit(table.columns, 0);
  const widths = [fixed.length, ...levels[0].map(col => col.width)];
  const groups = widths.map(w => `<colgroup span="${w}"></colgroup>`).join('');
  levels[0].unshift(...fixed.map(label => ({ label, leaf: true })));
  const rows = levels.map((row, depth) => {
    const rest = levels.length - depth;
    const cells = row.map(({ label, width, leaf }) => {
      if (!leaf) return `<th scope="${depth ? 'col' : 'colgroup'}" colspan="${width}">${label}</th>`;
      const span = rest > 1 ? ` rowspan="${rest}"` : '';
      return `<th scope="col"${span}>${label}</th>`;
    });
    return `<tr>${cells.join('')}</tr>`;
  });
  return { count, groups, rows };
}

function panel(table, methods) {
  const { id, title = table.tab, number, groupLabel, sourceLabel, note } = table;
  const name = text(title, id + '.title');
  check(number === undefined || (Number.isSafeInteger(number) && number > 0), id + '.number must be a positive integer');
  const prefix = number === undefined ? '' : `Table ${number}. `;
  const caption = list(Array.isArray(note) ? note : [note], id + '.note').map(fragment).join('');
  check(caption.trim(), id + '.note is empty');
  const head = header(table);
  const grouped = groupLabel !== undefined;
  check(grouped ? table.rows === undefined : table.groups === undefined, id + ': use rows or groupLabel with groups');
  const groups = grouped ? list(table.groups, id + '.groups') : [table];
  const bodies = groups.map(group => {
    const rows = list(group?.rows, id + '.rows');
    const label = grouped ? text(group.label, id + ' group label') : '';
    const body = rows.map((row, i) => {
      const method = methods.get(row?.method);
      check(method, `${id}: unknown method ${row?.method}`);
      const values = list(row.values, id + ' ' + row.method + '.values');
      check(values.length === head.count, `${id} ${row.method}: expected ${head.count} values, received ${values.length}`);
      const groupCell = grouped && i === 0 ? `<th scope="rowgroup" rowspan="${rows.length}">${label}</th>` : '';
      const source = sourceLabel === undefined ? '' : `<td>${text(method.source, row.method + '.source')}</td>`;
      const cells = values.map(v => `<td>${fragment(v)}</td>`).join('');
      return `<tr${method.ours ? ' class="ours"' : ''}>${groupCell}<th scope="row">${method.html}</th>${source}${cells}</tr>`;
    });
    return `<tbody>
          ${body.join('\n          ')}
        </tbody>`;
  });
  return `<div class="result-panel" id="${id}">
    <div class="table-scroll" tabindex="0" role="region" aria-label="${name} results">
      <table data-method-column="${grouped ? 2 : 1}" aria-label="${prefix}${name}" aria-describedby="${id}-note">
        ${head.groups}
        <thead>
          ${head.rows.join('\n          ')}
        </thead>
        ${bodies.join('\n        ')}
      </table>
    </div>
    <p class="table-note" id="${id}-note">${prefix}${caption}</p>
  </div>`;
}

export function renderResults(data) {
  const active = primaryTableId(data);
  const methods = methodIndex(data.methods);
  const buttons = data.tables.map(({ id, tab }) =>
    `<button type="button" aria-controls="${id}" aria-pressed="${id === active}">${text(tab, id + '.tab')}</button>`);
  return `<div data-reveal>
  <div class="table-picker enhanced" role="group" aria-label="Choose a performance table" hidden>
    ${buttons.join('\n    ')}
  </div>
  ${data.tables.map(table => panel(table, methods)).join('\n\n  ')}
</div>`;
}
