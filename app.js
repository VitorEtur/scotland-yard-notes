'use strict';
{
const $ = id => document.getElementById(id);
const KEY = 'scotland-notes-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const PAWNS = [
  { name: 'Vermelho', c: '#c62e35', on: '#fff', deep: '#4a1218' },
  { name: 'Azul', c: '#2563b8', on: '#fff', deep: '#10294d' },
  { name: 'Verde', c: '#1f8048', on: '#fff', deep: '#0e3822' },
  { name: 'Amarelo', c: '#e7b020', on: '#231a00', deep: '#523c05' },
  { name: 'Preto', c: '#33383b', on: '#fff', deep: '#17191b' },
  { name: 'Branco', c: '#efede8', on: '#1c2022', deep: '#454b50' },
];
// na ordem da caderneta: coluna da esquerda, depois a da direita
const PLACES = [
  ['farmacia', 'Farmácia', 'M9 3h6v4H9zM8 7h8l2 4v10H6V11zM12 12v6M9 15h6'],
  ['banco', 'Banco', 'M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18'],
  ['docas', 'Docas', 'M12 3v18M8 7h8M4 13c0 5 4 8 8 8s8-3 8-8M12 3a1.500 1.500 0 1 0 .1 0'],
  ['hotel', 'Hotel', 'M3 5v15M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-8v6M6.500 9a2 2 0 1 0 .1 0'],
  ['chaveiro', 'Chaveiro', 'M7 7.500a4.500 4.500 0 1 0 .1 0M11.500 12H22M18 12v4M21.500 12v3'],
  ['museu', 'Museu', 'M8 3h8M9 3c0 4-4 5-4 10 0 4 3 6 4 8h6c1-2 4-4 4-8 0-5-4-6-4-10M5.500 11h13'],
  ['charutaria', 'Charutaria', 'M3 9h3v6c0 3 2 5 5 5s5-2 5-5v-3l5-6M3 9h13M9 5c0-2 2-1 2-3'],
  ['parque', 'Parque', 'M12 3a6 6 0 0 1 4 10.500A5 5 0 0 1 12 16a5 5 0 0 1-4-2.500A6 6 0 0 1 12 3zM12 9v12M8 21h8'],
  ['teatro', 'Teatro', 'M4 4h16v7c0 6-4 9-8 10-4-1-8-4-8-10zM8 9h2M14 9h2M8 14c2 3 6 3 8 0'],
  ['bar', 'Bar', 'M5 8h11v13H5zM16 11h4v7h-4M9 12v5M12 12v5M5 8a3 3 0 0 1 4-4 3 3 0 0 1 5 0 2 2 0 0 1 2 4'],
  ['livraria', 'Livraria', 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14'],
  ['penhores', 'Casa de Penhores', 'M12 2v4M5 10h14M12 6v4M5 12a2.500 2.500 0 1 0 .1 0M19 12a2.500 2.500 0 1 0 .1 0M12 16a2.500 2.500 0 1 0 .1 0M12 10v6'],
  ['carruagens', 'Estação de Carruagens', 'M4 5h11v8H4zM15 8h3l3 5h-6M8 13a4 4 0 1 0 .1 0M18 15a3 3 0 1 0 .1 0M7 8h5'],
  ['scotland', 'Scotland Yard', 'M12 2l3 2h5v7c0 5-4 9-8 11-4-2-8-6-8-11V4h5zM12 7.500a3.500 3.500 0 1 0 .1 0'],
].map(([id, name, d]) => ({ id, name, d: d.replace(/\.500/g, '.5') }));
const NO_SEAL = ['chaveiro', 'scotland'];
const LETTERS_ITEM = 'abcdef';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const RESULTS = { win: 'Você acertou', lost: 'Você errou a solução', other: 'Outra pessoa acertou', none: 'Ninguém resolveu', played: 'Já jogado' };

const pawn = p => `<svg viewBox="0 0 60 96" aria-hidden="true"><path d="M30 42c10 0 9 20 17 36 6 2 7 6 7 13H6c0-7 1-11 7-13 8-16 7-36 17-36z" fill="${p.c}" stroke="#fff" stroke-width="2"/><circle cx="30" cy="31" r="14" fill="${p.c}" stroke="#fff" stroke-width="2"/><path d="M15 27q1-19 15-19t15 19q-15-6-30 0z" fill="#8a6a45" stroke="#fff" stroke-width="1.500"/><path d="M15 26q-8 1-10 6 7 1 12-2zM45 26q8 1 10 6-7 1-12-2z" fill="#6b5033" stroke="#fff" stroke-width="1.500"/><path d="M22 9v16M30 8v16M38 9v16" stroke="#6b5033" stroke-width="1.500"/></svg>`.replace(/1\.500/g, '1.5');

const newItem = () => ({ q: '', a: '', parts: [] });
const newSheet = () => ({ no: null, notes: '', places: {}, items: [newItem(), newItem(), newItem()], badge: true, key: true });

let state = { me: null, ready: false, room: null, seats: null, device: '', myName: '', covered: false, voice: 'ela', pass: '', sheet: newSheet(), past: {} };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
if (!state.device) { state.device = randomText(20); save(); }
let room = null, online = false;
const myName = () => state.myName.trim();
const placeOf = id => state.sheet.places[id] || { text: '', none: false, star: false, sealed: false };

function theme() {
  const p = PAWNS[state.me ?? 0], s = document.documentElement.style;
  s.setProperty('--c', p.c); s.setProperty('--on', p.on); s.setProperty('--deep', p.deep);
  document.querySelector('meta[name=theme-color]').content = p.deep;
}

/* ---------- entrada e sala ---------- */
$('cast').innerHTML = PAWNS.map((p, i) => `<button type="button" data-i="${i}" style="--p:${p.c};--po:${p.on}">${pawn(p)}${p.name}<small></small></button>`).join('');
function notice(text) { $('notice').textContent = text; $('notice').hidden = !text; if (text) $('notice').scrollIntoView({ block: 'center' }); }
function paintGo() {
  $('go').disabled = state.me === null || !myName();
  $('go').textContent = !myName() ? 'Digite seu nome' : state.me === null ? 'Escolha seu peão' : 'Começar a investigar';
}
function paintSetup() {
  theme();
  const inRoom = !!state.room;
  $('lobby').hidden = inRoom; $('room').hidden = !inRoom;
  $('who').textContent = inRoom ? 'Escolha seu peão' : 'Ou jogue sem sala: escolha seu peão';
  if (inRoom) { $('roomcode').textContent = state.room; $('status').textContent = online ? 'conectada' : 'conectando…'; }
  if (document.activeElement !== $('myname')) $('myname').value = state.myName;
  for (const b of $('cast').children) {
    const i = +b.dataset.i, mine = i === state.me, taken = inRoom && !mine && !!state.seats[i].id;
    b.setAttribute('aria-pressed', mine);
    b.classList.toggle('taken', taken);
    b.disabled = inRoom && !online;
    b.lastChild.textContent = !inRoom ? '' : mine ? 'Você' : taken ? state.seats[i].name || 'Ocupado' : 'Livre';
  }
  paintGo();
}
$('cast').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = +b.dataset.i;
  notice('');
  if (state.room) {
    if (i === state.me) return;
    if (!myName()) { notice('Digite seu nome antes de escolher o peão.'); return $('myname').focus(); }
    if (state.seats[i].id) {
      $('busytitle').textContent = `O peão ${PAWNS[i].name.toLowerCase()} já é de ${state.seats[i].name || 'outra pessoa'}`;
      $('busy').dataset.i = i;
      return $('busy').showModal();
    }
    if (state.me !== null) room.set(state.me, '', '');
    room.set(i, state.device, myName());
  }
  state.me = i; save(); paintSetup();
});
$('keep').addEventListener('click', () => $('busy').close());
$('free').addEventListener('click', () => {
  const i = +$('busy').dataset.i;
  $('busy').close();
  if (state.room && i !== state.me && online) { room.set(i, '', ''); save(); paintSetup(); }
});
function connect() {
  online = false;
  room = openRoom(state.room, state.seats, () => {
    const before = state.me, mine = state.seats.findIndex(s => s.id === state.device);
    state.me = mine < 0 ? null : mine;
    const lost = before !== null && state.me === null;
    save();
    if (lost && state.ready) { state.ready = false; save(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); show(); }
    else if ($('game').hidden) paintSetup();
    else paintHeader();
    if (lost) {
      const other = state.seats[before], what = `o peão ${PAWNS[before].name.toLowerCase()}`;
      notice(other.id ? `${other.name || 'Outra pessoa'} ficou com ${what}. Escolha outro.` : `Liberaram ${what}. Escolha de novo.`);
    }
  }, ok => { online = ok; if ($('game').hidden) paintSetup(); });
}
function enterRoom(code) {
  if (room) exitRoom();
  Object.assign(state, { room: code, me: null, ready: false, seats: PAWNS.map(() => ({ ...FREE })) });
  save(); notice(''); connect(); show();
}
function exitRoom() {
  if (state.me !== null) room.set(state.me, '', '');
  room.close(); room = null; online = false;
  Object.assign(state, { room: null, seats: null, me: null, ready: false });
  save();
}
const pageUrl = () => location.href.split('#')[0];
const codeFrom = text => (/^[A-Z2-9]{8}$/.exec(text.trim().toUpperCase()) || [])[0];
function followLink() {
  const link = new URLSearchParams(location.hash.slice(1)), code = codeFrom(link.get('sala') || ''), pass = tidy(link.get('chave') || '');
  if (pass) { state.pass = pass; save(); if (state.sheet.no) paintCard(); }
  if (!code && !pass) return;
  history.replaceState(null, '', pageUrl());
  if (code && code !== state.room) enterRoom(code);
}
$('create').addEventListener('click', () => enterRoom(randomText(8)));
$('join').addEventListener('submit', e => {
  e.preventDefault();
  const code = codeFrom($('code').value);
  if (!code) return notice('O código da sala tem 8 letras ou números. Confira e tente de novo.');
  $('code').value = ''; enterRoom(code);
});
$('leave').addEventListener('click', () => { exitRoom(); notice(''); show(); });
$('invite').addEventListener('click', async () => {
  const url = `${pageUrl()}#sala=${state.room}${state.pass ? '&chave=' + state.pass : ''}`;
  try {
    if (navigator.share) await navigator.share({ title: 'Scotland Yard Notes', text: `Entre na sala ${state.room}`, url });
    else { await navigator.clipboard.writeText(url); notice('Link copiado. Mande para a turma.'); }
  } catch (err) { if (err.name !== 'AbortError') notice(`Mande este link: ${url}`); }
});
function shareName() {
  if (myName() && state.room && state.me !== null && state.seats[state.me].name !== myName()) { room.set(state.me, state.device, myName()); save(); }
}
$('myname').addEventListener('input', e => { state.myName = e.target.value; save(); notice(''); paintGo(); });
$('myname').addEventListener('change', shareName);
$('go').addEventListener('click', () => { if (state.me === null || !myName()) return; shareName(); notice(''); state.ready = true; save(); show(); });
$('edit').addEventListener('click', () => { hush(); state.ready = false; save(); show(); });
$('rename').addEventListener('click', () => { $('newname').value = myName(); $('nameask').showModal(); $('newname').select(); });
$('newname').addEventListener('input', () => $('newname').setCustomValidity(''));
$('cancelname').addEventListener('click', () => $('nameask').close());
$('nameform').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('newname').value.trim();
  if (!name) { $('newname').setCustomValidity('Digite seu nome.'); return $('newname').reportValidity(); }
  $('nameask').close();
  state.myName = name; shareName(); save(); paintHeader();
});
window.addEventListener('hashchange', followLink);

