#!/usr/bin/env node
// Builds portfolio-conduit.html from content/*.md and page-structure.md.
// Usage: node tools/conduit/build.mjs
// No dependencies. Edit the markdown, run this, refresh the page.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
const OUT = 'portfolio-conduit.html';

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Inline markdown: `code`, **bold**, [text](url). Everything else is escaped.
function inline(s) {
  const parts = [];
  let out = esc(s).replace(/`([^`]+)`/g, (_, c) => { parts.push(`<code>${c}</code>`); return `\u0000${parts.length - 1}\u0000`; });
  out = out.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => parts[i]);
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// Split on commas that are not inside parentheses.
function splitList(s) {
  const out = []; let depth = 0, cur = '';
  for (const c of s) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if ((c === ',' || c === ';') && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}
const chips = (items) => `<div class="chips">${items.map((t) => `<span class="chip">${inline(cap(t))}</span>`).join('')}</div>`;
const MONTHS = { January: 'Jan', February: 'Feb', March: 'Mar', April: 'Apr', May: 'May', June: 'Jun', July: 'Jul', August: 'Aug', September: 'Sep', October: 'Oct', November: 'Nov', December: 'Dec' };
const shortDates = (s) => s.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (m) => MONTHS[m]);
const keyValues = (text) => Object.fromEntries(
  text.split('\n').map((l) => l.match(/^([A-Za-z][\w ]*?):\s*(.+?)\s*$/)).filter(Boolean).map((m) => [m[1].trim().toLowerCase(), m[2]]),
);
// Split a markdown file into "## " blocks: [{ title, lines }].
function h2Blocks(text) {
  const blocks = []; let cur = null;
  for (const line of text.split('\n')) {
    const m = line.match(/^##\s+(.+)$/);
    if (m) { cur = { title: m[1].trim(), lines: [] }; blocks.push(cur); } else if (cur) cur.lines.push(line);
  }
  return blocks;
}
const h1 = (text, fallback) => (text.match(/^#\s+(.+)$/m) || [])[1]?.trim() || fallback;
const arrow = '<span class="go" aria-hidden="true">↗</span>';
const linkSvg = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
const linkIcon = `<span class="go" aria-hidden="true">${linkSvg}</span>`;
const copyIcon = '<span class="go" aria-hidden="true">⧉</span>';
const copyAttrs = (value) => `type="button" data-copy="${esc(value)}" aria-label="Copy ${esc(value)} to clipboard" title="Copy to clipboard"`;

// ---------- content ----------
const info = keyValues(read('content/about-me/info.md'));
const name = (read('content/about-me/info.md').match(/\*\*(.+?)\*\*/) || [])[1] || 'Iurii Pavliuk';
const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const contacts = keyValues(read('content/about-me/contacts.md'));
const place = info.place || '';

function contactHref(key, value) {
  if (key === 'email') return null;
  return /^https?:\/\//.test(value) ? value : null;
}
function contactLabel(key, value) {
  if (key === 'email') return value;
  return value.replace(/^https?:\/\/(www\.)?/, '').replace(/^linkedin\.com\//, '').replace(/\/$/, '');
}
const contactEntries = Object.entries(contacts).map(([k, v]) => ({
  key: k, label: cap(k === 'linkedin' ? 'LinkedIn' : k === 'github' ? 'GitHub' : k), value: v, href: contactHref(k, v), copy: k === 'email', text: contactLabel(k, v),
}));

// ---------- sections ----------
function about(num, label) {
  const subs = (info.subtitle || '').split('·').map((s) => s.trim()).filter(Boolean);
  const rows = contactEntries.map((c) => c.copy
    ? `      <li><button class="row copy" ${copyAttrs(c.value)}><span class="mono">${esc(c.label)}</span><span class="v">${esc(c.text)}</span>${copyIcon}</button></li>`
    : c.href
    ? `      <li><a href="${esc(c.href)}"><span class="mono">${esc(c.label)}</span><span class="v">${esc(c.text)}</span>${linkIcon}</a></li>`
    : `      <li><div class="row"><span class="mono">${esc(c.label)}</span><span class="v">${esc(c.text)}</span></div></li>`);
  if (place) rows.push(`      <li><div class="row"><span class="mono">Based in</span><span class="v">${esc(place)}</span></div></li>`);
  return `<header class="hero" id="about"><div class="in hero-grid">
  <div class="rv">
    <div class="eyebrow mono"><em>[${num}]</em> ${esc(label)}</div>
    <h1>${esc(name)}${info.title ? `<span>${esc(info.title)}</span>` : ''}</h1>
    <div class="sub">${subs.map((s) => `<span>${esc(s)}</span>`).join('')}</div>
  </div>
  <div class="rv">
    ${info.info ? `<p class="intro">${inline(info.info)}</p>` : ''}
    <ul class="contacts">
