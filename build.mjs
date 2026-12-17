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
</style>
<nav>Глеб / открытый код <a href="${github}">@TaWerKa111 ↗</a></nav>
<main><img src="dusk.png" alt="Глеб — Codex и MCP">
<h1>Чем я пользуюсь каждый день</h1><section>${cards}</section>
<header><h2>Все проекты <small id="count">${rows.length}</small></h2><input type="search" aria-label="Поиск по проектам" placeholder="Поиск по проектам"></header>
${rows.join('\n')}<p hidden id="empty">Ничего не нашлось. Попробуйте другое название или язык программирования.</p></main>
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