/* ---------- desfazer: guarda a caderneta como estava antes de cada mudança ---------- */
let undos = [];
const snap = () => JSON.stringify(state.sheet);
function remember(before, label, target) {
  if (before === snap()) return;
  undos.push({ before, label, target });
  save(); paintUndo();
}
let undoSeen = 0, undoTimer;
// aparece por 5 segundos a cada mudança; some antes se não houver mais o que desfazer
function popUndo(count) {
  if (count === undoSeen) return;
  undoSeen = count;
  clearTimeout(undoTimer);
  $('undo').hidden = !count;
  const away = () => {
    if ($('undo').matches(':focus-visible')) undoTimer = setTimeout(away, 1000);
    else $('undo').hidden = true;
  };
  if (count) undoTimer = setTimeout(away, 5000);
}
function paintUndo() {
  const last = undos[undos.length - 1];
  popUndo(undos.length);
  if (last) $('undowhat').textContent = last.label;
}
let flashTimer;
$('undo').addEventListener('click', () => {
  const last = undos.pop();
  if (!last) return;
  state.sheet = JSON.parse(last.before);
  save(); paint();
  const el = document.querySelector(last.target);
  if (!el) return;
  clearTimeout(flashTimer);
  document.querySelectorAll('[data-flash]').forEach(x => x.removeAttribute('data-flash'));
  el.dataset.flash = '';
  el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  flashTimer = setTimeout(() => el.removeAttribute('data-flash'), 2000);
});

