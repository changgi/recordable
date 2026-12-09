/*!
 * recordable.js — 업무 기록화 대상 판단의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」 제3조제2호 — 기록물이란 공공기관이 업무와 관련하여
 *    생산하거나 접수한 문서·도서·대장·카드·도면·시청각물·전자문서 등 모든 형태의
 *    기록정보 자료와 행정박물을 말한다.
 *  · 같은 법 제16조(기록물 생산의 원칙) — 업무의 입안단계부터 종결단계까지 모든 과정과
 *    결과가 기록물로 생산·관리되도록 해야 한다.
 *  · 같은 법 제17조(주요 기록물의 생산의무) — 주요 정책·사업의 조사·연구·검토 내용과 결과,
 *    주요 회의의 회의록·속기록·녹음기록, 주요 업무의 시청각 기록물을 생산해야 한다.
 *  · 같은 법 제18조(기록물의 등록·분류·편철 등) — 생산·접수한 기록물은 등록·분류·편철
 *    조치를 해야 한다.
 *  · 같은 법 제19조(기록물의 관리 등) — 보존기간·방법·장소, 공개 여부, 비밀 여부,
 *    접근권한을 분류해 관리해야 한다.
 *
 * 이 도구는 목록에 적힌 사실만 센다. 업무의 내용이나 산출물의 진위를 열어 보지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "work", ko: "업무 기록", en: "Work record", max: 8 },
  { key: "decision", ko: "의사결정 흔적", en: "Decision trail", max: 14 },
  { key: "rights", ko: "권리·의무·처분", en: "Rights & disposition", max: 14 },
  { key: "money", ko: "예산·계약", en: "Budget & contract", max: 12 },
  { key: "audit", ko: "감사·분쟁 대응", en: "Audit & dispute", max: 14 },
  { key: "reproduce", ko: "이력·재현", en: "History & replay", max: 10 },
  { key: "register", ko: "등록", en: "Registration", max: 18 },
  { key: "retention", ko: "보존·보관", en: "Retention & storage", max: 10 },
];

export const RETENTION_SHORT = 1;

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["업무id", "과제id", "번호", "id", "task id"],
  doc: ["업무명", "업무", "과제", "제목", "task", "work", "activity"],
  stage: ["수행단계", "단계", "stage", "phase"],
  form: ["산출형태", "산출물", "형태", "output", "form"],
  decision: ["의사결정", "결정", "결정포함", "decision"],
  rights: ["권리의무", "권리·의무", "처분", "인허가", "rights", "disposition"],
  money: ["예산계약", "예산·계약", "예산", "계약", "budget", "contract"],
  audit: ["감사분쟁", "감사·분쟁", "감사", "분쟁", "audit", "dispute"],
  repro: ["이력재현", "이력·재현", "이력", "재현", "reproduce", "history"],
  regno: ["등록번호", "관리번호", "등록", "register no", "record no"],
  regdate: ["등록일", "등록일자", "registered", "registered on"],
  retention: ["보존기간", "보존", "retention"],
  place: ["보관위치", "보관장소", "보관", "storage", "location"],
  owner: ["담당자", "담당", "owner"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.doc === undefined && map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      doc: pick("doc"),
      stageRaw: pick("stage"),
      formRaw: pick("form"),
      decisionRaw: pick("decision"),
      rightsRaw: pick("rights"),
      moneyRaw: pick("money"),
      auditRaw: pick("audit"),
      reproRaw: pick("repro"),
      regnoRaw: pick("regno"),
      regdateRaw: pick("regdate"),
      retentionRaw: pick("retention"),
      placeRaw: pick("place"),
      ownerRaw: pick("owner"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function yesKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return false;
  if (/^(예|유|있음|있|필요|해당|실시|yes|y|true|o|○|✓)$/i.test(s)) return true;
  if (/^(아니오|아니요|무|없음|불필요|미해당|no|n|false|x|×)$/i.test(s)) return false;
  return null;
}

export function auditLevel(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return 0;
  if (/^(상|높음|큼|high|h|3)$/i.test(s)) return 3;
  if (/^(중|보통|medium|m|2)$/i.test(s)) return 2;
  if (/^(하|낮음|작음|low|l|1)$/i.test(s)) return 1;
  if (/^(없음|해당\s*없음|none|0)$/i.test(s)) return 0;
  return null;
}

export function parseYears(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  if (/준영구|semi/.test(low(s))) return 100;
  if (/영구|permanent|forever/.test(low(s))) return 999;
  const m = s.match(/(\d{1,3})\s*(년|years?|yrs?|y)(?![a-z])/i);
  if (m) return Number(m[1]);
  const n = s.match(/^(\d{1,3})$/);
  return n ? Number(n[1]) : null;
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(s)) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function formKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/메신저|카톡|카카오|문자|sms|메시지|채팅|messenger|chat|kakao/.test(s)) return "chat";
  if (/구두|말|전화|통화|회의|oral|verbal|phone|call/.test(s)) return "oral";
  if (/메일|이메일|e-?mail/.test(s)) return "mail";
  if (/전자문서|전자|electronic|digital/.test(s)) return "electronic";
  if (/사진|영상|시청각|음성|photo|video|image|audio/.test(s)) return "av";
  if (/문서|서면|종이|paper|document/.test(s)) return "paper";
  return "other";
}

/* 업무의 성격 — 이 업무가 기록물이어야 하는 까닭 */
export function classify(row) {
  const decision = yesKind(row.decisionRaw);
  const rights = yesKind(row.rightsRaw);
  const money = yesKind(row.moneyRaw);
  const audit = auditLevel(row.auditRaw);
  const repro = yesKind(row.reproRaw);
  const registered = Boolean(row.regnoRaw && !NONE.test(low(row.regnoRaw)));
  const required = decision === true || rights === true || money === true || (audit !== null && audit >= 2);
  const recommended = !required && repro === true;
  const kind = required ? "required" : recommended ? "recommended" : "reference";
  return { decision, rights, money, audit, repro, registered, required, recommended, kind };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r);
    const form = formKind(r.formRaw);

    /* 1 — 업무 기록 (단계·형태·ID) */
    applicable.work++;
    if (!r.stageRaw || NONE.test(low(r.stageRaw))) { flag("work", r.i); add("stage_missing", "low", r.i); }
    if (!form) { flag("work", r.i); add("form_missing", "low", r.i); }
    if (!r.id) { flag("work", r.i); add("id_missing", "low", r.i); }

    /* 값이 적혔는데 예/아니오로 읽히지 않으면 사람이 볼 자리 */
    for (const [label, raw, parsed] of [
      ["의사결정", r.decisionRaw, c.decision],
      ["권리·의무", r.rightsRaw, c.rights],
      ["예산·계약", r.moneyRaw, c.money],
    ]) {
      if (raw && !NONE.test(low(raw)) && parsed === null) {
        flag("work", r.i);
        add("value_unclear", "low", r.i, { sample: `${label} “${raw}”` });
      }
    }
    if (r.auditRaw && !NONE.test(low(r.auditRaw)) && c.audit === null) {
      flag("work", r.i);
      add("value_unclear", "low", r.i, { sample: `감사·분쟁 “${r.auditRaw}”` });
    }

    /* 2 — 의사결정 흔적 */
    if (c.decision === true) {
      applicable.decision++;
      if (!c.registered) { flag("decision", r.i); add("decision_unregistered", "high", r.i); }
    }

    /* 3 — 권리·의무·처분 */
    if (c.rights === true) {
      applicable.rights++;
      if (!c.registered) { flag("rights", r.i); add("rights_unregistered", "high", r.i); }
    }

    /* 4 — 예산·계약 */
    if (c.money === true) {
      applicable.money++;
      if (!c.registered) { flag("money", r.i); add("money_unregistered", "high", r.i); }
    }

    /* 5 — 감사·분쟁 대응 */
    if (c.audit !== null && c.audit >= 2) {
      applicable.audit++;
      if (!c.registered) { flag("audit", r.i); add("audit_unregistered", "high", r.i); }
    }

    /* 6 — 이력·재현 */
    if (c.repro === true) {
      applicable.reproduce++;
      if (!c.registered) { flag("reproduce", r.i); add("reproduce_unregistered", "med", r.i); }
    }

    /* 대화로만 남은 결정 */
    if (!c.registered && c.required && (form === "chat" || form === "oral")) {
      flag("work", r.i);
      add("oral_unregistered", "high", r.i, { sample: r.formRaw });
    }

    /* 7 — 등록 */
    if (c.required || c.recommended || c.registered) {
      applicable.register++;
      if (c.registered && !parseDate(r.regdateRaw)) { flag("register", r.i); add("regdate_missing", "med", r.i); }
      if (c.kind === "reference" && c.registered) { flag("register", r.i); add("reference_registered", "low", r.i); }
    }

    /* 8 — 보존·보관 */
    if (c.registered) {
      applicable.retention++;
      const years = parseYears(r.retentionRaw);
      if (years === null) { flag("retention", r.i); add("retention_missing", "high", r.i); }
      else if (c.required && years <= RETENTION_SHORT) { flag("retention", r.i); add("retention_short", "med", r.i, { sample: r.retentionRaw }); }
      if (!r.placeRaw || NONE.test(low(r.placeRaw))) { flag("retention", r.i); add("place_missing", "med", r.i); }
    }

    if (!r.ownerRaw || NONE.test(low(r.ownerRaw))) { flag("work", r.i); add("owner_missing", "low", r.i); }
  }

  /* 식별자 중복 */
  const ids = new Map();
  for (const r of rows) {
    if (!r.id) continue;
    const key = low(r.id);
    if (!ids.has(key)) ids.set(key, []);
    ids.get(key).push(r.i);
  }
  for (const [, list] of ids) {
    if (list.length > 1) for (const i of list) { flag("work", i); add("id_dup", "med", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classify(r);
    const form = formKind(r.formRaw);
    const years = parseYears(r.retentionRaw);
    let lost = 0;
    if (c.required && !c.registered) lost += 30;
    else if (c.recommended && !c.registered) lost += 15;
    if (c.kind === "reference" && c.registered) lost += 4;
    if (!c.registered && c.required && (form === "chat" || form === "oral")) lost += 6;
    if (!r.stageRaw || NONE.test(low(r.stageRaw))) lost += 3;
    if (!form) lost += 3;
    if (!r.id) lost += 2;
    if (c.registered && !parseDate(r.regdateRaw)) lost += 6;
    if (c.registered && years === null) lost += 8;
    else if (c.registered && c.required && years <= RETENTION_SHORT) lost += 6;
    if (c.registered && (!r.placeRaw || NONE.test(low(r.placeRaw)))) lost += 4;
    if (!r.ownerRaw || NONE.test(low(r.ownerRaw))) lost += 2;

    rowScore.push({
      i: r.i,
      title: r.doc ? r.doc.slice(0, 28) : (r.id || `#${r.i}`),
      kind: c.kind,
      form,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      registered: c.registered,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map(classify);
  const stats = {
    rows: rows.length,
    required: classes.filter((c) => c.required).length,
    recommended: classes.filter((c) => c.recommended).length,
    reference: classes.filter((c) => c.kind === "reference").length,
    registered: classes.filter((c) => c.registered).length,
    requiredRegistered: classes.filter((c) => c.required && c.registered).length,
    unregistered: classes.filter((c) => !c.registered && c.kind !== "reference").length,
    oral: rows.filter((r) => ["chat", "oral"].includes(formKind(r.formRaw))).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row) {
  const c = classify(row);
  if (c.kind === "reference") return "reference";
  if (!c.registered) return c.required ? "unregistered" : "recommended";
  if (!parseDate(row.regdateRaw) || parseYears(row.retentionRaw) === null || !row.placeRaw) return "thin";
  return "record";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Task ID", "Task", "Stage", "Output", "Decision", "Rights", "Budget", "Audit", "History", "Register no", "Registered", "Retention", "Storage", "Owner", "Class", "Row score"]
    : ["행", "업무ID", "업무명", "수행단계", "산출형태", "의사결정", "권리·의무", "예산·계약", "감사·분쟁", "이력·재현", "등록번호", "등록일", "보존기간", "보관위치", "담당자", "구분", "행 점수"];
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, kind: "reference" };
    const cells = [
      String(row.i), row.id, row.doc, row.stageRaw, row.formRaw, row.decisionRaw, row.rightsRaw,
      row.moneyRaw, row.auditRaw, row.reproRaw, row.regnoRaw, row.regdateRaw, row.retentionRaw,
      row.placeRaw, row.ownerRaw, rs.kind, rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
