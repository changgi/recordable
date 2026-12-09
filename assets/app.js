/*!
 * app.js — Recordable 화면. 셈은 recordable.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, RETENTION_SHORT,
  classify, formKind, parseYears, parseDate, rowVerdict,
} from "./recordable.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `업무 ${NF.format(s.stats.rows)}건 · 기록물 ${NF.format(s.stats.required)} · 등록 ${NF.format(s.stats.registered)} · 미등록 ${NF.format(s.stats.unregistered)} · 참고 ${NF.format(s.stats.reference)} · 규칙 ${s.ruleDate}`,
    empty: "업무 목록을 기다리는 중입니다.",
    noDoc: "판정할 목록이 없습니다.",
    badHeader: "머리글에서 업무명(또는 업무ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "목록에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 실제 기록과 목록이 맞는지 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      stage_missing: { title: () => "수행단계가 없습니다", text: (d) => `${NF.format(d.n)}건에 수행단계가 없습니다. 입안부터 종결까지 어느 단계에서 생산된 기록인지 남겨야 나중에 같은 과정을 다시 밟을 수 있습니다.` },
      form_missing: { title: () => "산출형태를 읽을 수 없습니다", text: (d) => `${NF.format(d.n)}건의 산출형태가 비었거나 알아볼 수 없습니다. 전자문서·문서·메일·메신저·구두·사진 가운데 하나로 적어 주세요.` },
      id_missing: { title: () => "업무ID가 없습니다", text: (d) => `${NF.format(d.n)}건에 업무ID가 없습니다. 지적과 업무를 맞추려면 관리번호가 필요합니다.` },
      value_unclear: { title: () => "예·아니오로 읽히지 않는 값이 있습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 이 칸은 판단의 출발점이라, 읽히지 않으면 그 업무의 성격을 셀 수 없습니다.` },
      decision_unregistered: { title: () => "결정이 기록으로 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 의사결정이 담긴 업무인데 등록번호가 없습니다. 결정의 과정과 결과는 기록물로 남아야 나중에 책임 소재를 밝힐 수 있습니다.` },
      rights_unregistered: { title: () => "처분·권리·의무가 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 국민의 권리·의무에 영향을 주는 처분인데 등록번호가 없습니다. 처분의 근거와 경과를 기록으로 남겨야 합니다.` },
      money_unregistered: { title: () => "예산·계약이 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 예산 집행이나 계약이 걸린 업무인데 등록번호가 없습니다. 계약서·집행 내역은 감사와 정산의 근거가 됩니다.` },
      audit_unregistered: { title: () => "감사·분쟁 소지가 큰데 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 감사·분쟁 가능성이 중간 이상인데 등록번호가 없습니다. 나중에 다툼이 생겼을 때 낼 자료가 없습니다.` },
      reproduce_unregistered: { title: () => "이력이 필요한데 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 같은 일을 다시 하거나 경과를 확인할 필요가 있는데 등록번호가 없습니다.` },
      oral_unregistered: { title: () => "대화로만 남은 업무입니다", text: (d) => `${NF.format(d.n)}건은 산출형태가 “${d.sample || "—"}”인데 등록번호가 없습니다. 메신저·구두로 끝난 결정은 대화방이 사라지면 함께 사라집니다.` },
      regdate_missing: { title: () => "등록일이 없습니다", text: (d) => `${NF.format(d.n)}건은 등록번호가 있는데 등록일이 없습니다. 언제 등록됐는지 모르면 보존기간의 기산점도 세울 수 없습니다.` },
      reference_registered: { title: () => "참고자료까지 등록했습니다", text: (d) => `${NF.format(d.n)}건은 결정·처분·계약·감사·이력 어디에도 걸리지 않는 참고자료인데 등록되어 있습니다. 등록 대장이 비대해지면 찾아야 할 기록이 묻힙니다.` },
      retention_missing: { title: () => "보존기간이 없습니다", text: (d) => `${NF.format(d.n)}건은 등록됐는데 보존기간이 없습니다. 보존기간이 없으면 영원히 보관하거나, 아무 때나 버리게 됩니다.` },
      retention_short: { title: () => "처분인데 보존기간이 1년 이하입니다", text: (d) => `${NF.format(d.n)}건은 처분·결정이 걸린 업무인데 보존기간이 “${d.sample || "—"}”입니다. 기록관리기준표의 해당 항목과 다시 견주어 보세요.` },
      place_missing: { title: () => "보관위치가 없습니다", text: (d) => `${NF.format(d.n)}건은 등록됐는데 어디에 두었는지 적혀 있지 않습니다. 보관위치를 모르면 찾을 수 없는 기록이 됩니다.` },
      owner_missing: { title: () => "담당자가 없습니다", text: (d) => `${NF.format(d.n)}건에 담당자가 없습니다. 누구 업무인지 모르면 등록도 점검도 맡을 사람이 없습니다.` },
      id_dup: { title: () => "업무ID가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 ID를 씁니다. 업무마다 하나씩 부여하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 실제 기록과 목록을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      work: "수행단계·산출형태·업무ID·담당자를 빠짐없이 적고, 예·아니오 칸이 읽히게 고칩니다.",
      decision: "의사결정이 담긴 업무는 결정의 과정과 결과를 문서로 생산하고 등록번호를 부여합니다.",
      rights: "처분·인허가처럼 권리·의무에 영향을 주는 업무는 처분 근거와 경과를 기록으로 남기고 등록합니다.",
      money: "예산 집행·계약 업무는 계약서와 집행 내역을 등록하고 보존기간을 정합니다.",
      audit: "감사·분쟁 소지가 있는 업무는 관련 자료를 모아 등록하고, 담당과 경과를 남깁니다.",
      reproduce: "이력이 필요한 업무는 진행 경과를 남겨 같은 일을 다시 할 때 근거로 쓸 수 있게 합니다.",
      register: "등록번호와 등록일을 함께 적고, 참고자료까지 등록해 대장을 비대하게 만들지 않습니다.",
      retention: "보존기간과 보관위치를 적고, 처분·결정 업무의 기간이 기록관리기준표와 맞는지 확인합니다.",
    },
    report: (r) => [
      `업무 ${NF.format(r.stats.rows)}건의 업무 단계·산출형태, 의사결정, 권리·의무·처분, 예산·계약, 감사·분쟁, 이력·재현, 등록, 보존·보관을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `기록물로 보아야 하는 업무는 ${NF.format(r.stats.required)}건이고 그중 ${NF.format(r.stats.requiredRegistered)}건이 등록되어 있습니다. 등록이 필요한데 빠진 업무는 ${NF.format(r.stats.unregistered)}건, 참고자료로 본 업무는 ${NF.format(r.stats.reference)}건입니다. 산출형태가 메신저·구두인 업무는 ${NF.format(r.stats.oral)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 목록에 적힌 글자만 셉니다. 산출물이 실제로 있는지, 등록번호가 대장에 있는지, 업무가 기록물로 남을 만한 내용인지는 판정하지 못합니다. 기준은 「공공기록물 관리에 관한 법률」 제3조제2호(기록물의 정의), 제16조(생산의 원칙), 제17조(주요 기록물의 생산의무), 제18조(등록·분류·편철), 제19조(보존기간·보관장소 등의 관리)입니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정이 “미등록”이면 기록물이어야 하는데 등록번호가 없고, “대화” 필터는 산출형태가 메신저·구두인 업무만 보여 줍니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 목록 — 남은 것은 실제 기록과 대조",
      partial: "등록이 빠진 업무가 있는 목록 — 점수가 낮은 업무부터",
      poor: "먼저 등록을 다시 볼 업무가 많은 목록 — 결정·처분·계약",
    },
    headers: { row: "행", doc: "업무", kind: "구분", reg: "등록", ret: "보존", verdict: "판정" },
    verdict: { record: "등록", thin: "등록 미비", unregistered: "미등록", recommended: "권고 미등록", reference: "참고자료" },
    kind: { required: "기록물", recommended: "권고", reference: "참고" },
    regYes: "있음",
    regNo: "없음",
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} tasks · records ${NF.format(s.stats.required)} · registered ${NF.format(s.stats.registered)} · missing ${NF.format(s.stats.unregistered)} · reference ${NF.format(s.stats.reference)} · rules ${s.ruleDate}`,
    empty: "Waiting for a work list.",
    noDoc: "No list to check.",
    badHeader: "No task (or task ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The list has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the list against the actual records.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      stage_missing: { title: () => "No stage", text: (d) => `${NF.format(d.n)} tasks give no stage. Record where in the work — from planning to completion — the record was produced.` },
      form_missing: { title: () => "The output cannot be read", text: (d) => `${NF.format(d.n)} tasks give no readable output. Write electronic, paper, mail, messenger, oral or photo.` },
      id_missing: { title: () => "No task ID", text: (d) => `${NF.format(d.n)} tasks have no ID. A number is needed to line findings up with tasks.` },
      value_unclear: { title: () => "A value does not read as yes or no", text: (d) => `${NF.format(d.n)} tasks contain a value such as “${d.sample || "—"}”. This field starts every judgement, so the task's character cannot be counted.` },
      decision_unregistered: { title: () => "A decision is not registered", text: (d) => `${NF.format(d.n)} tasks carry a decision but no register number. The course and outcome of a decision must survive as a record.` },
      rights_unregistered: { title: () => "A disposition is not registered", text: (d) => `${NF.format(d.n)} tasks affect someone's rights or duties but have no register number. The ground and progress of the decision must be recorded.` },
      money_unregistered: { title: () => "A budget or contract is not registered", text: (d) => `${NF.format(d.n)} tasks involve spending or a contract with no register number. Contracts and spending are the evidence for audit and settlement.` },
      audit_unregistered: { title: () => "Audit risk with no record", text: (d) => `${NF.format(d.n)} tasks carry medium or high audit or dispute risk with no register number. If a dispute comes, there is nothing to produce.` },
      reproduce_unregistered: { title: () => "History needed, but not registered", text: (d) => `${NF.format(d.n)} tasks would need replaying or tracing later but have no register number.` },
      oral_unregistered: { title: () => "Settled only in conversation", text: (d) => `${NF.format(d.n)} tasks came out of “${d.sample || "—"}” with no register number. A decision made in chat disappears with the chat.` },
      regdate_missing: { title: () => "No registration date", text: (d) => `${NF.format(d.n)} tasks have a register number but no date. Without it, the retention period has no starting point.` },
      reference_registered: { title: () => "Reference material registered", text: (d) => `${NF.format(d.n)} tasks are reference material touching no decision, disposition, contract, audit or history, yet they are registered. An inflated register buries the records that matter.` },
      retention_missing: { title: () => "No retention period", text: (d) => `${NF.format(d.n)} tasks are registered with no retention period. Without one they are either kept forever or discarded at will.` },
      retention_short: { title: () => "A disposition kept for a year or less", text: (d) => `${NF.format(d.n)} tasks involve a decision or disposition but carry “${d.sample || "—"}”. Check the item against the records retention schedule again.` },
      place_missing: { title: () => "No storage location", text: (d) => `${NF.format(d.n)} tasks are registered but do not say where they are kept. A record whose place is unknown cannot be found.` },
      owner_missing: { title: () => "No owner", text: (d) => `${NF.format(d.n)} tasks name no owner. Without one, nobody is accountable for registering or checking it.` },
      id_dup: { title: () => "Task IDs overlap", text: (d) => `${NF.format(d.n)} tasks share one ID. Give each its own.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking the list against the records.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      work: "Fill in stage, output, task ID and owner, and make every yes/no field readable.",
      decision: "Produce the course and outcome of each decision as a document and give it a register number.",
      rights: "For dispositions and permits, record the ground and progress and register them.",
      money: "Register contracts and spending records, and set their retention periods.",
      audit: "Gather and register the material behind audit or dispute risk, with an owner and a trail.",
      reproduce: "Keep the progress of work that must be replayed later, so it can serve as evidence again.",
      register: "Record the register number together with its date, and keep reference material out of the register.",
      retention: "Write the retention period and storage location, and check disposition periods against the schedule.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} tasks were judged on stage and output, decision, rights and disposition, budget and contract, audit and dispute, history, registration, and retention against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.required)} tasks should be records, of which ${NF.format(r.stats.requiredRegistered)} are registered. ${NF.format(r.stats.unregistered)} need a register number and do not have one, and ${NF.format(r.stats.reference)} were taken as reference material. ${NF.format(r.stats.oral)} tasks exist only as messenger or oral output.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the list says. It cannot judge whether the output exists, whether the register number is in the register, or whether the work deserved to be recorded. The basis is Articles 3(2) (definition of a record), 16 (production), 17 (mandatory production), 18 (registration) and 19 (retention, storage) of the Public Records Management Act. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Unregistered” means the task should be a record but has no register number; the “conversation” filter shows only messenger and oral work.` : "—"),
    band: {
      ready: "A list fit to leave as it is — what remains is checking the records",
      partial: "Tasks missing from the register — start with the lowest score",
      poor: "Many tasks need registering — decision, disposition, contract",
    },
    headers: { row: "Row", doc: "Task", kind: "Class", reg: "Register", ret: "Retention", verdict: "Verdict" },
    verdict: { record: "registered", thin: "incomplete", unregistered: "unregistered", recommended: "recommended", reference: "reference" },
    kind: { required: "record", recommended: "advised", reference: "reference" },
    regYes: "yes",
    regNo: "no",
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const c = classify(row);
  const years = parseYears(row.retentionRaw);
  const form = formKind(row.formRaw);
  return {
    unregistered: !c.registered && c.kind !== "reference",
    oral: form === "chat" || form === "oral",
    retention: c.registered && (years === null || !row.placeRaw || (c.required && years <= RETENTION_SHORT)),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classify(row);
    const verdict = rowVerdict(row);
    const docText = row.doc ? (row.doc.length > 34 ? row.doc.slice(0, 34) + "…" : row.doc) : "—";
    const kindText = t.kind[c.kind];
    const regText = c.registered ? (parseDate(row.regdateRaw) ? t.regYes : `${t.regYes} · ${t.noDate}`) : t.regNo;
    const years = parseYears(row.retentionRaw);
    const retText = !c.registered ? t.noDate : years === null ? t.noDate : row.retentionRaw;
    const cells = [
      [`${row.i}. ${docText}`, ""],
      [kindText, c.kind === "reference" ? "" : ""],
      [regText, c.registered ? "" : "bad"],
      [retText, years === null && c.registered ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "record" || verdict === "reference" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Work list — Recordable" : "업무 목록 — Recordable"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("recordable-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("recordable-list.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