/* ---------- caderneta ---------- */
function paintHeader() {
  $('me').innerHTML = pawn(PAWNS[state.me]);
  $('title').textContent = myName();
  const mates = state.room ? state.seats.filter((s, i) => s.id && i !== state.me).map(s => s.name) : [];
  $('mates').textContent = mates.length ? `Com ${mates.join(', ')}` : `Peão ${PAWNS[state.me].name.toLowerCase()}`;
}
/* o caso contado no app, quando já estiver em cases.js */
const caseData = () => CASES[state.sheet.no];
const bookOf = no => Math.ceil(no / 20);
function fillItems() {
  const c = caseData();
  if (c && state.sheet.items.every(it => !it.q && !it.a && !it.parts.length)) state.sheet.items = c.items.map(q => ({ ...newItem(), q }));
}
function paintStory() {
  const c = caseData(), no = state.sheet.no;
  $('story').hidden = !c; $('nostory').hidden = !no || !!c;
  $('nostory').textContent = `O texto do caso ${no} ainda não está no app. Leia pela cartela.`;
  if (!c) return hush();
  paintVoice(); paintCard();
  $('story').querySelector('summary').textContent = c.title;
  $('storytext').innerHTML = c.story.map(t => `<p>${esc(t)}</p>`).join('') + `<p><b>Descubra:</b></p><ol type="a">${c.items.map(t => `<li>${esc(t)}</li>`).join('')}</ol>`;
}
const hush = () => $('audio').pause();
function paintVoice() {
  const src = `audio/${state.sheet.no}-${state.voice}.mp3?v=2`;
  for (const b of $('voices').children) b.setAttribute('aria-pressed', b.dataset.v === state.voice);
  if ($('audio').getAttribute('src') !== src) { $('audioerr').hidden = true; $('audio').src = src; }
}
$('voices').addEventListener('click', e => {
  const v = e.target.dataset.v;
  if (!v || v === state.voice) return;
  const playing = !$('audio').paused;
  state.voice = v; save(); paintVoice();
  if (playing) $('audio').play().catch(() => {});
});
$('audio').addEventListener('error', () => { $('audioerr').hidden = false; });
$('audio').addEventListener('playing', () => { $('audioerr').hidden = true; });

