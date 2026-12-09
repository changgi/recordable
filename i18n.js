/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 목록": "01 — List",
"02 — 판정": "02 — Verdict",
"03 — 업무": "03 — Tasks",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"75–90점": "75–90",
"75점 미만": "Under 75",
"90점 미만": "Under 90",
"90점 이상": "90 and above",
"9행 · 14열": "9 rows · 14 columns",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Recordable 홈": "Recordable home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT Licence · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"가장 낮은 행": "Lowest row",
"결정·처분·계약·감사는 남겨야 한다": "Decisions, dispositions, contracts and audits must be kept",
"공원 관리 용역": "Park maintenance contract",
"구분": "Class",
"구분·등록·보존": "Class, register, retention",
"권리·의무·처분": "Rights & disposition",
"규칙": "Rules",
"기록물": "Record",
"기록물 6/9": "Records 6/9",
"기록물은 공공기관이 업무와 관련하여 생산하거나 접수한 문서·도서·대장·카드·도면·시청각물·전자문서 등 모든 형태의 기록정보 자료와 행정박물입니다. 종이 문서만이 아니라 메신저 대화, 메일, 사진, 영상도 업무 과정에서 생산·접수했으면 기록물이 될 수 있습니다.": "A record is any information material and administrative artefact — document, book, register, card, drawing, audiovisual item, electronic document — that a public institution produced or received in the course of its work. It is not only paper: a messenger conversation, a mail, a photo or a video can be a record when produced or received in that course.",
"기록으로 남겨야 하나": "be kept as a record",
"기록화 점수": "Record score",
"낮음": "Low",
"내 목록 넣기": "Try my own list",
"높음": "High",
"대화": "Conversation",
"등록": "Registration",
"등록 5/9": "Registered 5/9",
"막대 하나가 업무 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 업무부터 고치면 목록 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "Each bar is one task and its length is that row's score. Fixing the lowest first lifts the whole list fastest. Rows under 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 업무ID, 업무명, 수행단계, 산출형태, 의사결정, 권리·의무, 예산·계약, 감사·분쟁, 이력·재현, 등록번호, 등록일, 보존기간, 보관위치, 담당자. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — task ID, task, stage, output, decision, rights, budget, audit, history, register no, registered, retention, storage, owner. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 업무 한 건마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 의사결정·권리·의무·예산·계약·이력·재현은 예/아니오로, 감사·분쟁은 상·중·하로 적고, 산출형태는 전자문서·문서·메일·메신저·구두·사진 가운데 하나로 적어 주세요. 등록번호가 없으면 등록되지 않은 것으로 봅니다. 목록은 브라우저 안에서만 읽습니다.": "One header line and one line per task. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. Write decision, rights, budget, history and reproduce as yes or no; audit and dispute as high, medium or low; and the output as electronic, paper, mail, messenger, oral or photo. No register number means the task is not registered. The list is read inside the browser only.",
"목록": "List",
"목록 파일 고르기": "Choose a list file",
"목록은 남지 않는다": "The list does not stay",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy the text",
"문제 유형 필터": "Issue filter",
"미등록": "Unregistered",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보존": "Retention",
"보존·보관": "Retention & storage",
"보통": "Medium",
"붙여넣은 목록은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한빛구청)의 가상 목록이며, 실제 업무나 인물과 관계가 없습니다.": "A pasted list is read inside the browser and nothing is stored when the check ends. Reports and CSV files are created only when the user saves them. Every sample is a fictional list of a fictional office (Hanbit District Office) and has nothing to do with real work or people.",
"비우기": "Clear",
"사용 안내": "How to use",
"숫자에 조건을 붙여": "Numbers with their conditions",
"심각도 필터": "Severity filter",
"어느 업무부터 다시 볼까": "Which task to look at first",
"업무": "Task",
"업무 기록화 판단": "Is this work a record",
"업무 목록": "Work list",
"업무 목록 넣기로 바로 가기": "Skip to the work list input",
"업무 목록의 업무마다 수행단계·산출형태, 의사결정, 권리·의무·처분, 예산·계약, 감사·분쟁, 이력·재현, 등록, 보존·보관을 여덟 신호로 판정하고 기록물이어야 하는데 등록되지 않은 업무를 짚는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every task in a work list on eight signals — stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration, and retention — and points out tasks that should be records but were never registered. It neither stores nor sends the list.",
"업무 목록의 업무마다 수행단계와 산출형태, 의사결정, 권리·의무·처분, 예산·계약, 감사·분쟁, 이력·재현, 등록, 보존·보관을 여덟 신호로 판정합니다. 메신저로만 끝난 결정, 등록되지 않은 처분과 계약, 등록일 없이 대장에만 있는 기록, 처분인데 1년짜리인 보존기간을 행 번호로 짚고 고칠 순서를 남깁니다. 목록은 저장되지도 전송되지도 않습니다.": "For every task in a work list, Recordable judges eight signals: stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration, and retention. Decisions settled only in chat, dispositions and contracts never registered, records sitting in a register with no date, and a disposition kept for one year are listed with row numbers and an order to fix. The list is neither stored nor sent.",
"업무 수": "Tasks",
"업무마다 그 숫자가 나온 조건(업무 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 업무의 내용을 판정하지 않고, 사람이 다시 볼 업무와 자리를 정리할 뿐입니다.": "Every number is stated with the conditions that produced it — the number of tasks, the criteria applied and their basis. This report does not judge what the work was about; it sets out the tasks a person should look at again.",
"업무마다 한 줄이면 됩니다": "One line per task is enough",
"업무별": "By task",
"업무와 관련해 생산·접수했으면 기록물이다": "Produced or received in the course of work, it is a record",
"없음": "no",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"의사결정 흔적": "Decision trail",
"이 도구는 목록에 적힌 글자만 셉니다. 산출물이 실제로 있는지, 등록번호가 실제 대장에 있는지, 업무의 내용이 기록물로 남을 만한지 열어 보지 않습니다. 기관이 정한 기록관리기준표와 지침에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts what the list says. It does not open the output, check the register number against a real register, or judge whether the work was worth recording. An office may decide differently under its own retention schedule and guidance, so a low score means “a person should look again”, not “this is wrong”. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 목록을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the list in your browser. Please turn on JavaScript.",
"이 목록은 업무를 기록으로 남겼나": "Did this list keep its work as records",
"이 업무,": "Should this work",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"있음": "yes",
"재개발 협의": "Redevelopment talks",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 업무만 분모로 셉니다. 처분이 없는 업무가 처분을 남기지 않은 것으로 깎이지 않도록, 해당되는 업무 가운데 몇 건이 갖춰졌는지를 봅니다.": "The score is the sum of eight signals. Each signal counts only the tasks it applies to, so a task with no disposition is not penalised for failing to record one; what is measured is how many of the tasks it does apply to are satisfied.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 목록을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same list in again and record how the score and the number of flagged rows moved.",
"주요 섹션": "Main sections",
"주요 정책·사업의 조사·연구·검토 내용과 결과, 주요 회의의 회의록, 주요 업무의 시청각 기록물은 기록물로 생산해야 합니다. 생산·접수한 기록물은 등록·분류·편철하고, 보존기간·보관장소·공개 여부를 정해 관리해야 합니다. 이 도구는 의사결정·권리·의무·처분·예산·계약·감사·분쟁 가운데 하나라도 걸리는 업무를 기록물로 봅니다.": "The research, review and results behind major policies and projects, the minutes of major meetings and the audiovisual records of major work must be produced as records. Records produced or received must be registered, classified and filed, and managed with a retention period, a storage place and an access decision. This tool treats any task touching a decision, a right or duty, a disposition, a budget or contract, or an audit or dispute as a record.",
"지적": "findings",
"지적 10건": "10 findings",
"청년정책 기본계획": "Youth policy plan",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Check",
"표본 · 한빛구청 2026년 업무 목록": "Sample · Hanbit District Office, 2026 work list",
"표본 — 기록으로 남긴 목록": "Sample — a list kept as records",
"표본 — 등록되지 않은 업무가 있는 목록": "Sample — a list with tasks that were never registered",
"표본 업무": "sample tasks",
"표본 업무 목록 판정 요약": "Sample work list verdict summary",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Recordable — should this work be kept as a record";
  var META_EN = {"og:locale": "en_US", "og:title": "Should this work be kept as a record", "og:description": "Decision, rights, budget, audit, history, registration and retention in eight signals. The list is never sent.", "twitter:title": "Recordable — should this work be kept as a record", "twitter:description": "Decisions settled in chat, dispositions never registered and registers with no retention, caught task by task.", "description": "Judge a work list on stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration and retention in eight signals, and see which tasks should have been records but never were. The list never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
