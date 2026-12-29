// Run with Node 18+. Everything in this file runs at build time.
import {copyFileSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderPage} from '../template/page.mjs';
import {asset, expect} from '../template/markup.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const read = file => readFileSync(join(root,file),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');

function json(file) {
  try { return JSON.parse(read(file)); }
  catch (error) { throw new Error(file + ' — ' + error.message); }
}

function build(folder) {
  const p = json(folder + '/project.json');
  if (p.results) expect(/^[\w-]+\.json$/.test(p.results),'results must name a JSON file in ' + folder);
  const data = p.results ? json(folder + '/' + p.results) : null;
  const html = renderPage(p,data);
  const files = collectFiles(html);
  return {html,files};
}

const fontFiles = ['static/fonts/outfit-latin.woff2','static/fonts/Outfit-OFL.txt'];
const decode = s => s.replaceAll('&#39;',"'").replaceAll('&amp;','&');

function collectFiles(html) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const targets = new Set(ids);
  expect(targets.size === ids.length,'Duplicate id in the generated page');
  for (const [,id] of html.matchAll(/(?:href="#|aria-(?:controls|labelledby|describedby)=")([^"]+)"/g)) {
    expect(targets.has(id),'Missing page target #' + id);
  }
  const files = new Set(fontFiles);
  for (const [,path] of html.matchAll(/\s(?:href|src|poster|data-src|data-animation)="(static\/[^"]+)"/g)) {
    files.add(decode(path));
  }
  for (const [,count,prefix] of html.matchAll(/data-pages="(\d+)" data-prefix="([^"]+)"/g)) {
    for (let i=1;i<=Number(count);i++) files.add(decode(prefix) + '-' + i + '.jpg');
  }
  // The poster is also a CSS background while the first video frame loads.
  files.add('static/images/video-poster.svg');
  const base = realpathSync(root) + sep;
  for (const file of files) {
    asset(file);
    const src = join(root,file);
    expect(realpathSync(src).startsWith(base) && statSync(src).isFile(),'Invalid project asset ' + file);
  }
  return files;
}

function copy(file,folder,destination=file) {
  const target = join(folder,destination);
  mkdirSync(dirname(target),{recursive:true});
  copyFileSync(join(root,file),target);
}

function newDirectory(name) {
  expect(name,'Supply a fresh destination directory');
  const folder = resolve(name);
  mkdirSync(folder); // Fails if the folder exists. No deletion or replacement.
  return folder;
}

function main(args) {
  const [mode,destination] = args;
  expect(!args.length || (args.length === 1 && mode === '--check') || (args.length === 2 && mode === '--dist'),
    'Usage: node scripts/build.mjs [--check | --dist NEW_FOLDER]');
  const {html,files} = build('content');
  if (mode === '--check') {
    expect(read('index.html') === html,'index.html is out of date. Run node scripts/build.mjs');
    console.log('OK — index.html and',files.size,'local files checked.');
    return;
  }
  const folder = mode === '--dist' ? newDirectory(destination) : root;
  if (mode === '--dist') for (const file of files) copy(file,folder);
  writeFileSync(join(folder,'index.html'),html);
  console.log('Built',join(folder,'index.html'));
}

try { main(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }
