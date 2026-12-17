import {mkdir, writeFile} from 'node:fs/promises';

const owner = 'TaWerKa111';
const github = `https://github.com/${owner}`;
const site = 'https://tawerka111.github.io';
const repos = [];
for (let page = 1; ; page++) {
  const response = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&page=${page}&sort=updated`);
  if (!response.ok) throw Error(`GitHub: ${response.status}`);
  const batch = await response.json();
  repos.push(...batch.filter(r => !r.private && !r.fork && !r.archived && ![owner, 'tawerka111.github.io'].includes(r.name)));
  if (batch.length < 100) break;
}
if (!repos.length) throw Error('Empty catalog');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const picks = [
  ['MicPin','Keep your studio mic on','Connect AirPods without letting macOS switch your audio input.'],
  ['handy-ru-mlx','Dictate code offline','Turn Russian and English speech into polished dev prompts on Apple Silicon.'],
  ['checkin-mcp','Ask about your car','Find the last oil change or total up repair bills from your Check-in records.']
];
function website(r) {
  return r.homepage?.startsWith('https://') ? escape(r.homepage) : null;
}
const cards = picks.map(([name,title,copy]) => {
  const r = repos.find(r => r.name === name);
  return r ? `<a href="${website(r) || r.html_url}"><small>${name} ↗</small><h3>${title}</h3>${copy}</a>` : '';
}).join('');
const rows = repos.map(r => `<article><div><a href="${r.html_url}">${r.name} ↗</a><p>${escape(r.description || '')}</p></div><small>${escape(r.language || '')}</small>${website(r) ? `<a href="${website(r)}">Site ↗</a>` : ''}</article>`);
await mkdir('dist',{recursive:true});
await writeFile('dist/index.html', `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gleb — macOS tools, local AI & MCP servers</title>
<meta name="description" content="Open-source projects by Gleb. Pin a microphone, dictate developer prompts offline, or give coding agents a local knowledge base.">
<meta property="og:image" content="${site}/dusk.png">
<style>
*{box-sizing:border-box}html{background:#111122;color:#fff5e5;color-scheme:dark}body{width:min(1100px,90%);margin:auto;font:16px/1.55 system-ui,sans-serif;padding-bottom:4rem}nav,header{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}nav,small,input{font:14px ui-monospace,monospace}nav{padding:25px 0}a{color:inherit;text-decoration:none}a:hover,a:focus-visible{color:#ffb389;text-decoration:underline;text-underline-offset:4px}img{display:block;width:100%;image-rendering:pixelated}h1,h2,h3{line-height:1.14;letter-spacing:-.035em;font-weight:600}h1,h2{font-size:clamp(28px,4vw,42px);margin:0}h1,header{margin:48px 0 26px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:28px}section a{border-top:2px solid var(--ink,#ffb389);padding:18px 0;color:#c2bfd6}section a:nth-child(2){--ink:#c0abff}section a:nth-child(3){--ink:#ff96ad}small,nav a{color:var(--ink,#ffb389)}h3{font-size:23px;color:#fff5e5;margin:20px 0 9px}article{display:grid;grid-template-columns:1fr 110px 60px;gap:16px;border-top:1px solid #39384f;padding:22px 0;align-items:baseline;overflow-wrap:anywhere}article a{font-weight:600}p{margin:5px 0 0;color:#c2bfd6;max-width:72ch;font-size:15px}input{background:transparent;padding:12px;border:1px solid #74718c;border-radius:5px;max-width:100%}input::placeholder{color:#bcb8ce}[hidden]{display:none}@media(max-width:600px){article{grid-template-columns:1fr auto}article div{grid-column:1/-1}input{width:100%}h1,header{margin-top:32px}nav{font-size:12px}}
</style>
<nav>Gleb / open source <a href="${github}">@TaWerKa111 ↗</a></nav>
<main><img src="dusk.png" alt="Gleb — Codex + MCP">
<h1>Tools I use every day</h1><section>${cards}</section>
<header><h2>All projects <small id="count">${rows.length}</small></h2><input type="search" aria-label="Search projects" placeholder="Search projects"></header>
${rows.join('\n')}<p hidden id="empty">No matches. Try a language or a project name.</p></main>
<script>
const projects = document.querySelectorAll('article');
document.querySelector('input').oninput = event => {
  const term = event.target.value.trim().toLowerCase();
  let visible = 0;
  for (const project of projects) {
    project.hidden = !project.textContent.toLowerCase().includes(term);
    if (!project.hidden) visible++;
  }
  document.querySelector('#count').textContent = visible;
  document.querySelector('#empty').hidden = visible !== 0;
};
</script></html>`);