/* texto original: vem trancado em originals.js e só abre com a chave da turma */
const tidy = t => t.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{4})(?=.)/g, '$1-');
async function openOriginal(no, pass) {
  try {
    const all = Uint8Array.from(atob(ORIGINALS[no]), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('original:' + pass)), 'AES-GCM', false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, key, all.slice(12)));
  } catch { return null; }
}
$('unlock').addEventListener('submit', async e => {
  e.preventDefault();
  const pass = tidy($('pass').value);
  if (!await openOriginal(state.sheet.no, pass)) { $('unlocktip').textContent = 'Essa chave não abriu. Confira as letras e os números.'; return; }
  state.pass = pass; save(); paintCard();
});

/* foto da cartela: fica só neste aparelho */
let view = 'simple', cardUrl = '';
const cards = (mode, run) => new Promise((ok, fail) => {
  const open = indexedDB.open('scotland-notes', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('cards');
  open.onerror = () => fail(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction('cards', mode), req = run(tx.objectStore('cards'));
    tx.oncomplete = () => { open.result.close(); ok(req.result); };
    tx.onerror = tx.onabort = () => { open.result.close(); fail(tx.error); };
  };
});
async function paintCard() {
  const no = state.sheet.no, simple = view === 'simple';
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === view);
  $('simple').hidden = !simple; $('card').hidden = simple;
  if (simple) return;
  const text = ORIGINALS[no] && state.pass ? await openOriginal(no, state.pass) : null;
  let blob;
  try { blob = await cards('readonly', s => s.get(no)); } catch {}
  if (no !== state.sheet.no) return;
  $('original').hidden = !text;
  $('original').innerHTML = text ? text.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join('') : '';
  $('unlock').hidden = !ORIGINALS[no] || !!text;
  $('cardadd').hidden = $('cardtip').hidden = !!text;
  URL.revokeObjectURL(cardUrl); cardUrl = '';
  $('cardimg').hidden = $('carddel').hidden = !blob;
  if (blob) $('cardimg').src = cardUrl = URL.createObjectURL(blob);
  $('cardtip').textContent = blob ? 'Esta foto está só neste celular.' : 'Fotografe a frente da cartela para ler o texto original aqui. A foto fica só neste celular.';
}
$('views').addEventListener('click', e => { if (e.target.dataset.v) { view = e.target.dataset.v; if (view === 'card') hush(); paintCard(); } });
$('cardfile').addEventListener('change', async e => {
  const file = e.target.files[0], no = state.sheet.no;
  e.target.value = '';
  if (!file) return;
  try {
    const img = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .82));
    await cards('readwrite', s => s.put(blob, no));
    await paintCard();
  } catch { $('cardtip').textContent = 'Não consegui guardar essa foto. Tente outra.'; }
});
$('carddel').addEventListener('click', async () => { await cards('readwrite', s => s.delete(state.sheet.no)).catch(() => {}); paintCard(); });
window.addEventListener('pagehide', hush);
function paintTop() {
  const s = state.sheet;
  $('case').textContent = s.no ? `Caso ${s.no}` : 'Escolher caso';
  for (const [id, where] of [['badge', 'na Scotland Yard'], ['key', 'no Chaveiro']]) {
    $(id).setAttribute('aria-pressed', s[id]);
    $(id).querySelector('small').textContent = s[id] ? 'com você' : `usado: recupere ${where}`.replace('usado', id === 'key' ? 'usada' : 'usado');
  }
}
function paintPlaces() {
  let seen = 0;
  $('places').innerHTML = PLACES.map(p => {
    const v = placeOf(p.id), read = v.text.trim() || v.none;
    if (read) seen++;
    return `<button id="place-${p.id}" data-id="${p.id}" class="${read ? 'seen' : ''} ${v.none ? 'none' : ''} ${v.star ? 'star' : ''}"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p.d}"/></svg>${p.name}</b>${v.text.trim() ? `<span>${esc(v.text.trim())}</span>` : ''}${v.none ? '<span>Sem pista</span>' : ''}${v.star ? '<i class="tstar">Importante</i>' : ''}${v.sealed ? '<i class="tseal">Lacrado</i>' : ''}</button>`;
  }).join('');
  $('count').textContent = `${seen} de ${PLACES.length} locais`;
}
const joined = it => it.parts.map(x => x.word.trim() || '?').join(' + ');
function paintItems() {
  $('items').innerHTML = state.sheet.items.map((it, i) => {
    const l = LETTERS_ITEM[i];
    return `<div class="item" id="item-${i}" data-i="${i}"><b>${l})</b>
      <input id="q${i}" data-k="q" value="${esc(it.q)}" maxlength="80" autocomplete="off" aria-label="Pergunta do item ${l}" placeholder="${['Ex.: quem é o culpado', 'Ex.: qual foi a arma', 'Ex.: qual foi o motivo'][i] || 'O que descobrir?'}">
      <input id="a${i}" class="ans" data-k="a" value="${esc(it.a)}" maxlength="120" autocomplete="off" aria-label="Resposta do item ${l}" placeholder="Sua resposta">
      ${it.parts.length ? `<div>${it.parts.map((x, n) => `<div class="part"><b>${ROMAN[n]}</b><input id="h${i}-${n}" data-k="hint" data-n="${n}" value="${esc(x.hint)}" maxlength="80" autocomplete="off" aria-label="Pista da parte ${n + 1}, item ${l}" placeholder="Pista"><input id="w${i}-${n}" data-k="word" data-n="${n}" value="${esc(x.word)}" maxlength="30" autocomplete="off" aria-label="Palavra da parte ${n + 1}, item ${l}" placeholder="Palavra"></div>`).join('')}<p class="joined">${esc(joined(it))}</p></div>` : ''}
      <div class="ridlebar">${it.parts.length
        ? `<button data-do="more" ${it.parts.length < 8 ? '' : 'disabled'}>+ parte</button><button data-do="less">− parte</button>`
        : '<button data-do="start">Montar charada</button>'}${i === state.sheet.items.length - 1 && i > 0 ? '<button data-do="drop">Remover item</button>' : ''}</div></div>`;
  }).join('');
  $('additem').hidden = state.sheet.items.length >= 6;
  paintSolved();
}
function paintSolved() {
  const items = state.sheet.items, n = items.filter(it => it.a.trim()).length;
  $('solved').textContent = `${n} de ${items.length} respondidas`;
  $('ready').hidden = n < items.length;
}
function paint() {
  $('notes').value = state.sheet.notes;
  paintTop(); paintStory(); paintPlaces(); paintItems(); paintUndo();
}
for (const [id, label] of [['badge', 'Distintivo'], ['key', 'Chave mestra']]) $(id).addEventListener('click', () => {
  const before = snap();
  state.sheet[id] = !state.sheet[id];
  remember(before, label, '#' + id); paintTop();
});

