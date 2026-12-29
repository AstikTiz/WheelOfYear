/* ============================================================
   Фамильяры Колеса года — версия 3 (бета).

   Что нового против версии 1–2:
   - один фамильяр — восемь форм: зрелая и юная, по четыре сезона;
   - данные, а не код: чтобы добавить формы, правится только FAMILIARS;
   - «книга фамильяров»: все шесть видны сразу, невстреченные — тенью;
   - бета-кнопки: выбрать любого, посмотреть формы, вылупление,
     быстрый цикл развития (яйцо → юный → взрослый, все сезоны).

   Бета-панель (кнопка β) включается сама только в тестовой сборке
   приложения; в релизе её нет, фамильяр приходит на праздники как раньше.
   ============================================================ */
(function () {
  'use strict';

  /* Бета-панель живёт только в тестовой (debug) сборке приложения.
     В релизном APK window.Koleso.isBeta() вернёт false — кнопки β нет.
     В браузере её можно открыть адресом ?fam=beta. */
  var BETA = (window.Koleso && typeof window.Koleso.isBeta === 'function' && window.Koleso.isBeta())
    || location.search.indexOf('fam=beta') !== -1;

  var KEY = 'woy-familiar';
  var ADULT_AFTER_DAYS = 10;
  var APPEAR_CHANCE = 0.4;
  var SHOW_SECONDS = 14;
  var EGG_FALLBACK = 'images/familiar-egg.png';

  var SEASONS = ['winter', 'spring', 'summer', 'autumn'];
  var SEASON_RU = { winter: 'зима', spring: 'весна', summer: 'лето', autumn: 'осень' };
  var S_NAMES = ['Имболк', 'Остара', 'Белтайн', 'Лита', 'Лугнасад', 'Мабон', 'Самхейн', 'Йоль'];
  var S_MD = [[2, 2], [3, 20], [5, 1], [6, 21], [8, 1], [9, 22], [10, 31], [12, 21]];
  var GIFTS = ['первую подснежную веточку', 'каплю первого мёда', 'ленту цвета пламени',
    'солнечный камешек', 'колосок с жатвы', 'виноградину урожая', 'гребень из воска свечи',
    'веточку омелы'];

  /* ---------- данные фамильяров ----------
     adult/young: сезон → файл. Пустая строка или null = формы ещё нет,
     в книге она стоит тёмной клеткой, в приложении не показывается. */

  var FAMILIARS = {
    cat: {
      title: 'кот', epithet: 'Вечерник',
      egg: EGG_FALLBACK,
      hatchVideo: 'images/cat/cat_hatch.webm',
      born: 'images/cat/cat-born.png',
      portrait: 'images/familiar-portrait.jpg',
      adult: { winter: 'images/cat/cat-winter.png', spring: 'images/cat/cat-spring.png',
               summer: 'images/cat/cat-summer.png', autumn: 'images/cat/cat-autumn.png' },
      young: { winter: 'images/cat/cat-young-winter.png', spring: 'images/cat/cat-young-spring.png',
               summer: 'images/cat/cat-young-summer.png', autumn: 'images/cat/cat-young-autumn.png' },
      own: ['Я крался за зайцем. Зачем — не спрашивайте. Коты так не объясняют.',
            'Ночью я ходил по краю мира. Край оказался мягким, как мох.']
    },
    raven: {
      title: 'ворон', epithet: 'Железнокрыл',
      egg: EGG_FALLBACK,
      hatchVideo: 'images/raven/raven_hatch.webm',
      born: 'images/raven/raven-born.png',
      portrait: 'images/raven/raven-portrait.jpg',
      adult: { winter: 'images/raven/raven-winter.png', spring: 'images/raven/raven-spring.png',
               summer: 'images/raven/raven-summer.png', autumn: 'images/raven/raven-autumn.png' },
      young: { winter: 'images/raven/raven-young-winter.png', spring: 'images/raven/raven-young-spring.png',
               summer: 'images/raven/raven-young-summer.png', autumn: 'images/raven/raven-young-autumn.png' },
      own: ['Я помню место, где лежит блестящее. Все вороны помнят. Это наше дело.',
            'С высоты дуба ваш год выглядит почти круглым. Почти.']
    },
    snake: {
      title: 'змея', epithet: 'Гладкая',
      egg: EGG_FALLBACK,
      hatchVideo: 'images/snake/snake_hatch.webm',
      born: null,
      portrait: 'images/snake/snake-portrait.jpg',
      adult: { winter: 'images/snake/snake-winter.png', spring: 'images/snake/snake-spring.png',
               summer: 'images/snake/snake-summer.png', autumn: 'images/snake/snake-autumn.png' },
      young: { winter: 'images/snake/snake-young-winter.png', spring: 'images/snake/snake-young-spring.png',
               summer: 'images/snake/snake-young-summer.png', autumn: 'images/snake/snake-young-autumn.png' },
      own: ['Я сбросила кожу у тёплого камня. Старую оставьте на алтаре — пригодится.',
            'Языком я пробую не ветер, а сам воздух. Сегодня он сладковатый.']
    },
    listven: {
      title: 'кролик', epithet: 'Листвень',
      egg: 'images/listven/listven-egg.png',
      hatchVideo: 'images/listven/listven_hatch.webm',
      hatchPng: 'images/listven/listven-hatch.png',
      born: 'images/listven/listven-hatch.png',
      portrait: 'images/listven/listven-portrait.jpg',
      adult: { winter: 'images/listven/listven-winter.png', spring: 'images/listven/listven-spring.png',
               summer: 'images/listven/listven-summer.png', autumn: 'images/listven/listven-autumn.png' },
      young: { winter: 'images/listven/listven-young-winter.png', spring: 'images/listven/listven-young-spring.png',
               summer: 'images/listven/listven-young-summer.png', autumn: 'images/listven/listven-young-autumn.png' },
      own: ['Я сегодня перепрыгнул три пня подряд. Три! Не верите — проверьте мох.',
            'Ушами я слышу, как растёт трава. Хрусть-хрусть. Нетерпеливо.']
    },
    dreven: {
      title: 'древень', epithet: 'Корнехват',
      egg: EGG_FALLBACK,
      hatchVideo: 'images/dreven/dreven_hatch2.webm',
      born: 'images/dreven/dreven-born.png',
      portrait: 'images/dreven/dreven-portrait.jpg',
      adult: { winter: 'images/dreven/dreven-winter.png', spring: 'images/dreven/dreven-spring.png',
               summer: 'images/dreven/dreven-summer.png', autumn: 'images/dreven/dreven-autumn.png' },
      young: { winter: 'images/dreven/dreven-young-winter.png', spring: 'images/dreven/dreven-young-spring.png',
               summer: 'images/dreven/dreven-young-summer.png', autumn: 'images/dreven/dreven-young-autumn.png' },
      own: ['Мой мох сегодня гуще вчерашнего. Это хороший знак для ваших замыслов.',
            'Я стоял неподвижно семь дней. Мимо прошли олень, две сныти и ваша мысль.']
    },
    owl: {
      title: 'сова', epithet: 'Полуночница',
      egg: EGG_FALLBACK,
      hatchVideo: 'images/owl/owl_hatch2.webm',
      born: 'images/owl/owl-born.png',
      portrait: 'images/owl/owl-portrait.jpg',
      adult: { winter: 'images/owl/owl-winter.png', spring: 'images/owl/owl-spring.png',
               summer: 'images/owl/owl-summer.png', autumn: 'images/owl/owl-autumn.png' },
      young: { winter: 'images/owl/owl-young-winter.png', spring: 'images/owl/owl-young-spring.png',
               summer: 'images/owl/owl-young-summer.png', autumn: 'images/owl/owl-young-autumn.png' },
      own: ['Я видела вещие сны. За себя и за вас — пока вы спали.',
            'Глаз у меня два, а видится семью. Особенно то, что вы откладываете.']
    }
  };

  var ORDER = ['cat', 'raven', 'snake', 'listven', 'dreven', 'owl'];

  /* ---------- фразы ---------- */

  var PHRASES = {
    winter: ['Зима держит землю, но не нас, да?', 'Погладьте — лапы замёрзли.', 'Сегодня хорошо помолчать у огня. Вместе.',
      'Я принюхался: весна где-то уже заварилась.', 'Не гоняйтесь за мной по снегу, догоню сам.'],
    spring: ['Трава пробивается — значит, и ваши планы пробьются.', 'Понюхайте ветер. Пахнет началом.', 'Я выкопал вам место под новое намерение.',
      'Клевер сегодня особенно честный.', 'Бегите со мной до той яблони. Ну или просто допишите заметку.'],
    summer: ['День длинный — успеется всё.', 'Я весь день лежал на тёплом камне. Советую.', 'Солнце не спрашивает разрешения. И вы не спрашивайте.',
      'Трава по колено — пора делать шаг.', 'Сегодня лень — это тоже ритуал.'],
    autumn: ['Лист падает не потому что слабый, а потому что пора.', 'Я спрятал жёлудь. Найдёте — загадаете желание.',
      'Ветер перебирает страницы гримуара сам.', 'Урожай снимают медленно. И день заканчивайте медленно.', 'Соберите сегодня что-то одно. Одно — уже урожай.'],
    lonely: ['Вы меня совсем бросили. Ладно, я всё равно скучал.', 'Сколько дней! Я тут один грел яйцо… то есть камни.',
      'Вернитесь почаще — я от этого расту, правда.'],
    gift: ['Держите, принёс: {gift}. С праздником!', 'Это вам. {gift} — я сам нашёл.', 'Праздник же! Ловите: {gift}.']
  };

  /* ---------- хранилище ---------- */

  function storeRead() {
    if (window.Koleso && window.Koleso.loadFamiliar) {
      try { return window.Koleso.loadFamiliar() || ''; } catch (e) {}
    }
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }
  function storeWrite(json) {
    if (window.Koleso && window.Koleso.saveFamiliar) {
      try { window.Koleso.saveFamiliar(json); return; } catch (e) {}
    }
    try { localStorage.setItem(KEY, json); } catch (e) {}
  }

  var state = null;

  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function freshState() {
    return { v: 3, chosen: null, name: null, stage: 'adult', born: todayKey(),
             activeDays: 0, lastVisit: '', opens: 0, taps: 0, items: [], lastPhrase: -1 };
  }
  function migrate(s) {
    if (!s) return freshState();
    if (s.v === 3) return s;
    var n = freshState();
    if (s.v === 2) {
      var ch = s.chosen === 'rabbit' ? 'listven' : s.chosen;
      n.chosen = FAMILIARS[ch] ? ch : null;
      n.stage = 'adult';
      n.name = s.name || null;
      n.items = Array.isArray(s.items) ? s.items : [];
    } else if (s.v === 1) {
      n.chosen = 'cat';
      n.stage = s.stage === 'egg' ? 'egg' : (s.stage === 'young' ? 'young' : 'adult');
      n.born = s.born || todayKey();
      n.taps = s.taps || 0;
      n.items = Array.isArray(s.items) ? s.items : [];
    }
    if (n.chosen && !FAMILIARS[n.chosen]) n.chosen = null;
    return n;
  }
  function load() {
    var raw = storeRead();
    if (raw) { try { var s = JSON.parse(raw); return migrate(s); } catch (e) {} }
    return freshState();
  }
  function save() { storeWrite(JSON.stringify(state)); }

  /* ---------- даты, сезон, саббат ---------- */

  function dayOfYearSafe(y, m, d) {
    if (typeof dayOfYear === 'function') return dayOfYear(y, m, d);
    return Math.floor((new Date(y, m - 1, d) - new Date(y, 0, 0)) / 864e5);
  }
  function realSeason() {
    var m = new Date().getMonth() + 1;
    if (typeof hemisphere === 'function' && hemisphere() === 'south') m = ((m + 5) % 12) + 1;
    if (m === 12 || m <= 2) return 'winter';
    if (m <= 5)  return 'spring';
    if (m <= 8)  return 'summer';
    return 'autumn';
  }
  function nextSabbat() {
    var now = new Date(), y = now.getFullYear();
    var south = typeof hemisphere === 'function' && hemisphere() === 'south';
    var doy = dayOfYearSafe(y, now.getMonth() + 1, now.getDate());
    var yl = dayOfYearSafe(y, 12, 31), half = Math.floor(yl / 2);
    function cand(year) {
      var len = dayOfYearSafe(year, 12, 31), out = [];
      for (var i = 0; i < 8; i++) {
        var d = dayOfYearSafe(year, S_MD[i][0], S_MD[i][1]);
        if (south) { d += half; if (d > len) d -= len; }
        out.push(d);
      }
      return out;
    }
    var c = cand(y), best = -1, bd = 1e9;
    for (var i = 0; i < 8; i++) { var diff = c[i] - doy; if (diff >= 0 && diff < bd) { bd = diff; best = i; } }
    if (best < 0) { var cn = cand(y + 1); for (i = 0; i < 8; i++) if (cn[i] < bd) { bd = cn[i]; best = i; } bd = yl - doy + bd; }
    return [best, bd];
  }
  function daysBetween(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function rng(seedStr) {
    var h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }

  /* ---------- выбор спрайта ---------- */

  function ownForms(f, stage) { return (f && f[stage]) ? f[stage] : {}; }

  function formExact(f, stage, season) {
    if (!f) return null;
    // в бете яйцо можно посмотреть даже там, где своего файла нет
    if (stage === 'egg') return f.egg || (BETA ? EGG_FALLBACK : null);
    return ownForms(f, stage)[season] || null;
  }
  // для живого фамильяра: нет нужного сезона — берём любой этой стадии,
  // нет стадии вовсе — берём взрослую.
  function formFor(f, stage, season) {
    if (!f) return null;
    if (stage === 'egg') return f.egg || (BETA ? EGG_FALLBACK : null);
    var g = ownForms(f, stage);
    if (g[season]) return g[season];
    var i, s;
    for (i = 0; i < SEASONS.length; i++) { s = SEASONS[i]; if (g[s]) return g[s]; }
    if (stage === 'young') {
      g = ownForms(f, 'adult');
      if (g[season]) return g[season];
      for (i = 0; i < SEASONS.length; i++) { s = SEASONS[i]; if (g[s]) return g[s]; }
    }
    return null;
  }
  // для плитки берём форму с прозрачным фоном, а не портрет:
  // портрет — фотография в рамке, под тенью он превращается в чёрный квадрат.
  function thumb(f) {
    if (!f) return null;
    var a = ownForms(f, 'adult'), y = ownForms(f, 'young');
    var order = [['summer', a], ['autumn', a], ['winter', a], ['spring', a],
                 ['summer', y], ['autumn', y], ['winter', y], ['spring', y]];
    for (var i = 0; i < order.length; i++) if (order[i][1][order[i][0]]) return order[i][1][order[i][0]];
    return f.portrait || null;
  }
  function formsCount(f) {
    if (!f) return 0;
    return SEASONS.filter(function (s) { return !!ownForms(f, 'adult')[s]; }).length +
           SEASONS.filter(function (s) { return !!ownForms(f, 'young')[s]; }).length;
  }

  /* ---------- интерфейс ---------- */

  var ui = null, hideTimer = null;

  function buildUI() {
    if (document.getElementById('fam')) return;
    var style = document.createElement('style');
    style.textContent = [
      '#fam{position:fixed;right:14px;bottom:64px;z-index:60;width:84px;',
      '  user-select:none;-webkit-user-select:none;touch-action:manipulation}',
      '#fam img{display:block;width:100%;height:auto;cursor:pointer;',
      '  filter:drop-shadow(0 6px 8px rgba(0,0,0,.45));transform-origin:50% 90%}',
      '#fam video{display:block;width:100%;height:auto;pointer-events:none;',
      '  filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}',
      '#fam.walk img{animation:fam-bob 2.2s ease-in-out infinite}',
      '#fam.wobble img{animation:fam-wobble .45s ease}',
      '#fam-bubble{position:absolute;right:calc(100% + 10px);bottom:70%;width:190px;',
      '  background:rgba(255,250,235,.94);border:1px solid rgba(168,118,43,.45);border-radius:8px;',
      '  padding:9px 11px;font-size:13px;line-height:1.45;color:var(--ink,#33241a);',
      '  box-shadow:0 6px 16px rgba(0,0,0,.35);opacity:0;transform:translateY(6px);',
      '  transition:opacity .35s ease,transform .35s ease;pointer-events:none}',
      ':root[data-theme="dark"] #fam-bubble{background:rgba(28,40,32,.96);border-color:rgba(180,205,170,.3)}',
      '#fam-bubble.on{opacity:1;transform:none;pointer-events:auto}',
      '#fam-bubble:after{content:"";position:absolute;right:-6px;bottom:14px;width:10px;height:10px;',
      '  background:inherit;border-top:1px solid rgba(168,118,43,.45);border-right:1px solid rgba(168,118,43,.45);transform:rotate(45deg)}',
      '#fam-in{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);',
      '  font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(80,55,25,0);',
      '  transition:color .3s;white-space:nowrap}',
      '#fam:hover #fam-in{color:var(--ochre,#a8762b)}',
      '#fam-choice{display:flex;gap:6px;margin-top:7px}',
      '#fam-choice button{font:inherit;font-size:11.5px;padding:5px 9px;border-radius:999px;cursor:pointer;',
      '  border:1px solid rgba(168,118,43,.5);background:transparent;color:inherit}',
      '#fam-choice button[data-yes]{background:var(--red,#7b2c1d);color:#fdf3dd;border-color:transparent}',
      '@keyframes fam-bob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-7px) rotate(1.5deg)}}',
      '@keyframes fam-wobble{0%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(7deg)}100%{transform:rotate(0)}}',

      /* кнопка беты */
      '#fam-beta-btn{position:fixed;left:12px;top:12px;z-index:80;width:34px;height:34px;border-radius:50%;',
      '  border:1px solid rgba(168,118,43,.5);background:rgba(255,250,235,.8);color:#7b2c1d;',
      '  font:inherit;font-size:15px;line-height:1;cursor:pointer;padding:0}',
      ':root[data-theme="dark"] #fam-beta-btn{background:rgba(40,55,45,.9);color:#e6d8b8;border-color:rgba(180,205,170,.3)}',

      /* книга фамильяров */
      '#fam-book{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;',
      '  background:rgba(8,12,9,.72);padding:12px}',
      '#fam-book.on{display:flex}',
      '#fam-book .sheet{width:min(96vw,430px);max-height:94vh;overflow:auto;border-radius:14px;',
      '  background:var(--paper,#fdf3dd);border:1px solid rgba(168,118,43,.5);',
      '  box-shadow:0 18px 48px rgba(0,0,0,.6);padding:14px 14px 16px;color:var(--ink,#33241a)}',
      ':root[data-theme="dark"] #fam-book .sheet{background:#1c2820;border-color:rgba(180,205,170,.3);color:#e6ddcd}',
      '#fam-book .bh{display:flex;align-items:center;gap:8px;margin-bottom:4px}',
      '#fam-book .bh h3{margin:0;font-size:16px;letter-spacing:.05em;font-weight:600}',
      '#fam-book .beta-tag{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;',
      '  padding:2px 6px;border-radius:999px;border:1px solid rgba(168,118,43,.5);color:var(--ochre,#a8762b)}',
      '#fam-book .bx{margin-left:auto;border:0;background:transparent;font:inherit;font-size:20px;',
      '  line-height:1;cursor:pointer;color:inherit;padding:0 4px}',
      '#fam-book .hint{font-size:11px;opacity:.7;margin:0 0 10px}',
      '#fam-book .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '#fam-book .tile{position:relative;border:1px solid rgba(168,118,43,.35);border-radius:10px;',
      '  background:rgba(120,90,50,.06);padding:6px 4px 5px;cursor:pointer;font:inherit;color:inherit;',
      '  text-align:center;min-height:96px;display:flex;flex-direction:column;align-items:center;gap:2px}',
      '#fam-book .tile.on{border-color:var(--red,#7b2c1d);box-shadow:0 0 0 1px var(--red,#7b2c1d) inset}',
      '#fam-book .tile img{width:58px;height:58px;object-fit:contain;display:block}',
      '#fam-book .tile img.shadow{filter:brightness(0) opacity(.5)}',
      ':root[data-theme="dark"] #fam-book .tile img.shadow{filter:brightness(0) invert(.6) opacity(.55)}',
      '#fam-book .tile .noimg{width:52px;height:52px;border-radius:50%;background:rgba(40,30,20,.35);',
      '  display:flex;align-items:center;justify-content:center;font-size:18px;opacity:.5}',
      '#fam-book .tile .t{font-size:10.5px;line-height:1.15}',
      '#fam-book .tile .c{font-size:9px;letter-spacing:.08em;opacity:.65}',
      '#fam-book .detail{margin-top:12px;border-top:1px solid rgba(168,118,43,.3);padding-top:10px}',
      '#fam-book .prev{float:right;width:96px;height:120px;border-radius:8px;background:rgba(120,90,50,.08);',
      '  display:flex;align-items:center;justify-content:center;overflow:hidden;margin:0 0 6px 10px}',
      '#fam-book .prev img, #fam-book .prev video{max-width:100%;max-height:100%;object-fit:contain}',
      '#fam-book .prev .miss{font-size:10px;opacity:.55;text-align:center;padding:4px}',
      '#fam-book .dname{font-size:13px;font-weight:600;margin:0 0 2px}',
      '#fam-book .dsub{font-size:10.5px;opacity:.65;margin:0 0 8px;clear:none}',
      '#fam-book .btns{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
      '#fam-book .btns button{font:inherit;font-size:11.5px;padding:5px 10px;border-radius:999px;cursor:pointer;',
      '  border:1px solid rgba(168,118,43,.45);background:transparent;color:inherit}',
      '#fam-book .btns button.on{background:var(--red,#7b2c1d);color:#fdf3dd;border-color:transparent}',
      '#fam-book .btns button[data-pick]{background:var(--ochre,#a8762b);color:#fff8e8;border-color:transparent}',
      '#fam-book .forms{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:4px}',
      '#fam-book .fcell{border:1px dashed rgba(168,118,43,.3);border-radius:7px;height:54px;',
      '  display:flex;align-items:center;justify-content:center;flex-direction:column;overflow:hidden;position:relative}',
      '#fam-book .fcell img{max-width:100%;max-height:46px;object-fit:contain}',
      '#fam-book .fcell.empty{background:rgba(40,30,20,.07)}',
      '#fam-book .fcell.empty:after{content:"—";opacity:.35;font-size:12px}',
      '#fam-book .flab{font-size:9px;letter-spacing:.06em;opacity:.6;margin:6px 0 2px;text-transform:uppercase}',
      '#fam-book .note{font-size:10px;opacity:.6;margin-top:8px;line-height:1.4}'
    ].join('\n');
    document.head.appendChild(style);

    ui = document.createElement('div');
    ui.id = 'fam';
    ui.style.display = 'none';
    ui.innerHTML = '<div id="fam-bubble"></div><img id="fam-img" alt="фамильяр"><div id="fam-in"></div>';
    document.body.appendChild(ui);
    ui.querySelector('img').addEventListener('click', onTap);

    if (BETA) {
      var b = document.createElement('button');
      b.id = 'fam-beta-btn';
      b.type = 'button';
      b.title = 'Фамильяры · бета';
      b.textContent = 'β';
      b.addEventListener('click', openBook);
      document.body.appendChild(b);

      var book = document.createElement('div');
      book.id = 'fam-book';
      book.innerHTML = '<div class="sheet">' +
        '<div class="bh"><h3>Фамильяры</h3><span class="beta-tag">бета</span>' +
          '<button class="bx" type="button" aria-label="Закрыть">×</button></div>' +
        '<p class="hint">Серые — тень: фамильяр ещё не встречен. Цветной — уже ваш.</p>' +
        '<div class="grid" id="fam-grid"></div>' +
        '<div class="detail" id="fam-detail"></div>' +
        '<div class="note">Кнопки β и весь этот блок — только на время проверки. ' +
          'В релизной сборке этой кнопки нет.</div>' +
      '</div>';
      document.body.appendChild(book);
      book.querySelector('.bx').addEventListener('click', closeBook);
      book.addEventListener('click', function (e) { if (e.target === book) closeBook(); });
    }
  }

  function show() { ui.classList.add('walk'); ui.style.display = ''; }
  function hideSoon(sec) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      ui.style.display = 'none';
      var b = document.getElementById('fam-bubble'); if (b) b.classList.remove('on');
      save();
    }, (sec || SHOW_SECONDS) * 1000);
  }
  function say(text, sticky) {
    var b = document.getElementById('fam-bubble');
    b.textContent = text;
    b.classList.add('on');
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove('on'); }, (sticky ? 8 : 6) * 1000);
  }
  function sayHTML(html, sticky) {
    var b = document.getElementById('fam-bubble');
    b.innerHTML = html;
    b.classList.add('on');
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove('on'); }, (sticky ? 20 : 6) * 1000);
  }

  /* ---------- фразы ---------- */

  function pickPhrase(giftText) {
    var pool;
    var f = state.chosen ? FAMILIARS[state.chosen] : null;
    var ownPool = f && f.own && Math.random() < 0.4 ? f.own : null;
    if (giftText) pool = PHRASES.gift;
    else if (state.lastVisit && daysBetween(state.lastVisit, todayKey()) >= 3) pool = PHRASES.lonely;
    else pool = ownPool || PHRASES[realSeason()];

    var r = rng(todayKey() + '|' + state.opens + '|' + (f ? state.chosen : ''));
    var i = Math.floor(r() * pool.length);
    if (pool.length > 1 && i === state.lastPhrase) i = (i + 1) % pool.length;
    state.lastPhrase = i;
    return pool[i].replace('{gift}', giftText || '');
  }

  function maybeGift(sabbatIdx) {
    if (sabbatIdx < 0) return null;
    var year = new Date().getFullYear();
    var already = state.items.some(function (g) { return g.s === sabbatIdx && g.y === year; });
    if (already) return null;
    var gift = { s: sabbatIdx, y: year, name: GIFTS[sabbatIdx] };
    state.items.push(gift);
    return gift.name;
  }

  /* ---------- яйцо, вылупление, рост ---------- */

  function currentSprite() {
    var f = state.chosen ? FAMILIARS[state.chosen] : null;
    if (!f) return null;
    return formFor(f, state.stage, realSeason());
  }

  function paintFamiliar() {
    var img = document.getElementById('fam-img');
    var src = currentSprite();
    if (!src) { ui.style.display = 'none'; return; }
    img.src = src;
  }

  function onTap() {
    if (!state.chosen) return;
    if (state.stage === 'egg') {
      state.taps++;
      ui.classList.remove('wobble'); void ui.offsetWidth; ui.classList.add('wobble');
      var hints = ['…', 'стук', 'ещё чуть-чуть', 'скоро, скоро'];
      say(hints[Math.min(state.taps - 1, hints.length - 1)], true);
      if (state.taps >= 3) hatchFamiliar(state.chosen);
      save();
      return;
    }
    say(pickPhrase(null));
    save();
  }

  function hatchFamiliar(key) {
    var f = FAMILIARS[key];
    if (!f) return;
    var host = document.getElementById('fam');
    var img = document.getElementById('fam-img');

    function done() {
      var v = document.getElementById('fam-vid');
      if (v && v.parentNode) v.parentNode.removeChild(v);
      if (img) img.style.display = '';
      state.stage = 'young';
      state.born = todayKey();
      state.taps = 0;
      if (img) { var s = currentSprite(); if (s) img.src = s; }
      say('Привет! Я теперь живу тут. Заглядывайте почаще — я от этого расту.', true);
      save();
      if (BETA && bookOpen) renderDetail();
    }

    if (f.hatchVideo && host) {
      var v = document.createElement('video');
      v.id = 'fam-vid';
      v.src = f.hatchVideo;
      v.muted = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      if (img) img.style.display = 'none';
      host.appendChild(v);
      var finished = false;
      function once() { if (finished) return; finished = true; done(); }
      v.addEventListener('ended', once);
      v.addEventListener('error', once);
      setTimeout(once, 7000);
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      return;
    }
    if (f.hatchPng && img) {
      var before = img.src;
      img.src = f.hatchPng;
      setTimeout(function () { done(); }, 1400);
      return;
    }
    done();
  }

  /* ---------- книга фамильяров (бета) ---------- */

  var bookOpen = false;
  var sel = null;
  var pv = { key: 'cat', stage: 'adult', season: 'winter' };
  var cycleToken = 0;

  function openBook() {
    buildUI();
    if (!document.getElementById('fam-book')) return;
    bookOpen = true;
    sel = state.chosen || firstWithArt() || 'cat';
    pv.key = sel;
    pv.stage = state.chosen === sel ? state.stage : 'adult';
    pv.season = realSeason();
    if (pv.stage === 'egg') pv.stage = 'adult';
    var f0 = FAMILIARS[pv.key];
    if (f0 && !formExact(f0, pv.stage, pv.season)) {
      var s0 = stageWithForms(f0, pv.stage);
      if (s0 && s0 !== 'egg') pv.stage = s0;
      var sea0 = seasonWithForm(f0, pv.stage);
      if (sea0) pv.season = sea0;
    }
    document.getElementById('fam-book').classList.add('on');
    renderGrid();
    renderDetail();
  }
  function closeBook() {
    bookOpen = false;
    cycleToken++;
    var b = document.getElementById('fam-book');
    if (b) b.classList.remove('on');
  }
  function firstWithArt() {
    for (var i = 0; i < ORDER.length; i++) if (formsCount(FAMILIARS[ORDER[i]])) return ORDER[i];
    return null;
  }

  function renderGrid() {
    var g = document.getElementById('fam-grid');
    if (!g) return;
    g.innerHTML = '';
    ORDER.forEach(function (key) {
      var f = FAMILIARS[key];
      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'tile' + (key === sel ? ' on' : '');
      var img = thumb(f);
      var pic = img
        ? '<img src="' + img + '" alt="" class="' + (state.chosen === key ? '' : 'shadow') + '">'
        : '<span class="noimg">?</span>';
      var count = formsCount(f);
      t.innerHTML = pic + '<span class="t">' + f.title + ' · ' + f.epithet + '</span>' +
        '<span class="c">' + (state.chosen === key ? 'выбран · ' : 'тень · ') + count + '/8</span>';
      t.addEventListener('click', function () {
        sel = key;
        pv.key = key;
        if (!formExact(f, pv.stage, pv.season)) {
          var s = stageWithForms(f, pv.stage);
          if (s) pv.stage = s;
          var sea = seasonWithForm(f, pv.stage);
          if (sea) pv.season = sea;
        }
        renderGrid();
        renderDetail();
      });
      g.appendChild(t);
    });
  }

  function stageWithForms(f, pref) {
    if (pref === 'egg') return 'egg';
    if (formsCountOf(f, pref)) return pref;
    if (formsCountOf(f, 'adult')) return 'adult';
    if (formsCountOf(f, 'young')) return 'young';
    return null;
  }
  function formsCountOf(f, stage) {
    return SEASONS.filter(function (s) { return !!ownForms(f, stage)[s]; }).length;
  }
  function seasonWithForm(f, stage) {
    if (stage === 'egg') return pv.season;
    var g = ownForms(f, stage);
    for (var i = 0; i < SEASONS.length; i++) if (g[SEASONS[i]]) return SEASONS[i];
    return pv.season;
  }

  function renderDetail() {
    var d = document.getElementById('fam-detail');
    if (!d) return;
    var f = FAMILIARS[pv.key];
    var src = formExact(f, pv.stage, pv.season);
    var prev;
    if (src) prev = '<img src="' + src + '" alt="">';
    else if (pv.stage === 'egg') prev = '<div class="miss">яйца нет<br>в наборе</div>';
    else prev = '<div class="miss">формы нет<br>' + SEASON_RU[pv.season] + ', ' +
      (pv.stage === 'young' ? 'юная' : 'зрелая') + '</div>';

    var chosen = state.chosen === pv.key;
    var h = '<div class="prev" id="fam-prev">' + prev + '</div>' +
      '<p class="dname">' + f.title + ' · ' + f.epithet + '</p>' +
      '<p class="dsub">' + (chosen ? 'выбран как ваш' : 'пока тень') + ' · форм ' +
        formsCount(f) + ' из 8</p>';

    h += '<div class="btns">' +
      '<button data-pick="' + pv.key + '">' + (chosen ? 'Выбран' : 'Выбрать') + '</button>' +
      '<button data-hatch="1">Вылупление</button>' +
      '<button data-cycle="1">Быстрый цикл</button>' +
      '</div>';

    h += '<div class="btns">' +
      ['egg', 'young', 'adult'].map(function (s) {
        return '<button data-stage="' + s + '" class="' + (pv.stage === s ? 'on' : '') + '">' +
          (s === 'egg' ? 'яйцо' : s === 'young' ? 'юный' : 'взрослый') + '</button>';
      }).join('') +
      '</div>';

    h += '<div class="btns">' +
      SEASONS.map(function (s) {
        return '<button data-season="' + s + '" class="' + (pv.season === s && pv.stage !== 'egg' ? 'on' : '') + '">' +
          SEASON_RU[s] + '</button>';
      }).join('') +
      '</div>';

    h += '<div class="flab">зрелые формы</div><div class="forms">' +
      SEASONS.map(function (s) {
        var u = ownForms(f, 'adult')[s];
        return '<div class="fcell ' + (u ? '' : 'empty') + '">' + (u ? '<img src="' + u + '" alt="">' : '') + '</div>';
      }).join('') + '</div>';
    h += '<div class="flab">юные формы</div><div class="forms">' +
      SEASONS.map(function (s) {
        var u = ownForms(f, 'young')[s];
        return '<div class="fcell ' + (u ? '' : 'empty') + '">' + (u ? '<img src="' + u + '" alt="">' : '') + '</div>';
      }).join('') + '</div>';

    d.innerHTML = h;

    var pick = d.querySelector('[data-pick]');
    if (pick) pick.addEventListener('click', function () {
      if (state.chosen === pv.key) return;
      state.chosen = pv.key;
      if (pv.stage !== 'egg') state.stage = pv.stage;
      paintFamiliar();
      show();
      hideSoon(30);
      renderGrid();
      renderDetail();
      save();
    });
    var hb = d.querySelector('[data-hatch]');
    if (hb) hb.addEventListener('click', function () { previewHatch(); });
    var cb = d.querySelector('[data-cycle]');
    if (cb) cb.addEventListener('click', function () { runCycle(); });
    [].forEach.call(d.querySelectorAll('[data-stage]'), function (b) {
      b.addEventListener('click', function () {
        pv.stage = b.getAttribute('data-stage');
        if (pv.stage !== 'egg') {
          var s = seasonWithForm(f, pv.stage);
          if (formExact(f, pv.stage, pv.season)) s = pv.season;
          pv.season = s;
        }
        // тест идёт и на живом фамильяре, если он выбран
        if (state.chosen === pv.key) {
          state.stage = pv.stage;
          paintFamiliar(); show(); save();
        }
        renderDetail();
      });
    });
    [].forEach.call(d.querySelectorAll('[data-season]'), function (b) {
      b.addEventListener('click', function () {
        pv.season = b.getAttribute('data-season');
        if (pv.stage === 'egg') pv.stage = 'adult';
        renderDetail();
      });
    });
  }

  function setPrev(html) {
    var p = document.getElementById('fam-prev');
    if (p) p.innerHTML = html;
  }

  function previewHatch() {
    var f = FAMILIARS[pv.key];
    if (!f) return;
    var tok = ++cycleToken;
    // вылупление не только на картинке в книге: оно меняет и живого фамильяра
    if (state.chosen !== pv.key) { state.chosen = pv.key; state.stage = 'adult'; }
    state.stage = 'egg'; state.born = todayKey(); state.taps = 0;
    pv.stage = 'egg';
    paintFamiliar(); show(); save();
    renderGrid();

    function born() {
      if (tok !== cycleToken) return;
      state.stage = 'young'; state.born = todayKey();
      pv.stage = 'young';
      pv.season = seasonWithForm(f, 'young') || pv.season;
      paintFamiliar();
      renderGrid();
      renderDetail();
      save();
    }

    if (f.hatchVideo) {
      setPrev('<video src="' + f.hatchVideo + '" muted autoplay playsinline ' +
        'webkit-playsinline></video>');
      setTimeout(born, 6000);
    } else if (f.hatchPng) {
      setPrev('<img src="' + f.hatchPng + '" alt="">');
      setTimeout(born, 1400);
    } else {
      setPrev('<img src="' + (f.egg || EGG_FALLBACK) + '" alt="">');
      setTimeout(born, 900);
    }
  }

  function runCycle() {
    var f = FAMILIARS[pv.key];
    if (!f) return;
    var tok = ++cycleToken;
    pv.stage = 'egg';
    renderDetail();
    function step(fn, ms) {
      setTimeout(function () { if (tok !== cycleToken) return; fn(); }, ms);
    }
    step(function () {
      pv.stage = 'young';
      pv.season = seasonWithForm(f, 'young') || pv.season;
      renderDetail();
    }, 900);
    step(function () {
      pv.stage = 'adult';
      pv.season = seasonWithForm(f, 'adult') || pv.season;
      renderDetail();
    }, 1900);
    SEASONS.forEach(function (s, i) {
      step(function () {
        pv.season = s;
        if (!formExact(f, pv.stage, s)) return; // пустую клетку не выдумываем
        renderDetail();
      }, 2700 + i * 900);
    });
  }

  /* ---------- запуск ---------- */

  var bookTimer = null;

  function init() {
    buildUI();
    state = load();
    var today = todayKey();

    state.opens++;
    if (state.lastVisit !== today) { state.activeDays++; state.lastVisit = today; }
    if (state.stage === 'young' && state.born && daysBetween(state.born, today) >= ADULT_AFTER_DAYS) {
      state.stage = 'adult';
    }

    var ns = nextSabbat();
    var isSabbat = ns[1] === 0;

    paintFamiliar();
    if (state.chosen) {
      document.getElementById('fam-in').textContent =
        state.stage === 'egg' ? 'яйцо' :
        state.items.length ? 'принёс ' + state.items.length : '';
    }

    if (BETA) {
      // в бете фамильяр на экране, если выбран, и не мешает книге
      if (state.chosen && currentSprite()) {
        show();
        hideSoon(SHOW_SECONDS + 10);
      }
      if (location.search.indexOf('fam=beta') !== -1) openBook();
      save();
      return;
    }

    if (!state.chosen && isSabbat) { offerRandom(); save(); return; }
    if (!state.chosen) { ui.style.display = 'none'; save(); return; }

    if (state.stage === 'egg' && isSabbat) hatchFamiliar(state.chosen);

    var chance = rng(today + '|fam')();
    var appears = isSabbat || chance < APPEAR_CHANCE;
    if (appears && currentSprite()) {
      show();
      var gift = isSabbat ? maybeGift(ns[0]) : null;
      say(pickPhrase(gift), !!gift);
      if (isSabbat) setTimeout(function () { say('Сегодня ' + S_NAMES[ns[0]] + '!', true); }, 2500);
      hideSoon(isSabbat ? 25 : SHOW_SECONDS);
    } else {
      ui.style.display = 'none';
    }
    save();
  }

  function offerRandom() {
    var pool = ORDER.filter(function (k) { return formsCount(FAMILIARS[k]) > 0; });
    var key = pool[Math.floor(Math.random() * pool.length)];
    if (!key) return;
    var f = FAMILIARS[key];
    var s = formFor(f, 'adult', realSeason());
    if (s) { document.getElementById('fam-img').src = s; show(); }
    sayHTML(f.title + ' ' + f.epithet + ' — пришёл к порогу. Примете?' +
      '<div id="fam-choice"><button data-yes>Принять</button><button data-no>Идите с миром</button></div>', true);
    var b = document.getElementById('fam-bubble');
    b.querySelector('[data-yes]').addEventListener('click', function () {
      state.chosen = key;
      state.name = f.title;
      state.stage = 'adult';
      paintFamiliar(); show(); hideSoon(30); save();
    });
    b.querySelector('[data-no]').addEventListener('click', function () {
      b.classList.remove('on'); ui.style.display = 'none'; save();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.Familiar = {
    state: function () { return state; },
    phrase: function () { return state.chosen ? pickPhrase(null) : ''; },
    forms: function () { return FAMILIARS; }
  };
})();