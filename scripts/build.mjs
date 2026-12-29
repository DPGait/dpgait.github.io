// Run with Node 18+. Everything in this file runs at build time.
import {copyFileSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync} from 'node:fs';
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

// Files referenced by the stylesheet must also ship in both exports.
const styleAssets = [
  'static/fonts/outfit-latin.woff2','static/fonts/Outfit-OFL.txt',
  'static/images/video-poster.svg',
  ...['arrow','hand','zoom-in','zoom-out'].map(name=>'static/images/cursor-'+name+'.svg')
];
const decode = s => s.replaceAll('&#39;',"'").replaceAll('&amp;','&');

function collectFiles(html) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const targets = new Set(ids);
  expect(targets.size === ids.length,'Duplicate id in the generated page');
  for (const [,id] of html.matchAll(/(?:href="#|aria-(?:controls|labelledby|describedby)=")([^"]+)"/g)) {
    expect(targets.has(id),'Missing page target #' + id);
  }
  const files = new Set(styleAssets);
  for (const [,path] of html.matchAll(/\s(?:href|src|poster|data-src|data-animation)="(static\/[^"]+)"/g)) {
    files.add(decode(path));
  }
  for (const [,count,prefix] of html.matchAll(/data-pages="(\d+)" data-prefix="([^"]+)"/g)) {
    for (let i=1;i<=Number(count);i++) files.add(decode(prefix) + '-' + i + '.jpg');
  }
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

function starter(destination) {
  const {html} = build('example');
  const folder = newDirectory(destination);
  for (const dir of ['template','scripts','docs','example']) {
    for (const file of readdirSync(join(root,dir))) {
      if (/\.(mjs|md|html|json)$/.test(file)) copy(dir+'/'+file,folder);
    }
  }
  const shared = [...styleAssets,'static/css/index.css',
    ...['index','viewer','video','method'].map(name=>'static/js/'+name+'.js')];
  for (const file of shared) copy(file,folder);
  for (const name of ['project','results']) copy('example/'+name+'.json',folder,'content/'+name+'.json');
  writeFileSync(join(folder,'README.md'),read('example/README.md').replaceAll('](../',']('));
  writeFileSync(join(folder,'index.html'),html);
  console.log('Starter ready at',folder);
}

function main(args) {
  const [mode,destination] = args;
  if (args.length === 2 && mode === '--starter') return starter(destination);
  expect(!args.length || (args.length === 1 && mode === '--check') || (args.length === 2 && mode === '--dist'),
    'Usage: node scripts/build.mjs [--check | --starter NEW_FOLDER | --dist NEW_FOLDER]');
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