// campos de texto: salva a cada letra, e o desfazer volta ao que havia antes de entrar no campo
let typing = null;
$('sheet').addEventListener('focusin', e => { if (e.target.matches('input,textarea')) typing = snap(); });
$('sheet').addEventListener('change', e => {
  if (!typing) return;
  const box = e.target.closest('.item');
  remember(typing, box ? `Item ${LETTERS_ITEM[box.dataset.i]})` : 'Anotações gerais', box ? `#item-${box.dataset.i}` : '#notes');
  typing = snap();
});
$('notes').addEventListener('input', e => { state.sheet.notes = e.target.value; save(); });
$('items').addEventListener('input', e => {
  const box = e.target.closest('.item'), it = state.sheet.items[box.dataset.i], { k, n } = e.target.dataset;
  if (n === undefined) it[k] = e.target.value;
  else { it.parts[n][k] = e.target.value; box.querySelector('.joined').textContent = joined(it); }
  save(); paintSolved();
});
$('items').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = +b.closest('.item').dataset.i, it = state.sheet.items[i], before = snap(), what = b.dataset.do;
  const part = () => ({ hint: '', word: '' });
  if (what === 'start') it.parts = [part(), part()];
  if (what === 'more') it.parts.push(part());
  if (what === 'less') { it.parts.pop(); if (it.parts.length === 1 && !it.parts[0].hint && !it.parts[0].word) it.parts = []; }
  if (what === 'drop') state.sheet.items.pop();
  remember(before, what === 'drop' ? `Item ${LETTERS_ITEM[i]}) removido` : `Charada do item ${LETTERS_ITEM[i]})`, `#item-${i}`);
  paintItems();
  ($('item-' + i)?.querySelector(`[data-do="${what === 'start' ? 'more' : what}"]`) || $('additem')).focus({ preventScroll: true });
});
$('additem').addEventListener('click', () => {
  const before = snap(), i = state.sheet.items.push(newItem()) - 1;
  remember(before, `Item ${LETTERS_ITEM[i]}) adicionado`, '#additem');
  paintItems(); $('q' + i).focus();
});