${rows.join('\n')}
    </ul>
  </div>
</div></header>`;
}

function projects(num, label, cls) {
  const text = read('content/projects/personal-projects.md');
  const index = [];
  const items = h2Blocks(text).map((b) => {
    const [title, tagline] = b.title.includes(':') ? [b.title.slice(0, b.title.indexOf(':')), b.title.slice(b.title.indexOf(':') + 1).trim()] : [b.title, ''];
    const body = b.lines.map((l) => l.trim());
    const nonEmpty = body.filter(Boolean);
    const metaLine = nonEmpty[0] && !/^(Source|Tags):|^- /.test(nonEmpty[0]) ? nonEmpty[0] : '';
    const meta = metaLine.split('·').map((s) => s.trim());
    const source = (nonEmpty.find((l) => l.startsWith('Source:')) || '').replace(/^Source:\s*/, '');
    const tags = splitList((nonEmpty.find((l) => l.startsWith('Tags:')) || '').replace(/^Tags:\s*/, ''));
    const bullets = nonEmpty.filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
    const lede = nonEmpty.filter((l) => l !== metaLine && !/^(Source|Tags):|^- /.test(l)).join(' ');
    const [kind, year, stack, ...rest] = meta;
    const metaCells = [['Year', year], ['Stack', stack], ...rest.map((r) => ['How', r])].filter(([, v]) => v);
    const id = 'project-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    index.push({ id, title, tagline, year });
    return `  <article class="proj rv" id="${id}">
    <div>
      <div class="cat mono">${esc(kind || 'Project')}${year ? ` <span>/ ${esc(year)}</span>` : ''}</div>
      <h3>${inline(title)}</h3>
      ${tagline ? `<p class="tagline">${inline(cap(tagline))}</p>` : ''}
      ${lede ? `<p class="lede">${inline(lede)}</p>` : ''}
      <ul class="checks">
${bullets.map((x) => `        <li><div>${inline(x)}</div></li>`).join('\n')}
      </ul>
    </div>
    <div class="panel">
      <div class="meta">${metaCells.map(([k, v]) => `<div><span class="mono">${esc(k)}</span><b>${esc(cap(v))}</b></div>`).join('')}</div>
      ${tags.length ? chips(tags) : ''}
      ${source ? `<a class="btn" href="${esc(source)}">Source on GitHub <b>${linkSvg}</b></a>` : ''}
    </div>
  </article>`;
  });
  return `<section class="${cls}" id="projects"><div class="in">
  <div class="shead rv">
    <div><div class="eyebrow mono"><em>[${num}]</em> ${esc(label)}</div><h2>Built on my own time.</h2></div>
  </div>
  <nav class="jump rv" aria-label="Projects">
${index.map((p, i) => `    <a href="#${p.id}"><span class="mono"><em>${String(i + 1).padStart(2, '0')}</em>${p.year ? esc(p.year) : ''}</span><b>${inline(p.title)}</b><i aria-hidden="true">↓</i></a>`).join('\n')}
  </nav>
  <div class="projects">
${items.join('\n')}
  </div>
