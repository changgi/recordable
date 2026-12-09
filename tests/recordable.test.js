import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, parseYears, yesKind, auditLevel, formKind,
  classify, rowVerdict, gradeOf, bandOf, toCsv, AXES, VERSION, RULE_DATE, RETENTION_SHORT,
} from "../assets/recordable.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const run = (t) => analyze(t);
const row = (t, i = 0) => parseTable(t).rows[i];

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"재개발, 협의",RK-04,집행', ",")).toEqual(["재개발, 협의", "RK-04", "집행"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("업무명\t업무ID\n공원 용역\tRK-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("RK-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("과제ID,제목,단계,산출물,결정,처분,계약,분쟁,재현,관리번호,등록일자,보존,보관장소,담당\nRK-09,시험 업무,기획,전자문서,예,아니오,예,중,예,RK-2026-0009,2026-01-02,5년,서고,김서연");
    expect(t.rows[0].id).toBe("RK-09");
    expect(t.rows[0].doc).toBe("시험 업무");
    expect(t.rows[0].regnoRaw).toBe("RK-2026-0009");
    expect(t.rows[0].ownerRaw).toBe("김서연");
  });
});

describe("값 해석", () => {
  it("예·아니오를 가른다", () => {
    expect(yesKind("예")).toBe(true);
    expect(yesKind("y")).toBe(true);
    expect(yesKind("아니오")).toBe(false);
    expect(yesKind("없음")).toBe(false);
    expect(yesKind("")).toBe(false);
    expect(yesKind("모름")).toBeNull();
  });
  it("감사·분쟁 수준을 가른다", () => {
    expect(auditLevel("상")).toBe(3);
    expect(auditLevel("중")).toBe(2);
    expect(auditLevel("하")).toBe(1);
    expect(auditLevel("없음")).toBe(0);
    expect(auditLevel("High")).toBe(3);
    expect(auditLevel("모름")).toBeNull();
  });
  it("보존기간을 연수로 읽는다", () => {
    expect(parseYears("영구")).toBe(999);
    expect(parseYears("10년")).toBe(10);
    expect(parseYears("1년")).toBe(1);
    expect(parseYears("5 years")).toBe(5);
    expect(parseYears("준영구")).toBe(100);
    expect(parseYears("")).toBeNull();
  });
  it("등록일을 UTC로 읽는다", () => {
    expect(parseDate("2026-03-14").getUTCDate()).toBe(14);
    expect(parseDate("2026년 3월 14일")).not.toBeNull();
    expect(parseDate("2026-02-30")).toBeNull();
  });
  it("산출형태를 가른다", () => {
    expect(formKind("전자문서")).toBe("electronic");
    expect(formKind("메신저")).toBe("chat");
    expect(formKind("구두")).toBe("oral");
    expect(formKind("메일")).toBe("mail");
    expect(formKind("사진")).toBe("av");
    expect(formKind("문서")).toBe("paper");
    expect(formKind("")).toBeNull();
  });
});

describe("구분", () => {
  it("결정·처분·계약·감사는 기록물", () => {
    const r = row("업무ID,업무명,의사결정,권리·의무,예산·계약,감사·분쟁,이력·재현\nRK-1,업무,예,아니오,아니오,하,아니오");
    expect(classify(r).kind).toBe("required");
    expect(classify(r).required).toBe(true);
  });
  it("감사 중간 이상도 기록물", () => {
    const r = row("업무ID,업무명,의사결정,권리·의무,예산·계약,감사·분쟁,이력·재현\nRK-1,업무,아니오,아니오,아니오,중,아니오");
    expect(classify(r).kind).toBe("required");
  });
  it("이력만 필요하면 권고", () => {
    const r = row("업무ID,업무명,의사결정,권리·의무,예산·계약,감사·분쟁,이력·재현\nRK-1,업무,아니오,아니오,아니오,하,예");
    expect(classify(r).kind).toBe("recommended");
  });
  it("아무것도 걸리지 않으면 참고자료", () => {
    const r = row("업무ID,업무명,의사결정,권리·의무,예산·계약,감사·분쟁,이력·재현\nRK-1,홍보물,아니오,아니오,아니오,하,아니오");
    expect(classify(r).kind).toBe("reference");
  });
  it("등록번호가 있으면 등록으로 본다", () => {
    const r = row("업무ID,업무명,등록번호\nRK-1,업무,RK-2026-0001");
    expect(classify(r).registered).toBe(true);
    const n = row("업무ID,업무명,등록번호\nRK-1,업무,없음");
    expect(classify(n).registered).toBe(false);
  });
});