/* ---------- pista de um local ---------- */
let openId = null, openBefore, clock, endAt;
function paintFlags() {
  const v = placeOf(openId);
  for (const b of $('flags').children) b.setAttribute('aria-pressed', v[b.dataset.f]);
}
function setPlace(change) { state.sheet.places[openId] = { ...placeOf(openId), ...change }; save(); }
function resetTimer() {
  clearInterval(clock); clock = null;
  $('timer').className = ''; $('timer').style.setProperty('--left', '0%');
  $('timer').textContent = 'Contar 60 segundos';
}
$('places').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  openId = b.dataset.id; openBefore = snap();
  const noSeal = NO_SEAL.includes(openId);
  $('placename').textContent = PLACES.find(p => p.id === openId).name;
  $('clue').value = placeOf(openId).text;
  $('flags').querySelector('[data-f=sealed]').hidden = noSeal;
  $('placetip').textContent = openId === 'chaveiro' ? 'Aqui você recupera a chave mestra. Este local não pode ser lacrado.'
    : openId === 'scotland' ? 'Aqui você recupera o distintivo. Este local não pode ser lacrado.'
    : openId === 'carruagens' ? 'Depois de ler, na próxima vez vá a qualquer local sem jogar o dado.'
    : ['parque', 'museu', 'hotel'].includes(openId) ? 'Tem duas entradas: o distintivo fecha só uma.' : '';
  const c = caseData();
  $('cluenumber').hidden = !c;
  if (c) $('cluenumber').innerHTML = `Procure a pista <b>${c.clues[openId]}</b> no Livro ${bookOf(state.sheet.no)}`;
  resetTimer(); paintFlags(); $('place').showModal();
});
$('clue').addEventListener('input', e => setPlace(e.target.value.trim() ? { text: e.target.value, none: false } : { text: e.target.value }));
$('clue').addEventListener('input', paintFlags);
$('flags').addEventListener('click', e => {
  const f = e.target.closest('button')?.dataset.f;
  if (f) { setPlace({ [f]: !placeOf(openId)[f] }); paintFlags(); }
});
$('timer').addEventListener('click', () => {
  if (clock) return resetTimer();
  resetTimer();
  endAt = Date.now() + 60000;
  const tick = () => {
    const left = Math.max(0, endAt - Date.now());
    $('timer').style.setProperty('--left', left / 600 + '%');
    $('timer').textContent = `${Math.ceil(left / 1000)} s (toque para parar)`;
    if (left) return;
    clearInterval(clock); clock = null;
    $('timer').className = 'over'; $('timer').textContent = 'Tempo! Feche o livro.';
    navigator.vibrate?.([300, 120, 300]);
  };
  clock = setInterval(tick, 200); tick();
});
$('placeok').addEventListener('click', () => $('place').close());
$('place').addEventListener('close', () => {
  resetTimer();
  remember(openBefore, PLACES.find(p => p.id === openId).name, '#place-' + openId);
  paintPlaces();
  $('place-' + openId).focus({ preventScroll: true });
});