</div></section>`;
}

function games(num, label, cls) {
  const text = read('content/projects/released-games.md');
  // Each game is a blank-line-separated block of "Key: value" lines.
  const data = text.split(/\n\s*\n/).map(keyValues).filter((g) => g.product);
  const [iName, iStudio, iTech, iLink, iImg] = ['product', 'studio', 'tech', 'link', 'image'];
  const studios = [...new Set(data.map((r) => r[iStudio]).filter(Boolean))];
  const list = studios.length > 1 ? `${studios.slice(0, -1).join(', ')} and ${studios.at(-1)}` : studios[0];
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cards = data.map((r) => {
    const platforms = splitList(r.platforms || '');
    const tech = splitList(r[iTech] || '');
    const inner = `<div class="vis">${r[iStudio] ? `<span class="pill mono">${esc(r[iStudio])}</span>` : ''}${r[iImg] ? `<img src="${esc(r[iImg])}" alt="${esc(r[iName])}" loading="lazy">` : ''}</div>`
      + `<div class="txt"><div class="hd"><h3>${esc(r[iName])}</h3>${r[iLink] ? linkIcon : ''}</div>`
      + (platforms.length ? `<div class="plat"><span class="mono">Platforms</span><span>${platforms.map(esc).join(' · ')}</span></div>` : '')
      + (tech.length ? chips(tech) : '')
      + `</div>`;
    return r[iLink] ? `    <a class="game rv" id="game-${slug(r[iName])}" href="${esc(r[iLink])}">${inner}</a>` : `    <div class="game rv" id="game-${slug(r[iName])}">${inner}</div>`;
  });
  return `<section class="${cls}" id="games"><div class="in">
  <div class="shead rv">
    <div><div class="eyebrow mono"><em>[${num}]</em> ${esc(label)}</div><h2>Products shipped at scale.</h2></div>
    ${list ? `<p>Games I worked on at ${esc(list)}.</p>` : ''}
  </div>
  <nav class="jump rv" aria-label="Released games">
${data.map((r, i) => `    <a href="#game-${slug(r[iName])}"><span class="mono"><em>${String(i + 1).padStart(2, '0')}</em>${esc(r[iStudio] || '')}</span><b>${esc(r[iName])}</b><i aria-hidden="true">↓</i></a>`).join('\n')}
  </nav>
  <div class="games">
${cards.join('\n')}
  </div>
</div></section>`;
}

function experience(num, label, cls) {
  const text = read('content/experience.md');
  const blocks = h2Blocks(text);
  const jobs = blocks.filter((b) => b.title.toLowerCase() !== 'earlier').map((b) => {
    const [company, ...roleParts] = b.title.split('·').map((s) => s.trim());
    const lines = b.lines.map((l) => l.trim()).filter(Boolean);
    const dates = lines[0] && !lines[0].startsWith('Tags:') ? lines[0] : '';
    const tags = splitList((lines.find((l) => l.startsWith('Tags:')) || '').replace(/^Tags:\s*/, ''));
    const paras = lines.filter((l) => l !== dates && !l.startsWith('Tags:'));
    return `    <article class="job rv">
      <div>${dates ? `<div class="when mono">${esc(shortDates(dates))}</div>` : ''}<h3>${esc(company)}</h3><div class="role">${esc(roleParts.join(' · '))}</div></div>
      <div>${paras.map((p) => `<p>${inline(p)}</p>`).join('')}
      ${tags.length ? chips(tags) : ''}</div>
    </article>`;
  });
  const earlierBlock = blocks.find((b) => b.title.toLowerCase() === 'earlier');
  let earlier = '';
  if (earlierBlock) {
    const items = earlierBlock.lines.map((l) => l.trim()).filter((l) => l.startsWith('- ')).map((l) => {
      const m = l.slice(2).match(/^(.*?)\s*\(([^)]+)\)\s*$/) || [null, l.slice(2), ''];
      const [company, ...role] = m[1].split('·').map((s) => s.trim());
      return { company, role: role.join(' · '), dates: m[2] };
    });
    const years = items.flatMap((i) => i.dates.match(/\d{4}/g) || []).map(Number);
    const span = years.length ? `${Math.min(...years)} – ${Math.max(...years)}` : '';
    earlier = `
  <div class="earlier rv">
    <div>${span ? `<div class="when mono">${span}</div>` : ''}<h3>${esc(earlierBlock.title)}</h3></div>
    <ul>
${items.map((i) => `      <li><span><b>${esc(i.company)}</b>${i.role ? ` · ${esc(i.role)}` : ''}</span><span class="mono">${esc(shortDates(i.dates))}</span></li>`).join('\n')}
    </ul>
  </div>`;
  }
  return `<section class="${cls}" id="experience"><div class="in">
  <div class="shead rv">
    <div><div class="eyebrow mono"><em>[${num}]</em> ${esc(label)}</div><h2>Where I've worked.</h2></div>
  </div>
  <div class="jobs">