describe("점수와 등급", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
  });
  it("신호 여덟의 합이 100점", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES).toHaveLength(8);
    expect(RETENTION_SHORT).toBe(1);
  });
  it("갖춘 표본은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings).toHaveLength(0);
    expect(r.stats.required).toBe(5);
    expect(r.stats.requiredRegistered).toBe(5);
    expect(r.stats.reference).toBe(2);
  });
  it("손본 표본은 미등록 업무를 짚는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBeLessThan(80);
    const codes = r.findings.map((f) => f.code);
    expect(codes).toContain("decision_unregistered");
    expect(codes).toContain("rights_unregistered");
    expect(codes).toContain("money_unregistered");
    expect(codes).toContain("audit_unregistered");
    expect(codes).toContain("reproduce_unregistered");
    expect(codes).toContain("oral_unregistered");
    expect(codes).toContain("regdate_missing");
    expect(codes).toContain("place_missing");
    expect(codes).toContain("reference_registered");
    expect(r.findings.find((f) => f.code === "decision_unregistered").rows).toEqual([4, 9]);
    expect(r.findings.find((f) => f.code === "rights_unregistered").rows).toEqual([4]);
    expect(r.stats.unregistered).toBe(3);
  });
  it("영문 표본도 같은 구조로 판정된다", () => {
    const bad = run(SAMPLE_BAD_EN);
    const clean = run(SAMPLE_CLEAN_EN);
    expect(bad.score).toBe(run(SAMPLE_BAD_KO).score);
    expect(clean.score).toBe(100);
    expect(bad.findings.length).toBe(10);
  });
  it("처분인데 1년 보존이면 짚는다", () => {
    const t = "업무ID,업무명,의사결정,권리·의무,등록번호,등록일,보존기간,보관위치\nRK-1,처분,예,예,RK-1,2026-01-02,1년,서고";
    const f = run(t).findings.find((x) => x.code === "retention_short");
    expect(f).toBeTruthy();
    expect(f.severity).toBe("med");
  });
  it("보존기간이 없으면 높음으로 짚는다", () => {
    const t = "업무ID,업무명,의사결정,등록번호,등록일,보관위치\nRK-1,결정,예,RK-1,2026-01-02,서고";
    const f = run(t).findings.find((x) => x.code === "retention_missing");
    expect(f).toBeTruthy();
    expect(f.severity).toBe("high");
  });
  it("해당되는 업무만 분모로 센다", () => {
    // 처분이 없는 업무만 있으면 권리 축은 깎이지 않는다.
    const t = "업무ID,업무명,의사결정,권리·의무,등록번호,등록일,보존기간,보관위치\nRK-1,결정,예,아니오,RK-1,2026-01-02,5년,서고";
    const r = run(t);
    expect(r.axes.rights).toBe(14);
    expect(r.findings.map((f) => f.code)).not.toContain("rights_unregistered");
  });
});

describe("행 판정과 내보내기", () => {
  it("행 판정 이름", () => {
    expect(rowVerdict(row("업무ID,업무명,의사결정,등록번호,등록일,보존기간,보관위치\nRK-1,결정,예,RK-1,2026-01-02,5년,서고"))).toBe("record");
    expect(rowVerdict(row("업무ID,업무명,의사결정,등록번호\nRK-1,결정,예,"))).toBe("unregistered");
    expect(rowVerdict(row("업무ID,업무명,의사결정,이력·재현,등록번호\nRK-1,메모,아니오,예,"))).toBe("recommended");
    expect(rowVerdict(row("업무ID,업무명,의사결정,이력·재현\nRK-1,홍보,아니오,아니오"))).toBe("reference");
    expect(rowVerdict(row("업무ID,업무명,의사결정,등록번호,등록일,보존기간\nRK-1,결정,예,RK-1,,5년"))).toBe("thin");
  });
  it("CSV로 다시 낸다", () => {
    const r = run(SAMPLE_BAD_KO);
    const csv = toCsv(r);
    expect(csv.split("\n")[0]).toContain("업무ID");
    expect(csv.trim().split("\n")).toHaveLength(10);
    expect(toCsv(r, "en").split("\n")[0]).toContain("Task ID");
  });
  it("버전과 규칙 날짜", () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(RULE_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