/* ---------- casos ---------- */
let picked = null;
function summary(s) {
  const lines = s.items.map((it, i) => it.q || it.a ? `<p><b>${LETTERS_ITEM[i]}) ${esc(it.q)}</b> ${esc(it.a)}</p>` : '');
  const clues = PLACES.map(p => s.places[p.id]?.text?.trim() ? `<p><b>${p.name}:</b> ${esc(s.places[p.id].text.trim())}</p>` : '');
  const text = lines.join('') + (s.notes.trim() ? `<p><b>Anotações:</b> ${esc(s.notes.trim())}</p>` : '') + clues.join('');
  return text ? `<details><summary>Ver minhas anotações</summary>${text}</details>` : '';
}
function paintCases() {
  $('caselist').innerHTML = [0, 1, 2].map(b => `<h3>Livro ${b + 1}</h3><div>${Array.from({ length: 20 }, (_, k) => {
    const n = b * 20 + k + 1, old = state.past[n];
    return `<button data-n="${n}" aria-pressed="${n === picked}" aria-label="Caso ${n}${old ? ', ' + RESULTS[old.result].toLowerCase() : ''}" class="${old ? 'done ' + old.result : ''} ${n === state.sheet.no ? 'now' : ''}">${n}</button>`;
  }).join('')}</div>`).join('');
  $('casebox').hidden = !picked;
  if (!picked) return;
  const old = state.past[picked], now = picked === state.sheet.no;
  $('casename').textContent = `Caso ${picked}${CASES[picked] ? ': ' + CASES[picked].title : ''}${now ? ' (em jogo)' : ''}`;
  $('caseinfo').innerHTML = old ? `<p>${RESULTS[old.result]}.</p>${old.sheet ? summary(old.sheet) : ''}` : `<p>Ainda não jogado${CASES[picked] ? '' : '. O texto deste caso ainda não está no app'}.</p>`;
  $('usecase').hidden = now;
  $('usecase').textContent = old ? 'Jogar de novo' : 'Jogar este caso';
  $('markcase').hidden = now || !!old?.sheet;
  $('markcase').textContent = old ? 'Desmarcar como já jogado' : 'Já jogamos este';
}
$('case').addEventListener('click', () => { picked = state.sheet.no; paintCases(); $('cases').showModal(); $('cases').scrollTop = 0; });
$('caselist').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  picked = +b.dataset.n; paintCases();
  $('caselist').querySelector(`[data-n="${picked}"]`).focus({ preventScroll: true });
  $('casebox').scrollIntoView({ block: 'nearest' });
});
$('usecase').addEventListener('click', () => {
  const before = snap();
  const was = caseData();
  state.sheet.no = picked;
  // troca as perguntas do caso anterior se ainda não houver nenhuma resposta
  if (was && state.sheet.items.every((it, i) => !it.a && !it.parts.length && it.q === (was.items[i] ?? ''))) state.sheet.items = newSheet().items;
  fillItems(); hush(); $('story').open = true;
  $('cases').close(); remember(before, 'Número do caso', '#case'); paint(); scrollTo(0, 0);
});
$('markcase').addEventListener('click', () => {
  if (state.past[picked]) delete state.past[picked]; else state.past[picked] = { result: 'played', sheet: null };
  save(); paintCases();
});
$('closecases').addEventListener('click', () => $('cases').close());
$('finish').addEventListener('click', () => {
  const no = state.sheet.no;
  $('endtext').textContent = no ? `Como terminou o caso ${no}? As anotações vão para o histórico e a caderneta fica em branco.`
    : 'Escolha o número do caso no topo da página para guardar no histórico.';
  $('end').querySelectorAll('[data-r]').forEach(b => { b.hidden = !no; });
  $('end').showModal();
});
function clearSheet() { hush(); state.sheet = newSheet(); undos = []; save(); $('end').close(); paint(); scrollTo(0, 0); }
$('end').addEventListener('click', e => {
  const r = e.target.dataset?.r;
  if (!r) return;
  state.past[state.sheet.no] = { result: r, sheet: state.sheet };
  clearSheet();
});
$('discard').addEventListener('click', clearSheet);
$('keepgoing').addEventListener('click', () => $('end').close());

