/*!
 * app.js — Signbook 화면. 셈은 sign.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, fmtDate } from "./sign.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const ps = (n) => pl(n, "sign", "signs");
const pn = (n) => pl(n, "finding", "findings");

let state = null;
let filter = "all";
let codeFilter = "all";

const KIND = {
  ko: { 벽면: "벽면", 돌출: "돌출", 옥상: "옥상", 지주: "지주", 애드벌룬: "애드벌룬", 현수막: "현수막", 입간판: "입간판", 교통시설: "교통시설", 기타: "기타" },
  en: { 벽면: "Wall", 돌출: "Projecting", 옥상: "Roof", 지주: "Pole", 애드벌룬: "Balloon", 현수막: "Banner", 입간판: "Sandwich", 교통시설: "Transit", 기타: "Other" },
};
const kindLabel = (k) => (k ? (KIND[EN ? "en" : "ko"][k] || k) : "—");

const PERMIT = {
  ko: { 허가: "허가", 신고: "신고", 면제: "면제" },
  en: { 허가: "Permit", 신고: "Report", 면제: "Exempt" },
};
const permitLabel = (k) => (k ? (PERMIT[EN ? "en" : "ko"][k] || k) : "—");

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `광고물 ${NF.format(s.stats.rows)}건 · 점검대상 ${NF.format(s.stats.target)} · 기간 만료 ${NF.format(s.stats.expired)} · 점검 미실시 ${NF.format(s.stats.checkOpen)} · 위반명령 ${NF.format(s.stats.ordered)} · 기준일 ${s.ruleDate}`,
    empty: "옥외광고물 대장을 기다리는 중입니다.",
    noDoc: "판정할 옥외광고물 대장이 없습니다.",
    badHeader: "머리글에서 허가번호(또는 광고물명·광고주) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 다음 해 안전점검 계획과 표시기간 갱신 일정입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      permit_missing: { title: (d) => `허가·신고번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 실명제 표시·점검증명서·이행강제금과 이 대장을 서로 맞출 수 없습니다. 표시면제 대상이라면 허가구분에 면제를 적으세요.` },
      basis_missing: { title: (d) => `근거법령이 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 도시지역 등에서는 광고물을 표시하려면 시장등의 허가를 받거나 신고해야 합니다(법 제3조①). 근거 조문을 적으세요.` },
      basis_weak: { title: (d) => `근거가 법령이 아닌 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value}”로 적혀 있습니다. 내부 지침은 허가·신고의 근거가 되지 않습니다. 법률·시행령·조례를 확인하세요.` },
      kind_missing: { title: (d) => `허가구분이 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 허가인지 신고인지 면제인지에 따라 기한과 표시 내용이 달라집니다. 구분을 적으세요.` },
      grant_missing: { title: (d) => `허가일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 허가·신고일이 없으면 표시기간과 실명 표시의 기준일을 잡을 수 없습니다.` },
      dept_missing: { title: (d) => `소관부서가 비어 있는 행 ${NF.format(d.n)}건`, text: () => `부서가 없으면 점검 요청과 위반 조치의 주체가 없습니다.` },
      period_missing: { title: (d) => `표시기간이 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 시작일과 종료일이 있어야 만료·연장·철거를 셀 수 있습니다.` },
      period_reverse: { title: (d) => `표시 종료일이 시작일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 두 날짜를 다시 확인하세요.` },
      period_expired: { title: (d) => `기간이 끝났는데 연장도 철거도 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일 지났습니다. 표시기간을 연장하거나 광고물을 철거해야 합니다(법 제10조①).` },
      ext_late: { title: (d) => `연장신청이 만료 전후 30일을 벗어난 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 종료일과 ${NF.format(Math.abs(d.days))}일 떨어져 있습니다. 표시기간 연장은 만료일 전후 30일 이내에 신청합니다(시행령 제10조①).` },
      ext_due: { title: (d) => `만료가 다가오는데 연장신청이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일 남았습니다. 연장 여부를 정하고 안전점검도 함께 받으세요.` },
      realname_missing: { title: (d) => `실명 표시가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 광고물에는 허가·신고번호, 표시기간, 제작자명 등을 표시해야 합니다(법 제16조①).` },
      maker_missing: { title: (d) => `제작자가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 실명제는 제작자명까지 남겨야 성립합니다. 제작업체를 적으세요.` },
      loc_missing: { title: (d) => `소재지가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 위치가 없으면 현장 점검과 철거 대상을 특정할 수 없습니다.` },
      subject_mismatch: { title: (d) => `안전점검 대상 표시가 실제와 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 대상란에는 “${d.value}”로 적혔지만 시행령 제36조 기준으로는 “${d.need}”입니다. 4층 이상 벽면, 한 변 10미터 벽면, 높이 5미터·1제곱미터 돌출간판, 옥상, 높이 4미터 지주·애드벌룬, 현수막 지정게시시설이 대상입니다.` },
      subject_missing: { title: (d) => `안전점검 대상 표시가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 대상 여부를 적어야 점검 기한을 셀 수 있습니다.` },
      check_missing: { title: (d) => `안전점검을 받지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 안전점검 대상인데 점검 기록이 없습니다. 최초로 표시한 경우 표시일부터 15일 이내에 신청합니다(시행령 제37조③1).` },
      check_late: { title: (d) => `최초 점검 신청이 15일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 표시일부터 ${NF.format(d.days)}일 만에 신청했습니다. 늦었다면 사유를 비고에 남기세요.` },
      ext_check_late: { title: (d) => `연장 때 점검 신청이 30일을 벗어난 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 표시기간 연장 시 안전점검은 만료일 전후 30일 이내에 신청합니다(시행령 제37조③2).` },
      check_fail: { title: (d) => `안전점검에 불합격한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 합격하지 못한 광고물은 제거 등 필요한 조치를 명해야 합니다(법 제10조①).` },
      result_missing: { title: (d) => `점검 결과가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 점검일만 있고 합격·불합격이 없으면 다음 조치를 정할 수 없습니다.` },
      cert_missing: { title: (d) => `안전점검증명서가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 합격한 광고물에는 별지 제6호서식 안전점검증명서를 발급합니다(시행령 제37조④).` },
      order_missing: { title: (d) => `불합격인데 위반명령이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 점검에 합격하지 못하면 제거 등 필요한 조치를 명해야 합니다(법 제10조①). 명령일을 적으세요.` },
      order_stale: { title: (d) => `명령 뒤 90일이 지나도 이행이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일이 지났습니다. 이행강제금 부과 전에 상당한 기간을 정해 문서로 계고해야 합니다(법 제10조의3②).` },
      charge_no_order: { title: (d) => `명령 없이 이행강제금을 부과한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이행강제금은 제거 명령을 받고 조치 기간 내 이행하지 않았을 때 부과합니다(법 제10조의3①).` },
      charge_over: { title: (d) => `이행강제금이 1년 2회를 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}회 부과했습니다. 최초 명령일을 기준으로 1년에 2회 이내에서 반복할 수 있습니다(법 제10조의3④).` },
      charge_missing: { title: (d) => `명령이 이행되지 않았는데 강제금이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 명령 뒤 30일이 지났습니다. 계고 뒤 500만원 이하의 이행강제금을 검토하세요(법 제10조의3①).` },
      fixed_before: { title: (d) => `이행일이 명령일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 명령 전에 이행할 수는 없습니다. 두 날짜를 다시 확인하세요.` },
      remove_missing: { title: (d) => `기간이 끝났는데 철거일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 표시기간이 끝난 광고물은 철거해야 합니다. 철거일 또는 연장 허가를 남기세요.` },
      remove_before: { title: (d) => `철거일이 표시 시작일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 날짜가 뒤집혔습니다. 대장과 현장을 함께 확인하세요.` },
      owner_missing: { title: (d) => `광고주나 소재지가 비어 있는 행 ${NF.format(d.n)}건`, text: () => `광고주와 위치가 없으면 명령·강제금·철거의 상대를 특정할 수 없습니다.` },
      retention_missing: { title: (d) => `보존기간이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `기관 기록관리기준표의 보존기간을 적어야 허가대장·점검증명서·조치 기록의 파기 시점을 정할 수 있습니다.` },
      retention_zero: { title: (d) => `보존기간이 0년인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}년으로 적혔습니다. 광고물 기록은 안전사고 때 책임 소재를 증명합니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 다음 해 점검 계획과 표시기간 갱신 일정입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      permit: "허가·신고번호와 근거 조문, 허가일을 채우고 허가구분을 적습니다.",
      period: "표시 종료일을 확인하고 만료 전후 30일 안에 연장을 신청합니다.",
      realname: "광고물에 허가번호·표시기간·제작자명이 보이게 표시하고 대장에 남깁니다.",
      subject: "시행령 제36조 기준으로 대상 여부를 다시 계산해 대상란을 고칩니다.",
      timing: "최초 표시는 15일 안에, 연장은 만료 전후 30일 안에 안전점검을 신청합니다.",
      result: "점검 결과를 적고 합격이면 별지 제6호서식 증명서를 발급합니다.",
      enforce: "불합격·기간 위반에는 제거 명령을 내리고, 불이행이면 계고 뒤 강제금을 부과합니다(1년 2회 이내).",
      keep: "기간이 끝난 광고물의 철거를 확인하고 보존기간을 기록관리기준표와 맞춥니다.",
    },
    report: (r) => [
      `옥외광고물 ${NF.format(r.stats.rows)}건을 허가·신고, 표시기간·연장, 실명제·제작자, 점검 대상 판정, 안전점검 기일, 점검 결과·증명서, 위반 조치·강제금, 철거·기록의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `시행령 제36조 기준으로 안전점검 대상은 ${NF.format(r.stats.target)}건이고, 그 가운데 점검 기록이 없는 광고물은 ${NF.format(r.stats.checkOpen)}건입니다. 표시기간이 끝난 광고물은 ${NF.format(r.stats.expired)}건, 위반명령이 있는 광고물은 ${NF.format(r.stats.ordered)}건, 이행강제금이 부과된 광고물은 ${NF.format(r.stats.charged)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 광고물당 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 광고물은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `보존기간이 비어 있는 광고물은 ${NF.format(r.stats.retentionMissing)}건입니다. 이 도구는 최초 점검 15일(시행령 제37조③1), 연장 전후 30일(제10조①·제37조③2), 이행강제금 1년 2회(법 제10조의3④)를 기준으로 셉니다.`,
      `이 도구는 대장에 적힌 날짜·수치·표시만 셉니다. 광고물의 적법성이나 강제금 액수를 판정하지 않으며, 시장등의 판단과 허가증·안전점검증명서 원본이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}건이 여덟 단계를 모두 채움`,
    dueNote: (n) => `${NF.format(n)}건 · 오늘 2026-12-10`,
    dueLegend: "기간 종료는 오늘까지 남은 날수입니다. 붉은 칸은 기간이 끝났는데 연장·철거가 없거나, 점검 대상인데 점검 기록이 없거나 불합격이거나, 실명 표시·보존기간이 빈 행입니다.",
    dueEmpty: "광고물을 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}건`,
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. “기간”은 만료·역전·연장 누락, “실명”은 번호·제작자 표시 누락, “점검”은 대상 판정·신청 기일·미실시, “조치”는 명령·강제금, “기록”은 철거·보존 누락 행입니다.` : "—"),
    band: {
      ready: "허가·기간·점검·조치가 갖춰진 광고물 대장 — 남은 것은 다음 해 점검 계획",
      partial: "광고물은 등록됐지만 기간·점검·조치 기록이 얇은 대장",
      poor: "아직 광고물 대장이 아닌 목록 — 허가번호·표시기간·점검대상부터 세우세요",
      blocked: "대상인데 점검을 받지 않았거나 기간이 끝난 광고물이 있는 대장 — 그 건부터 보세요",
    },
    verdict: { permit: "허가", period: "기간", realname: "실명", subject: "대상", timing: "점검", result: "결과", enforce: "조치", keep: "기록", clear: "정상" },
    countCell: (n) => NF.format(n),
    termCell: (row) => {
      if (row.cells.end === null) return "—";
      const d = row.cells.daysLeft;
      if (d === null) return fmtDate(row.cells.end);
      if (d < 0) return EN ? `ended ${NF.format(-d)} d ago` : `${NF.format(-d)}일 지남`;
      return EN ? `${NF.format(d)} d left` : `${NF.format(d)}일 남음`;
    },
    targetCell: (row) => (row.cells.computed ? (EN ? "yes" : "대상") : EN ? "no" : "비대상"),
    realCell: (row) => (row.cells.realname ? (EN ? "marked" : "표시") : EN ? "none" : "없음"),
    checkCell: (row) => {
      if (!row.cells.computed) return "—";
      if (row.cells.failed) return EN ? "failed" : "불합격";
      if (row.cells.check === null) return EN ? "not checked" : "미실시";
      return fmtDate(row.cells.check);
    },
    keepCell: (row) => {
      if (row.cells.remove !== null) return EN ? `removed ${fmtDate(row.cells.remove)}` : `${fmtDate(row.cells.remove)} 철거`;
      if (row.cells.retention === null) return "—";
      return `${NF.format(row.cells.retention)}${EN ? " yr" : "년"}`;
    },
  },
  en: {
    ready: (s) => `${ps(s.stats.rows)} · ${NF.format(s.stats.target)} in scope · ${NF.format(s.stats.expired)} ended · ${NF.format(s.stats.checkOpen)} unchecked · ${NF.format(s.stats.ordered)} ordered · reference ${s.ruleDate}`,
    empty: "Waiting for an outdoor advertising register.",
    noDoc: "No outdoor advertising register to judge.",
    badHeader: "No permit number (or sign/advertiser) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is next year's inspection plan and the renewal schedule.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      permit_missing: { title: (d) => `${NF.format(d.n)} rows without a permit or report number`, text: () => `Without a number the real-name mark, the inspection certificate and any charge cannot be matched to this register. If the display is exempt, write exempt in the permit type.` },
      basis_missing: { title: (d) => `${NF.format(d.n)} rows without a legal basis`, text: (d) => `“${d.sample || "—"}” — in urban areas a sign needs the mayor's permit or a report (Act art. 3(1)). Write the article.` },
      basis_weak: { title: (d) => `${NF.format(d.n)} rows whose basis is not law`, text: (d) => `“${d.sample || "—"}” — recorded as “${d.value}”. An internal guideline is not a basis; check the act, decree or ordinance.` },
      kind_missing: { title: (d) => `${NF.format(d.n)} rows without a permit type`, text: (d) => `“${d.sample || "—"}” — permit, report or exempt changes the deadlines and what must be displayed.` },
      grant_missing: { title: (d) => `${NF.format(d.n)} rows without a permit date`, text: (d) => `“${d.sample || "—"}” — without it the display term and the real-name mark have no starting point.` },
      dept_missing: { title: (d) => `${NF.format(d.n)} rows without a department`, text: () => `Without a department nobody owns the inspection request and the enforcement.` },
      period_missing: { title: (d) => `${NF.format(d.n)} rows without a display term`, text: (d) => `“${d.sample || "—"}” — start and end dates are needed to count expiry, extension and removal.` },
      period_reverse: { title: (d) => `${NF.format(d.n)} rows ending before they start`, text: (d) => `“${d.sample || "—"}” — check both dates.` },
      period_expired: { title: (d) => `${NF.format(d.n)} rows expired with no extension or removal`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days have passed. Extend the display or take the sign down (Act art. 10(1)).` },
      ext_late: { title: (d) => `${NF.format(d.n)} extensions outside 30 days of expiry`, text: (d) => `“${d.sample || "—"}” — ${NF.format(Math.abs(d.days))} days from the end date. An extension is applied for within 30 days before or after expiry (Decree art. 10(1)).` },
      ext_due: { title: (d) => `${NF.format(d.n)} rows nearing expiry without an extension`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days left. Decide the extension and book the safety check with it.` },
      realname_missing: { title: (d) => `${NF.format(d.n)} rows without a real-name mark`, text: (d) => `“${d.sample || "—"}” — a sign displays the permit or report number, the display term and the maker (Act art. 16(1)).` },
      maker_missing: { title: (d) => `${NF.format(d.n)} rows without a maker`, text: (d) => `“${d.sample || "—"}” — the real-name rule needs the maker too. Record the fabricator.` },
      loc_missing: { title: (d) => `${NF.format(d.n)} rows without a location`, text: (d) => `“${d.sample || "—"}” — without a location the field check and the removal have no target.` },
      subject_mismatch: { title: (d) => `${NF.format(d.n)} rows whose scope mark is wrong`, text: (d) => `“${d.sample || "—"}” — marked “${d.value}” but under Decree art. 36 it is “${d.need}”. In scope: wall signs on the 4th floor or above, wall signs 10 metres or more on a side, projecting signs 5 metres high and 1 square metre or more, roof signs, pole signs and balloons 4 metres or more, and designated banner frames.` },
      subject_missing: { title: (d) => `${NF.format(d.n)} rows without a scope mark`, text: (d) => `“${d.sample || "—"}” — the scope decides the inspection deadline.` },
      check_missing: { title: (d) => `${NF.format(d.n)} signs never inspected`, text: (d) => `“${d.sample || "—"}” — in scope but no inspection recorded. The first inspection is requested within 15 days of display (Decree art. 37(3)1).` },
      check_late: { title: (d) => `${NF.format(d.n)} first inspections requested after 15 days`, text: (d) => `“${d.sample || "—"}” — requested ${NF.format(d.days)} days after display. Note the reason if it was late.` },
      ext_check_late: { title: (d) => `${NF.format(d.n)} extension inspections outside 30 days`, text: (d) => `“${d.sample || "—"}” — on extension the inspection is requested within 30 days of expiry (Decree art. 37(3)2).` },
      check_fail: { title: (d) => `${NF.format(d.n)} signs that failed inspection`, text: (d) => `“${d.sample || "—"}” — a sign that fails must be removed or otherwise put right (Act art. 10(1)).` },
      result_missing: { title: (d) => `${NF.format(d.n)} rows without a result`, text: (d) => `“${d.sample || "—"}” — a date with no pass or fail leaves the next step undecided.` },
      cert_missing: { title: (d) => `${NF.format(d.n)} rows without a certificate`, text: (d) => `“${d.sample || "—"}” — a passing sign gets the Form 6 inspection certificate (Decree art. 37(4)).` },
      order_missing: { title: (d) => `${NF.format(d.n)} failed signs with no order`, text: (d) => `“${d.sample || "—"}” — a failed inspection calls for removal or another measure (Act art. 10(1)). Record the order date.` },
      order_stale: { title: (d) => `${NF.format(d.n)} orders unenforced after 90 days`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days have passed. Before any charge, set a period and warn in writing (Act art. 10-3(2)).` },
      charge_no_order: { title: (d) => `${NF.format(d.n)} charges imposed without an order`, text: (d) => `“${d.sample || "—"}” — a charge follows failure to comply with a removal order (Act art. 10-3(1)).` },
      charge_over: { title: (d) => `${NF.format(d.n)} rows charged more than twice a year`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)} charges. From the first order the charge may repeat at most twice a year (Act art. 10-3(4)).` },
      charge_missing: { title: (d) => `${NF.format(d.n)} unenforced orders with no charge`, text: (d) => `“${d.sample || "—"}” — 30 days after the order. Consider a warning and a charge of up to 5 million won (Act art. 10-3(1)).` },
      fixed_before: { title: (d) => `${NF.format(d.n)} rows remedied before the order`, text: (d) => `“${d.sample || "—"}” — nothing can be remedied before it is ordered. Check both dates.` },
      remove_missing: { title: (d) => `${NF.format(d.n)} expired signs not removed`, text: (d) => `“${d.sample || "—"}” — a sign whose term ended must come down. Record the removal or the extension.` },
      remove_before: { title: (d) => `${NF.format(d.n)} rows removed before they were displayed`, text: (d) => `“${d.sample || "—"}” — the dates are reversed. Check the register against the site.` },
      owner_missing: { title: (d) => `${NF.format(d.n)} rows without an advertiser or location`, text: () => `Without them an order, a charge or a removal has no addressee.` },
      retention_missing: { title: (d) => `${NF.format(d.n)} rows without a retention period`, text: () => `The records schedule fixes when the permit ledger, certificates and enforcement records may be destroyed.` },
      retention_zero: { title: (d) => `${NF.format(d.n)} rows with zero retention`, text: (d) => `“${d.sample || "—"}” — recorded as ${NF.format(d.value)} years. Sign records prove who was responsible after an accident.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points were lost. What remains is next year's inspection plan and the renewal schedule.",
    fixNote: (n) => `${pn(n)} to check`,
    next: {
      permit: "Fill the number, the legal article and the permit date, and mark the permit type.",
      period: "Check the end date and apply for an extension within 30 days of expiry.",
      realname: "Show the permit number, display term and maker on the sign and record it in the register.",
      subject: "Recalculate the scope under Decree art. 36 and correct the scope column.",
      timing: "Request the first inspection within 15 days of display, and on extension within 30 days of expiry.",
      result: "Record the result and, on a pass, issue the Form 6 certificate.",
      enforce: "Order removal for a failed or expired sign, and warn then charge on non-compliance (twice a year at most).",
      keep: "Confirm removal of expired signs and set retention to match the records schedule.",
    },
    report: (r) => [
      `${ps(r.stats.rows)} were set against eight signals — permit and report, display term and extension, real-name mark and maker, inspection scope, inspection timing, result and certificate, enforcement, and removal and records (reference ${r.ruleDate}).`,
      `Under Decree art. 36, ${NF.format(r.stats.target)} are in inspection scope and ${NF.format(r.stats.checkOpen)} of those have no inspection recorded. ${NF.format(r.stats.expired)} displays have ended, ${NF.format(r.stats.ordered)} carry a removal order and ${NF.format(r.stats.charged)} were charged.`,
      `${NF.format(r.stats.findings)} findings (high ${NF.format(r.stats.highCount)}, medium ${NF.format(r.stats.medCount)}, low ${NF.format(r.stats.lowCount)}). The average sign scores ${d1(r.stats.avgRow)}; the lowest is ${r.stats.worst ? `row ${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `${NF.format(r.stats.retentionMissing)} signs leave retention blank. The tool counts against the 15-day first inspection (Decree art. 37(3)1), the 30-day extension window (arts. 10(1) and 37(3)2) and the twice-a-year charge (Act art. 10-3(4)).`,
      `The tool only counts the dates, numbers and marks written in the register. It does not judge whether a sign was lawful or a charge correct; the mayor's decision and the certificate come first. This page is not an audit or an evaluation.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Please select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `${NF.format(n)} rows read.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} signs`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} complete all eight stages`,
    dueNote: (n) => `${NF.format(n)} signs · today 2026-12-10`,
    dueLegend: "Term end shows the days left. A red cell marks an ended display with no extension or removal, an in-scope sign with no inspection or a failed one, a missing real-name mark, or a blank retention.",
    dueEmpty: "No signs could be read.",
    identNote: (n) => `${NF.format(n)} signs`,
    identHint: (n) => (n ? `Showing ${NF.format(n)}. “Term” covers expiry, a reversed term or a missing extension; “Name” a missing number or maker mark; “Check” the scope mark, the request deadline or no inspection; “Action” orders and charges; “Records” removal and retention.` : "—"),
    band: {
      ready: "A sign register with terms, inspections and enforcement in place — what remains is next year's plan.",
      partial: "Signs are registered, but the term, inspection and enforcement records are thin.",
      poor: "Not yet a sign register — start with the number, the display term and the scope.",
      blocked: "A register with an in-scope sign never inspected or an ended display — look at that one first.",
    },
    verdict: { permit: "Permit", period: "Term", realname: "Name", subject: "Scope", timing: "Check", result: "Result", enforce: "Action", keep: "Records", clear: "Clear" },
    countCell: (n) => NF.format(n),
    termCell: (row) => {
      if (row.cells.end === null) return "—";
      const d = row.cells.daysLeft;
      if (d === null) return fmtDate(row.cells.end);
      if (d < 0) return `ended ${NF.format(-d)} d ago`;
      return `${NF.format(d)} d left`;
    },
    targetCell: (row) => (row.cells.computed ? "yes" : "no"),
    realCell: (row) => (row.cells.realname ? "marked" : "none"),
    checkCell: (row) => {
      if (!row.cells.computed) return "—";
      if (row.cells.failed) return "failed";
      if (row.cells.check === null) return "not checked";
      return fmtDate(row.cells.check);
    },
    keepCell: (row) => {
      if (row.cells.remove !== null) return `removed ${fmtDate(row.cells.remove)}`;
      if (row.cells.retention === null) return "—";
      return `${NF.format(row.cells.retention)} yr`;
    },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  state = null;
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#score-note").textContent = "—";
  $("#axes-note").textContent = "—";
  $("#gate").textContent = "—";
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#row-chart").innerHTML = "";
  $("#due-table tbody").innerHTML = "";
  $("#stage-grid").innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  for (const id of ["#k-rows", "#k-target", "#k-expired", "#k-open", "#k-force"]) $(id).textContent = "—";
  $("#map-note").textContent = "—";
  $("#due-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#fix-note").textContent = "—";
  $("#input-status").textContent = t.empty;
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) { renderEmpty(); return; }
  const r = analyze(text);
  if (!r.ok) {
    renderEmpty();
    $("#input-status").textContent = r.error === "header" ? t.badHeader : r.error === "empty" ? t.emptyTable : t.noDoc;
    return;
  }
  state = r;
  render();
}

function render() {
  const r = state;
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDue(r);
  renderStages(r);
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
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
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
  if (data.kind) data.kind = kindLabel(data.kind);
  const yn = (v) => (v === "yes" ? (EN ? "yes" : "예") : v === "no" ? (EN ? "no" : "아니오") : v);
  if (data.value !== undefined) data.value = yn(data.value);
  if (data.need !== undefined) data.need = yn(data.need);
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
  for (const row of r.rows) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${row.score}`;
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
  $("#k-target").textContent = t.countCell(r.stats.target);
  $("#k-expired").textContent = t.countCell(r.stats.expired);
  $("#k-open").textContent = t.countCell(r.stats.checkOpen);
  $("#k-force").textContent = t.countCell(r.stats.ordered);
  
}

function renderDue(r) {
  const tb = $("#due-table tbody");
  tb.innerHTML = "";
  $("#due-note").textContent = r.rows.length ? t.dueNote(r.rows.length) : t.dueEmpty;
  $("#due-legend").textContent = t.dueLegend;
  for (const row of r.rows) {
    const tr = document.createElement("tr");
    const off = row.flags.period || row.flags.timing || row.flags.realname || row.flags.keep;
    if (off) tr.dataset.k = "over";
    const cells = [
      [clip(row.title, 26), ""],
      [kindLabel(row.kind), row.flags.permit ? "over" : ""],
      [t.termCell(row), row.flags.period ? "over" : ""],
      [t.realCell(row), row.flags.realname ? "over" : ""],
      [t.checkCell(row), row.flags.timing ? "over" : ""],
      [t.keepCell(row), row.flags.keep ? "over" : ""],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "over") td.dataset.k = "over";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function verdictOf(row) {
  for (const a of AXES) if (row.flags[a.key]) return a.key;
  return "clear";
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Sign" : "광고물";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const filled = AXES.filter((a) => !row.flags[a.key]).length;
    if (filled === 8) full++;
    const verdict = verdictOf(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.title} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.title, 18);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const bad = row.flags[stage.key];
      cell.dataset.k = bad ? "late" : "stage";
      cell.dataset.on = bad ? "0" : "1";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : row.flags[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = EN ? "No sign matches this filter." : "조건에 맞는 광고물이 없습니다.";
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = verdictOf(row);
    const cells = [
      [clip(row.title, 26), ""],
      [kindLabel(row.kind), row.flags.subject ? "bad" : ""],
      [permitLabel(row.cells.permit), row.flags.permit ? "bad" : ""],
      [t.termCell(row), row.flags.period ? "bad" : ""],
      [t.checkCell(row), row.flags.timing ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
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
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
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
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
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
  if (focus) $("#scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function findingsJson(r) {
  return JSON.stringify({
    tool: "signbook",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    axes: r.axes,
    stats: r.stats,
    findings: r.findings,
    rows: r.rows,
  }, null, 2);
}

function findingsMd(r) {
  const lines = [
    EN ? `# Outdoor advertising register report — ${r.score.toFixed(1)} ${r.grade}` : `# 옥외광고물 대장 판정 — ${r.score.toFixed(1)} ${r.grade}`,
    "",
    ...t.report(r).map((l, i) => `${i + 1}. ${l}`),
    "",
    EN ? "## Findings" : "## 지적",
    "",
    ...r.findings.map((f) => {
      const { title, text } = findingText(f);
      return `- **${t.sev[f.severity]}** ${title} — ${text}`;
    }),
    "",
    EN ? "## Per sign" : "## 광고물별",
    "",
    `| ${EN ? "No." : "행"} | ${EN ? "Sign" : "광고물명"} | ${EN ? "Type" : "종류"} | ${EN ? "Score" : "점수"} |`,
    "|---|---|---|---|",
    ...r.rows.map((row) => `| ${row.i} | ${row.title} | ${kindLabel(row.kind)} | ${d1(row.score)} |`),
  ];
  return lines.join("\n") + "\n";
}

function wire() {
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    renderEmpty();
  });
  $("#run-btn").addEventListener("click", run);
  $("#doc-text").addEventListener("input", () => {
    clearTimeout(wire._t);
    wire._t = setTimeout(run, 350);
  });
  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("#input-status").textContent = t.fileBig; return; }
    try {
      $("#doc-text").value = await file.text();
      run();
      $("#input-status").textContent = t.fileOk(state ? state.stats.rows : 0);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });
  for (const b of $$("#sample-bad, #sample-bad-2")) b.addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  for (const b of $$(".seg")) {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      for (const x of $$(".seg")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderFindings(state);
    });
  }
  for (const b of $$(".seg2")) {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      for (const x of $$(".seg2")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderIdentTable(state);
    });
  }
  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => { if (state) { download("signbook-report.txt", reportText(), "text/plain;charset=utf-8"); $("#report-status").textContent = t.savedTxt; } });
  $("#export-json").addEventListener("click", () => { if (state) { download("signbook-report.json", findingsJson(state), "application/json;charset=utf-8"); $("#report-status").textContent = t.savedJson; } });
  $("#export-md").addEventListener("click", () => { if (state) { download("signbook-report.md", findingsMd(state), "text/markdown;charset=utf-8"); $("#report-status").textContent = t.savedMd; } });
  $("#export-csv").addEventListener("click", () => { if (state) { download("signbook-rows.csv", toCsv(state), "text/csv;charset=utf-8"); $("#report-status").textContent = t.savedCsv; } });
  $("#print-report").addEventListener("click", () => window.print());
  useSample("bad", false);
}

wire();
