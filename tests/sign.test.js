import { describe, it, expect } from "vitest";
import {
  analyze, classifyRow, stageOf, rowVerdict, parseTable, parseCsvLine, parseDate, fmtDate,
  daysBetween, typeOf, kindOf, targetOf, toCsv, gradeOf, bandOf, parseNumber, AXES, STAGES, LIMITS, VERSION,
} from "../assets/sign.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN, SAMPLE_META, sample } from "../data/samples.js";

const row = (o = {}) => ({
  i: 1,
  noRaw: "OG-1", nameRaw: "벽면간판", targetRaw: "한빛약국", makerRaw: "대성광고", deptRaw: "옥외광고과",
  locRaw: "중앙로 12", basisRaw: "옥외광고물법 제3조", typeRaw: "벽면", heightRaw: "8", widthRaw: "6",
  areaRaw: "18", floorRaw: "5", kindRaw: "허가", grantRaw: "2026-06-01", startRaw: "2026-06-10",
  endRaw: "2029-06-09", extRaw: "", realnameRaw: "예", subjectRaw: "예", checkReqRaw: "2026-06-20",
  checkRaw: "2026-06-25", checkResRaw: "합격", certRaw: "제6호-2611", orderRaw: "", fixedRaw: "",
  chargeRaw: "", removeRaw: "", retentionRaw: "5", noteRaw: "",
  ...o,
});

describe("버전·축", () => {
  it("버전", () => expect(VERSION).toBe("1.0.0"));
  it("여덟 축의 만점 합이 100", () => expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100));
  it("단계 여덟", () => expect(STAGES.length).toBe(8));
  it("한도", () => expect(LIMITS).toMatchObject({ firstDays: 15, extWindow: 30, chargeCap: 2, chargeMax: 5000000 }));
  it("표본 메타", () => expect(SAMPLE_META).toEqual({ items: 12, fields: 29 }));
});

describe("날짜·숫자", () => {
  it("ISO 날짜", () => expect(parseDate("2026-06-10")).toBe(Date.UTC(2026, 5, 10)));
  it("점 날짜", () => expect(parseDate("2026.6.10")).toBe(Date.UTC(2026, 5, 10)));
  it("한글 날짜", () => expect(parseDate("2026년 6월 10일")).toBe(Date.UTC(2026, 5, 10)));
  it("빈 값", () => expect(parseDate("")).toBeNull());
  it("표기", () => expect(fmtDate(Date.UTC(2026, 5, 10))).toBe("2026-06-10"));
  it("날수", () => expect(daysBetween(Date.UTC(2026, 5, 10), Date.UTC(2026, 5, 25))).toBe(15));
  it("숫자", () => expect(parseNumber("12")).toBe(12));
  it("소수", () => expect(parseNumber("5.5")).toBe(5.5));
  it("면적 기호", () => expect(parseNumber("1.5㎡")).toBe(1.5));
  it("없음", () => expect(parseNumber("—")).toBeNull());
});

describe("표 읽기", () => {
  it("탭", () => {
    const t = parseTable("허가번호\t광고물명\nOG-1\t가\n");
    expect(t.ok).toBe(true);
    expect(t.rows[0].nameRaw).toBe("가");
  });
  it("따옴표 안 쉼표", () => expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]));
  it("머리글 없음", () => expect(parseTable("가,나\n1,2").ok).toBe(false));
  it("영문 열 이름", () => {
    const t = parseTable("Permit no,Sign,Display start,Display end,Checked,Removed\nOG-1,A,2026-06-10,2029-06-09,2026-06-25,");
    expect(t.map.no).toBe(0);
    expect(t.map.start).toBe(2);
    expect(t.map.check).toBe(4);
    expect(t.map.remove).toBe(5);
  });
});

describe("종류·구분", () => {
  it("벽면", () => expect(typeOf("벽면")).toBe("벽면"));
  it("돌출", () => expect(typeOf("돌출간판")).toBe("돌출"));
  it("옥상", () => expect(typeOf("Roof")).toBe("옥상"));
  it("현수막", () => expect(typeOf("현수막 게시시설")).toBe("현수막"));
  it("입간판", () => expect(typeOf("스탠드형 입간판")).toBe("입간판"));
  it("허가", () => expect(kindOf("허가")).toBe("허가"));
  it("신고", () => expect(kindOf("신고")).toBe("신고"));
  it("면제", () => expect(kindOf("비영리 면제")).toBe("면제"));
  it("빈 구분", () => expect(kindOf("")).toBeNull());
});

describe("점검 대상 판정 (시행령 제36조)", () => {
  it("4층 이상 벽면", () => expect(targetOf({ type: "벽면", floor: 4, width: 3 })).toBe(true));
  it("3층 벽면", () => expect(targetOf({ type: "벽면", floor: 3, width: 3 })).toBe(false));
  it("한 변 10미터 벽면", () => expect(targetOf({ type: "벽면", floor: 1, width: 10 })).toBe(true));
  it("돌출 5미터·1제곱미터", () => expect(targetOf({ type: "돌출", height: 5, area: 1 })).toBe(true));
  it("돌출 4.9미터", () => expect(targetOf({ type: "돌출", height: 4.9, area: 2 })).toBe(false));
  it("옥상은 항상", () => expect(targetOf({ type: "옥상" })).toBe(true));
  it("지주 4미터", () => expect(targetOf({ type: "지주", height: 4 })).toBe(true));
  it("지주 3.5미터", () => expect(targetOf({ type: "지주", height: 3.5 })).toBe(false));
  it("입간판은 비대상", () => expect(targetOf({ type: "입간판", height: 2 })).toBe(false));
});