${jobs.join('\n')}
  </div>${earlier}
</div></section>`;
}

function skills(num, label, cls) {
  const text = read('content/skills.md');
  const groups = text.split('\n').map((l) => l.match(/^-\s+\*\*(.+?):?\*\*:?\s*(.+)$/)).filter(Boolean)
    .map((m) => ({ name: m[1].replace(/:$/, ''), items: splitList(m[2]) }));
  return `<section class="${cls}" id="skills"><div class="in">
  <div class="shead rv">
    <div><div class="eyebrow mono"><em>[${num}]</em> ${esc(label)}</div><h2>What I work with.</h2></div>
  </div>
  <div class="skills">
${groups.map((g, i) => `    <div class="skill rv"><div class="mono"><em>${String(i + 1).padStart(2, '0')}</em></div><h3>${esc(g.name)}</h3>${chips(g.items)}</div>`).join('\n')}
  </div>
</div></section>`;
}

// ---------- page structure ----------
const SECTIONS = {
  'about me': { id: 'about', nav: 'About', render: about },
  'personal projects': { id: 'projects', nav: 'Projects', render: projects },
  'released games': { id: 'games', nav: 'Games', render: games },
  experience: { id: 'experience', nav: 'Experience', render: experience },
  skills: { id: 'skills', nav: 'Skills', render: skills },
};
const order = read('page-structure.md').split('\n')
  .map((l) => l.match(/^\s*\d+\.\s*(.+?)\s*$/)).filter(Boolean).map((m) => m[1]);
const unknown = order.filter((s) => !SECTIONS[s.toLowerCase()]);
if (unknown.length) {
  console.error(`page-structure.md lists sections this script doesn't know: ${unknown.join(', ')}`);
  process.exit(1);
}
const used = order.map((label) => ({ label, ...SECTIONS[label.toLowerCase()] }));
// Sections alternate dark and light, starting dark after the hero.
let dark = true;
const sectionsHtml = used.map((s, i) => {
  const num = String(i + 1).padStart(2, '0');
  if (s.render === about) return about(num, s.label);
  dark = !dark;
  return s.render(num, s.label, dark ? '' : 'light');
});

const footerLinks = contactEntries.filter((c) => c.href || c.copy)
  .map((c) => c.copy
    ? `      <button class="copy" ${copyAttrs(c.value)}>${esc(c.label)} ${copyIcon}</button>`
    : `      <a href="${esc(c.href)}">${esc(c.label)} ${linkIcon}</a>`).join('\n');

const body = `<nav class="top" aria-label="Main"><div class="in">
  <a class="logo" href="#top"><i>${esc(initials)}</i>${esc(name)}</a>
  <div class="nl">${used.map((s) => `<a href="#${s.id}">${esc(s.nav)}</a>`).join('')}</div>
  <div class="nr">${place ? `<span class="place mono">${esc(place)}</span>` : ''}<button class="tg" id="tg" aria-label="Switch light or dark scheme" title="Light / dark"><span class="m">☀︎</span><span class="s">☾</span></button></div>
</div></nav>

<main id="top">

${sectionsHtml.join('\n\n')}

</main>

<footer class="end"><div class="in">
  <div class="row">
    <a class="logo" href="#top"><i>${esc(initials)}</i>${esc(name)}</a>
    <div class="links">
${footerLinks}
    </div>
  </div>
  <div class="foot mono"><span>© ${new Date().getFullYear()} ${esc(name)}</span>${place ? `<span>${esc(place)}</span>` : ''}<a href="https://i3ur.github.io">i3ur.github.io</a></div>
</div></footer>
`;

const title = `${name}${info.title ? ` · ${info.title}` : ''}`;
const description = [name, info.title, info.subtitle].filter(Boolean).join(' · ');
const html = read('tools/conduit/template.html')
  .replace('{{title}}', esc(title))
  .replace('{{description}}', esc(description))
  .replace('{{body}}', body.replace(/<a ([^>]*?)href="(https?:\/\/[^"]+)"/g, '<a $1href="$2" target="_blank" rel="noopener"'));
// External links (http/https) open in a new tab.
writeFileSync(join(root, OUT), html);
console.log(`Wrote ${OUT}: ${used.map((s) => s.label).join(', ')}`);
