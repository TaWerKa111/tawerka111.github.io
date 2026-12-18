import {mkdir, writeFile} from 'node:fs/promises';

const owner = 'TaWerKa111';
const org = 'dadg-tech';
const github = `https://github.com/${owner}`;
const site = 'https://tawerka111.github.io';
const hidden = new Set([owner, 'tawerka111.github.io', '.github', 'dadg-tech.github.io', 'meowair', 'bot-docs']);
const repos = [];
for (const url of [
  `https://api.github.com/users/${owner}/repos`,
  `https://api.github.com/orgs/${org}/repos`,
]) {
  for (let page = 1; ; page++) {
    const response = await fetch(`${url}?per_page=100&page=${page}&sort=updated`);
    if (!response.ok) throw Error(`GitHub: ${response.status}`);
    const batch = await response.json();
    repos.push(...batch.filter(r => !r.private && !r.fork && !r.archived && !hidden.has(r.name)));
    if (batch.length < 100) break;
  }
}
repos.sort((a, b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at));
if (!repos.length) throw Error('Empty catalog');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const picks = [
  ['MicPin','Не меняй микрофон','Подключаю AirPods, а macOS продолжает записывать звук со студийного микрофона.'],
  ['handy-ru-mlx','Диктую без облака','Надиктовываю задачи для ИИ на русском и английском. Распознавание и правка текста идут прямо на Mac.'],
  ['checkin-mcp','Когда я менял масло?','Спрашиваю у ассистента, когда обслуживал машину и сколько потратил на ремонт за месяц.']
];
const descriptions = new Map(Object.entries({
  'ai-usage-report': 'Сводит статистику работы с ИИ в один отчёт. История диалогов остаётся на компьютере.',
  'checkin-mcp': 'Даёт ассистенту доступ к истории обслуживания и расходам на машину в Check-in без права менять записи.',
  'handy-ru-mlx': 'Распознаёт русскую и английскую речь на Mac с Apple Silicon и исправляет текст с учётом словаря разработчика.',
  'kb-digest': 'Находит в истории Git технические решения и подводные камни, готовит черновики заметок для local-kb.',
  'kb-drift-check': 'При отправке кода проверяет, не устарели ли заметки и описания интерфейсов в local-kb.',
  'kb-studio': 'Показывает связи между заметками, расхождения с кодом и расход токенов в локальной базе знаний.',
  'kb-voice': 'Превращает голосовые заметки и текст из буфера обмена в структурированные записи для local-kb.',
  'local-kb': 'Объединяет знания из нескольких репозиториев и помогает ИИ-агентам находить нужный контекст через MCP.',
  LocalLLMBar: 'Показывает расход памяти локальными моделями в строке меню macOS. Модели можно выгрузить или перезапустить.',
  'macos-dev-dotfiles': 'Мои настройки терминала на Mac: Ghostty, Zsh, Git, Atuin и Neovim.',
  MicPin: 'Закрепляет выбранный микрофон в macOS, чтобы при подключении AirPods не менялся источник звука.',
  'stack-run': 'Показывает ИИ-агенту короткий вывод команды, а полный журнал сохраняет на диске.',
  'sync-harnesses': 'Синхронизирует правила и настройки MCP между Claude Code, Codex, Cursor, OpenCode и Gemini CLI.',
  'tg-support-bot': 'Помогает одному человеку вести переписку с пользователями через бота поддержки в Telegram.',
  'vkusvill-codex-marketplace': 'Сравнивает цены за единицу веса во ВкусВилле и собирает корзину в Codex. Корзиной можно поделиться по ссылке.'
}));
function description(r) {
  return descriptions.get(r.name) ?? (/[а-яё]/i.test(r.description) ? r.description : 'Подробности проекта — в репозитории на GitHub.');
}
function website(r) {
  return r.homepage?.startsWith('https://') ? escape(r.homepage) : null;
}
const cards = picks.map(([name,title,copy]) => {
  const r = repos.find(r => r.name === name);
  return r ? `<a href="${website(r) || r.html_url}"><small>${name} ↗</small><h3>${title}</h3>${copy}</a>` : '';
}).join('');
const rows = repos.map(r => `<article><div><a href="${r.html_url}">${r.name} ↗</a><p>${escape(description(r))}</p></div><small>${escape(r.language || '')}</small>${website(r) ? `<a href="${website(r)}">Сайт ↗</a>` : ''}</article>`);
await mkdir('dist',{recursive:true});
await writeFile('dist/index.html', `<!doctype html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Глеб — утилиты для macOS, локальный ИИ и серверы MCP</title>
<meta name="description" content="Мои проекты с открытым кодом: от выбора микрофона и голосового ввода без облака до базы знаний для ИИ-агентов.">
<meta property="og:image" content="${site}/dusk.png">
<style>
*{box-sizing:border-box}html{background:#111122;color:#fff5e5;color-scheme:dark}body{width:min(1100px,90%);margin:auto;font:16px/1.55 system-ui,sans-serif;padding-bottom:4rem}nav,header{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}nav,small,input{font:14px ui-monospace,monospace}nav{padding:25px 0}a{color:inherit;text-decoration:none}a:hover,a:focus-visible{color:#ffb389;text-decoration:underline;text-underline-offset:4px}img{display:block;width:100%;image-rendering:pixelated}h1,h2,h3{line-height:1.14;letter-spacing:-.035em;font-weight:600}h1,h2{font-size:clamp(28px,4vw,42px);margin:0}h1,header{margin:48px 0 26px}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,275px),1fr));gap:28px}section a{border-top:2px solid var(--ink,#ffb389);padding:18px 0;color:#c2bfd6}section a:nth-child(2){--ink:#c0abff}section a:nth-child(3){--ink:#ff96ad}small,nav a{color:var(--ink,#ffb389)}h3{font-size:23px;color:#fff5e5;margin:20px 0 9px}article{display:grid;grid-template-columns:1fr 110px 60px;gap:16px;border-top:1px solid #39384f;padding:22px 0;align-items:baseline;overflow-wrap:anywhere}article a{font-weight:600}p{margin:5px 0 0;color:#c2bfd6;max-width:72ch;font-size:15px}input{background:transparent;padding:12px;border:1px solid #74718c;border-radius:5px;max-width:100%}input::placeholder{color:#bcb8ce}[hidden]{display:none}@media(max-width:600px){article{grid-template-columns:1fr auto}article div{grid-column:1/-1}input{width:100%}h1,header{margin-top:32px}nav{font-size:12px}}
button{background:#292841;border:1px solid #777197;color:inherit;min-height:44px;padding:0 14px;font:14px ui-monospace,monospace;cursor:pointer;touch-action:manipulation}
button:hover,button:focus-visible{border-color:#ffbb91}
#game{position:relative}
#console{display:flex;align-items:center;gap:12px;padding:10px 14px;background:#201f38;flex-wrap:wrap;font:14px/1.5 ui-monospace,monospace}
#play{margin-left:auto;background:#ffb389;color:#161428;border:0;font-weight:bold}
#game svg{display:block;width:100%;image-rendering:pixelated}
#game.running{cursor:pointer;touch-action:manipulation;user-select:none}
#game:not(.running) .race{display:none}
#game.running:focus-visible{outline:2px solid #ffb389}
#pause{padding:0 10px}
#console strong{white-space:nowrap}
#message{color:#ffcdab}
header button{margin-left:auto}
article:focus{outline:2px solid #ffb389;outline-offset:6px}
@media(max-width:720px){#message{order:4;width:100%}#console{gap:8px;font-size:12px;padding:8px}#message:empty{display:none}header button{margin-left:0}#play{padding:0 9px}}
</style>
<nav>Глеб / открытый код <span><a href="${github}">@TaWerKa111 ↗</a> &nbsp;·&nbsp; <a href="https://github.com/${org}">@${org} ↗</a></span></nav>
<main><div id="game">
<svg viewBox="0 0 1920 544" aria-label="Глеб — машина на набережной на закате" role="img">
<defs>
  <image id="cover" href="dusk.png" width="1920" height="544"/>
  <clipPath id="body"><path d="M14 61H53V65H108L194 14H345L374 19L437 54L468 71L570 81L610 105V129H616V169H538A57 57 0 0 1 427 165H183A57 57 0 0 1 72 166H32L17 157V119H22V78H14Z"/></clipPath>
  <clipPath id="hub"><circle r="32"/></clipPath>
  <pattern id="rail" width="144" height="42" patternUnits="userSpaceOnUse"><path fill="#15142b" d="M0 0H144V8H10V42H0Z"/></pattern>
  <pattern id="sea" width="342" height="55" patternUnits="userSpaceOnUse"><path fill="#be7997" d="M18 8h130v4H18zM210 18h80v4h-80zM90 42h104v3H90z"/><path fill="#584775" d="M0 23h96v5H0zM151 34h165v4H151z"/></pattern>
</defs>
<use href="#cover"/>
<g class="race">
  <path fill="#835d80" d="M700 284H1920V420H700Z"/>
  <path fill="url(#sea)" d="M700 284H1920V420H700Z"/>
  <path fill="#24213e" d="M0 419H1920V490H0Z"/>
  <path fill="#ffbf91" d="M0 384H1920V390H0Z"/>
  <rect y="390" width="1920" height="31" fill="url(#rail)"/>
  <path fill="#14132a" d="M0 419H1920V429H0Z"/>
</g>
<g id="road" fill="#95809f">
  <rect y="490" width="2600" height="32" fill="#211f39"/>
  <path d="M0 500h240l-16 12H-16zM496 500h240l-16 12H480zM992 500h240l-16 12H976zM1488 500h240l-16 12H1472zM1984 500h240l-16 12H1968z"/>
</g>
<ellipse class="race" cx="448" cy="474" rx="289" ry="12" fill="#100f23"/>
<g id="car" transform="translate(970 275)">
  <g class="race" clip-path="url(#body)"><use href="#cover" x="-970" y="-275"/></g>
  ${[128,484].map(x => '<g transform="translate('+x+' 155)"><g class="wheel" clip-path="url(#hub)"><use href="#cover" x="-'+(970+x)+'" y="-430"/></g></g>').join('')}
</g>
<g class="race" id="cone" transform="translate(1920 475)">
  <path fill="#151328" d="M-46 0v-20h10l24-77h24l24 77h10V0Z"/>
  <path fill="#ff713d" d="M-38-7v-8h10l22-75H6l22 75h10v8Z"/>
  <path fill="#fff7d5" d="M-12-70H12L17-54H-17ZM-21-41H21L26-25H-26Z"/>
</g>
</svg></div>
<div id="console"><strong>Ночной заезд</strong><span id="message" role="status">Перепрыгивай конусы: пробел или касание картинки</span><span id="best"></span><button id="play">▶ Старт</button><button id="pause" aria-label="Остановить анимацию">Ⅱ</button></div>
<h1>Чем я пользуюсь каждый день</h1><section>${cards}</section>
<header><h2>Все проекты <small id="count">${rows.length}</small></h2><button id="random">Случайный проект</button><input type="search" aria-label="Поиск по проектам" placeholder="Поиск по проектам"></header>
${rows.join('\n')}<p hidden id="empty">Ничего не нашлось. Попробуйте другое название или язык программирования.</p></main>
<script>
const projects = document.querySelectorAll('article');
const random = document.querySelector('#random');
let previous;
random.onclick = () => {
  const choices = [...projects].filter(item => !item.hidden && item !== previous);
  const item = choices[Math.floor(Math.random()*choices.length)] ?? previous;
  item.tabIndex = -1;
  item.focus({preventScroll:true});
  item.scrollIntoView({block:'center'});
  previous = item;
};
document.querySelector('input').oninput = event => {
  const term = event.target.value.trim().toLowerCase();
  let visible = 0;
  for (const project of projects) {
    project.hidden = !project.textContent.toLowerCase().includes(term);
    if (!project.hidden) visible++;
  }
  document.querySelector('#count').textContent = visible;
  document.querySelector('#empty').hidden = visible !== 0;
  random.hidden = !visible;
};
const game = document.querySelector('#game');
const car = document.querySelector('#car');
const cone = document.querySelector('#cone');
const road = document.querySelector('#road');
const wheels = document.querySelectorAll('.wheel');
const play = document.querySelector('#play');
const pause = document.querySelector('#pause');
const message = document.querySelector('#message');
const best = document.querySelector('#best');
let record = 0;
try { record = Number(localStorage.getItem('night-drive')) || 0; }
catch (error) { if (error.name !== 'SecurityError') throw error; }
best.textContent = 'Рекорд: ' + record;
let running = false, score = 0, obstacle, jumpTime, distance = 0;
let frame, lastTime;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches, visible = true;
function syncMotion() {
  cancelAnimationFrame(frame);
  pause.textContent = paused ? '▶' : 'Ⅱ';
  pause.setAttribute('aria-label', paused ? 'Включить анимацию' : 'Остановить анимацию');
  lastTime = performance.now();
  if (visible && !document.hidden && (running || !paused)) frame = requestAnimationFrame(tick);
}
function finish(crash) {
  running = false;
  game.classList.remove('running');
  game.removeAttribute('role');
  game.removeAttribute('aria-label');
  game.removeAttribute('tabindex');
  car.setAttribute('transform','translate(970 275)');
  message.textContent = (crash ? 'Задел конус! ' : '') + 'Счёт: ' + score + ' · Прыжок — пробел или касание картинки';
  play.textContent = '▶ Ещё раз';
  pause.hidden = false;
  if (score > record) {
    record = score;
    best.textContent = 'Рекорд: ' + record;
    try { localStorage.setItem('night-drive', record); }
    catch (error) { if (!['SecurityError','QuotaExceededError'].includes(error.name)) throw error; }
  }
  play.focus({preventScroll:true});
  syncMotion();
}
function tick(now) {
  const dt = Math.max(0, Math.min(50, now-lastTime)) / 1000;
  lastTime = now;
  const step = dt * (running ? Math.min(1900, 1150 + score*55) : 570);
  distance += step;
  road.setAttribute('transform','translate(-' + distance%496 + ' 0)');
  const rotation = 'rotate(' + (distance*180/(Math.PI*44))%360 + ')';
  for (const wheel of wheels) wheel.setAttribute('transform', rotation);
  if (running) {
    obstacle -= step;
    // A one-second arc; the cone must clear the tyres, not the bumpers.
    jumpTime = Math.min(1, jumpTime + dt);
    const height = 920 * jumpTime * (1-jumpTime);
    car.setAttribute('transform','translate(130 ' + (275-height) + ')');
    cone.setAttribute('transform','translate(' + obstacle + ' 475)');
    if (obstacle < 685 && obstacle > 189 && height < 94) return finish(true);
    if (obstacle < -46) {
      score++;
      obstacle = 1920 + Math.random()*520;
      message.textContent = 'Счёт: ' + score + ' · Пробел или касание — прыжок';
    }
  }
  frame = requestAnimationFrame(tick);
}
function jump() {
  if (running && jumpTime === 1) jumpTime = 0;
}
play.onclick = () => {
  if (running) return finish(false);
  running = true;
  score = 0;
  jumpTime = 1;
  obstacle = 1920;
  cone.setAttribute('transform','translate(1920 475)');
  car.setAttribute('transform','translate(130 275)');
  game.classList.add('running');
  game.setAttribute('role','button');
  game.setAttribute('aria-label','Прыжок');
  game.tabIndex = 0;
  game.focus({preventScroll:true});
  game.scrollIntoView({block:'nearest'});
  message.textContent = 'Счёт: 0 · Пробел или касание — прыжок';
  play.textContent = 'Стоп';
  pause.hidden = true;
  syncMotion();
};
game.onpointerdown = jump;
game.onclick = event => { if (!event.detail) jump(); };
game.onkeydown = event => {
  if (event.code === 'Space' || event.key === 'Enter' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!event.repeat) jump();
  }
};
document.addEventListener('keydown', event => {
  if (running && event.key === 'Escape') finish(false);
});
pause.onclick = () => { paused = !paused; syncMotion(); };
reduced.onchange = () => { paused = reduced.matches; syncMotion(); };
document.addEventListener('visibilitychange', syncMotion);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(game);
syncMotion();
</script></html>`);