describe("분류", () => {
  it("정상 행", () => expect(classifyRow(row({})).computed).toBe(true));
  it("대상란 불일치", () => expect(classifyRow(row({ subjectRaw: "아니오" })).subjectMismatch).toBe(true));
  it("대상란 없음", () => expect(classifyRow(row({ subjectRaw: "" })).subjectMissing).toBe(true));
  it("실명 표시 없음", () => expect(classifyRow(row({ realnameRaw: "아니오" })).realnameMissing).toBe(true));
  it("제작자 없음", () => expect(classifyRow(row({ makerRaw: "" })).makerMissing).toBe(true));
  it("기간 역전", () => expect(classifyRow(row({ startRaw: "2026-06-10", endRaw: "2026-06-01" })).periodReverse).toBe(true));
  it("연장이 만료 40일 뒤", () => expect(classifyRow(row({ endRaw: "2026-06-30", extRaw: "2026-08-09" })).extendedLate).toBe(true));
  it("연장이 만료 20일 뒤", () => expect(classifyRow(row({ endRaw: "2026-06-30", extRaw: "2026-07-20" })).extendedLate).toBe(false));
  it("최초 점검 20일 뒤", () => expect(classifyRow(row({ checkReqRaw: "2026-06-30" })).checkLate).toBe(true));
  it("최초 점검 10일 뒤", () => expect(classifyRow(row({ checkReqRaw: "2026-06-20" })).checkLate).toBe(false));
  it("불합격", () => expect(classifyRow(row({ checkResRaw: "불합격" })).failed).toBe(true));
  it("불합격인데 명령 없음", () => expect(classifyRow(row({ checkResRaw: "불합격" })).orderMissing).toBe(true));
  it("명령 없이 강제금", () => expect(classifyRow(row({ chargeRaw: "1" })).chargeNoOrder).toBe(true));
  it("강제금 3회", () => expect(classifyRow(row({ orderRaw: "2026-07-01", fixedRaw: "2026-07-10", chargeRaw: "3" })).chargeOver).toBe(true));
  it("이행일이 명령일보다 앞", () => expect(classifyRow(row({ orderRaw: "2026-07-10", fixedRaw: "2026-07-01" })).fixedBefore).toBe(true));
  it("면제 행은 허가 검사를 건너뜀", () => {
    const c = classifyRow(row({ kindRaw: "면제", noRaw: "", grantRaw: "", realnameRaw: "", subjectRaw: "" }));
    expect(c.exempt).toBe(true);
    expect(c.numberMissing).toBe(false);
    expect(c.realnameMissing).toBe(false);
  });
});

describe("점수·등급", () => {
  it("A+", () => expect(gradeOf(99)).toBe("A+"));
  it("B", () => expect(gradeOf(75)).toBe("B"));
  it("band ready", () => expect(bandOf(95)).toBe("ready"));
  it("band blocked", () => expect(bandOf(95, true)).toBe("blocked"));
});

describe("표본 판정", () => {
  const bad = analyze(SAMPLE_BAD_KO);
  const clean = analyze(SAMPLE_CLEAN_KO);
  const en = analyze(SAMPLE_BAD_EN);
  const enClean = analyze(SAMPLE_CLEAN_EN);
  it("어긋난 대장 75.3 B", () => {
    expect(bad.score).toBe(75.3);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("blocked");
  });
  it("지적 21건(높음 9·보통 9·낮음 3)", () => {
    expect(bad.findings.length).toBe(21);
    expect([bad.stats.highCount, bad.stats.medCount, bad.stats.lowCount]).toEqual([9, 9, 3]);
  });
  it("바로 선 대장 100.0 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
  });
  it("KO·EN 같은 수치", () => {
    expect(en.score).toBe(bad.score);
    expect(en.findings.length).toBe(bad.findings.length);
    expect(enClean.score).toBe(100);
    expect(enClean.findings.length).toBe(0);
  });
  it("점검 대상 9건", () => expect(bad.stats.target).toBe(9));
  it("대상 불일치 지적", () => expect(bad.findings.some((f) => f.code === "subject_mismatch")).toBe(true));
  it("강제금 초과 지적", () => expect(bad.findings.some((f) => f.code === "charge_over")).toBe(true));
  it("기간 만료 지적", () => expect(bad.findings.some((f) => f.code === "period_expired")).toBe(true));
  it("표본 언어 전환", () => {
    expect(sample("bad", "en")).toContain("Permit no");
    expect(sample("clean", "ko")).toContain("허가번호");
  });
});

describe("단계·판정", () => {
  it("바로 선 행은 여덟 단계 충족", () => {
    const st = stageOf(row({}));
    expect(Object.values(st).every(Boolean)).toBe(true);
  });
  it("정상 행", () => expect(rowVerdict(row({}))).toBe("clear"));
  it("대상 불일치는 subject", () => expect(rowVerdict(row({ subjectRaw: "아니오" }))).toBe("subject"));
  it("번호 없으면 permit", () => expect(rowVerdict(row({ noRaw: "" }))).toBe("permit"));
});

describe("내보내기", () => {
  const clean = analyze(SAMPLE_CLEAN_KO);
  it("CSV 머리글", () => {
    const csv = toCsv(clean);
    expect(csv.split("\n")[0]).toContain("허가번호");
    expect(csv.trim().split("\n").length).toBe(13);
  });
  it("CSV 값", () => {
    const csv = toCsv(clean);
    expect(csv).toContain("2029-06-09");
    expect(csv).toContain("합격");
  });
  it("오류 표", () => expect(analyze("가,나\n1,2").ok).toBe(false));
});