/* ---------- esconder, regras, novidades ---------- */
function cover(on) {
  if (on) hush();
  state.covered = on; save();
  $('cover').hidden = !on;
  $('game').inert = $('setup').inert = on;
  document.documentElement.classList.toggle('covered', on);
  if (on) $('coverpawn').innerHTML = pawn(PAWNS[state.me ?? 0]);
}
$('hide').addEventListener('click', () => { cover(true); $('unhide').focus(); });
$('unhide').addEventListener('click', () => { cover(false); $('hide').focus({ preventScroll: true }); });
$('rules').addEventListener('click', () => $('help').showModal());
$('closehelp').addEventListener('click', () => $('help').close());
$('newslist').innerHTML = CHANGELOG.map(([v, title, items], i) =>
  `<h3>${v} ${title}${i ? '' : ' (versão atual)'}</h3><ul>${items.map(t => `<li>${t}</li>`).join('')}</ul>`).join('');
for (const b of document.querySelectorAll('.version')) {
  b.textContent = `Versão ${CHANGELOG[0][0]}: ver novidades`;
  b.addEventListener('click', () => $('news').showModal());
}
$('closenews').addEventListener('click', () => $('news').close());

function show() {
  const playing = state.ready && state.me !== null && !!myName();
  $('setup').hidden = playing; $('game').hidden = !playing;
  scrollTo(0, 0);
  if (!playing) return paintSetup();
  theme(); paintHeader(); paint();
}
fillItems();
if (state.covered) cover(true);
if (state.room) connect();
show();
followLink();
}
