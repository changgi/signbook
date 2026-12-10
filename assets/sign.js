/*!
 * sign.js — 옥외광고물 표시·안전점검·정비 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거 (2026-12-10 시행본)
 *  · 「옥외광고물 등의 관리와 옥외광고산업 진흥에 관한 법률」 제3조①: 도시지역·문화유산 보호구역·보전산지·
 *    자연공원·도로·철도·공항·하천 등에서 광고물등을 표시·설치하려면 시장등의 허가를 받거나 신고한다.
 *  · 제8조①: 표시·설치 기간이 30일 이내인 비영리 목적 광고물등은 허가·신고와 금지·제한이 적용되지 않는다.
 *  · 제16조①: 허가를 받거나 신고한 자는 광고물에 허가·신고번호, 표시기간, 제작자명 등을 표시한다(광고물 실명제).
 *  · 제9조①·시행령 제36조: 4층 이상에 설치하는 벽면 이용 간판, 한 변 10미터 이상인 벽면 간판, 높이 5미터 이상이고
 *    한 면 1제곱미터 이상인 돌출간판, 옥상간판, 높이 4미터 이상인 지주 이용 간판·공공시설물·교통시설 이용 광고물·
 *    현수막 지정게시시설, 높이 4미터 이상 게시시설의 애드벌룬은 안전점검 대상이다.
 *  · 시행령 제37조②③: 안전점검은 ① 최초로 표시한 경우 ② 규격·자재·위치 변경 ③ 표시기간 연장 ④ 공공목적 광고물의
 *    3년 경과 때 받는다. 신청 기일은 최초·변경은 표시·변경일부터 15일 이내, 연장은 표시기간 만료일 전후 30일 이내,
 *    공공목적은 3년 경과일 전후 30일 이내다. 합격하면 별지 제6호서식 안전점검증명서를 발급한다(제37조④).
 *  · 시행령 제10조①: 표시기간을 연장하려면 만료일 전후 30일 이내에 신청하거나 신고한다.
 *  · 제10조①: 허가·신고·금지·제한을 위반하거나 안전점검에 합격하지 못한 광고물등은 제거 등 필요한 조치를 명한다.
 *  · 제10조의3①④: 명령을 받고 조치 기간 내 이행하지 않으면 500만원 이하의 이행강제금을 부과·징수하며,
 *    최초 명령일을 기준으로 1년에 2회 이내에서 반복한다. 부과 전에 상당한 기간을 정해 문서로 계고한다(②).
 *  · 제13조①: 거짓·부정한 방법, 허가·신고 기준 위반, 금지 지역·금지광고물 위반 등이면 허가를 취소하거나 신고를 반려한다.
 *
 * 이 도구는 대장에 적힌 날짜·수치·표시만 셉니다. 광고물의 적법성이나 이행강제금 액수를 판정하지 않으며,
 * 시장등의 판단과 허가증·안전점검증명서 원본이 우선합니다. 보존기간은 기관 기록관리기준표를 따릅니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  firstDays: 15,      /* 시행령 제37조③1 — 최초 표시·변경일부터 15일 이내 점검 신청 */
  extWindow: 30,      /* 시행령 제10조①·제37조③2 — 만료일 전후 30일 */
  publicYears: 3,     /* 시행령 제37조②3의2 — 공공목적 광고물 3년 */
  chargeCap: 2,       /* 법 제10조의3④ — 1년에 2회 이내 */
  chargeMax: 5000000, /* 법 제10조의3① — 500만원 이하 */
  wallFloor: 4,       /* 시행령 제36조1가 — 4층 이상 벽면 간판 */
  wallSide: 10,       /* 시행령 제36조1나 — 한 변 10미터 이상 */
  protrudeH: 5,       /* 시행령 제36조2 — 돌출간판 높이 5미터 */
  protrudeA: 1,       /* 시행령 제36조2 — 한 면 1제곱미터 */
  poleH: 4,           /* 시행령 제36조4 — 지주·애드벌룬 높이 4미터 */
};

export const AXES = [
  { key: "permit", ko: "허가·신고", en: "Permit & report", max: 12 },
  { key: "period", ko: "표시기간·연장", en: "Display term", max: 12 },
  { key: "realname", ko: "실명제·제작자", en: "Real-name mark", max: 12 },
  { key: "subject", ko: "점검 대상 판정", en: "Inspection scope", max: 10 },
  { key: "timing", ko: "안전점검 기일", en: "Inspection timing", max: 14 },
  { key: "result", ko: "점검 결과·증명서", en: "Result & certificate", max: 10 },
  { key: "enforce", ko: "위반 조치·강제금", en: "Enforcement", max: 16 },
  { key: "keep", ko: "철거·기록", en: "Removal & records", max: 14 },
];

export const STAGES = [
  { key: "permit", ko: "허가", en: "Permit" },
  { key: "period", ko: "기간", en: "Term" },
  { key: "realname", ko: "실명", en: "Name" },
  { key: "subject", ko: "대상", en: "Scope" },
  { key: "timing", ko: "점검", en: "Check" },
  { key: "result", ko: "결과", en: "Result" },
  { key: "enforce", ko: "조치", en: "Action" },
  { key: "keep", ko: "기록", en: "Records" },
];

const COLS = {
  no: ["허가번호", "신고번호", "허가 no", "permit no", "report no", "licence no", "no"],
  name: ["광고물명", "광고물", "간판명", "표시내용", "sign", "sign name", "content", "title"],
  target: ["광고주", "광고물소유자", "표시자", "업체", "advertiser", "owner", "client"],
  maker: ["제작자", "제작업체", "제작자명", "maker", "fabricator", "producer"],
  dept: ["소관부서", "부서", "담당부서", "department", "unit", "division"],
  loc: ["소재지", "위치", "설치장소", "장소", "location", "site", "address"],
  basis: ["근거법령", "근거", "법령", "basis", "legal basis", "authority"],
  type: ["광고물종류", "종류", "형태", "type", "kind", "sign type"],
  height: ["설치높이", "높이", "지면높이", "height", "height (m)", "installed height"],
  width: ["가로", "한변", "가로길이", "width", "width (m)", "longest side"],
  area: ["면적", "면적㎡", "한면면적", "area", "area (m2)", "area (㎡)"],
  floor: ["층수", "설치층", "층", "floor", "storey", "stories"],
  kind: ["허가구분", "구분", "허가종류", "permit type", "category", "approval type"],
  grant: ["허가일", "신고일", "허가결정일", "permit date", "permitted", "reported on"],
  start: ["표시시작일", "표시기간시작", "게시시작일", "display start", "start", "from"],
  end: ["표시종료일", "표시기간종료", "게시종료일", "display end", "end", "until"],
  ext: ["연장신청일", "표시기간연장", "연장일", "extension", "extended on", "renewal"],
  realname: ["실명표시", "실명제", "번호표시", "real name", "real-name mark", "marked"],
  subject: ["점검대상", "안전점검대상", "대상여부", "inspection target", "target", "target sign", "subject to check"],
  checkReq: ["점검신청일", "검사신청일", "점검요청일", "inspection request", "check request", "requested on", "applied"],
  check: ["점검일", "안전점검일", "검사일", "inspection date", "inspected on", "checked"],
  checkRes: ["점검결과", "검사결과", "합격여부", "result", "inspection result", "pass"],
  cert: ["증명서", "안전점검증명서", "증명서번호", "certificate", "certificate no", "form 6"],
  order: ["위반명령일", "명령일", "시정명령일", "order date", "ordered on", "notice date"],
  fixed: ["이행일", "조치일", "시정일", "remedied", "remedied on", "fixed on", "complied"],
  charge: ["이행강제금", "강제금횟수", "부과횟수", "charges", "charge count", "penalty count"],
  remove: ["철거일", "제거일", "철거완료일", "removed", "removed on", "removal date", "taken down"],
  retention: ["보존기간", "보존연한", "retention", "retention period", "retention years", "retention (yr)", "retention yr"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(예|있음|완료|확인|표시|발급|설치|합격|이행|충족|갖춤|y|yes|done|ok|pass|passed|shown|confirmed|complete|met|issued|installed|marked|complied)/i;
const NO_WORD = /(없음|없|아니오|미비|누락|불충분|미표시|미발급|미이행|불합격|(?:^|\s)no($|\s)|not\s|none|missing|absent|incomplete|fail|failed)/i;

const TYPE_ALIASES = [
  { key: "벽면", rx: /(벽면|부착|wall)/i },
  { key: "돌출", rx: /(돌출|protrud|projecting)/i },
  { key: "옥상", rx: /(옥상|roof)/i },
  { key: "지주", rx: /(지주|입주|기둥|pole|pylon)/i },
  { key: "애드벌룬", rx: /(애드벌룬|기구|balloon|blimp)/i },
  { key: "현수막", rx: /(현수막|banner)/i },
  { key: "입간판", rx: /(입간판|스탠드|sandwich|a-board|standing)/i },
  { key: "교통시설", rx: /(교통시설|버스|택시|정류장|transit|bus|taxi)/i },
];

const KIND_ALIASES = [
  { key: "면제", rx: /(면제|비영리|exempt|non-?profit)/i },
  { key: "신고", rx: /(신고|report|declare)/i },
  { key: "허가", rx: /(허가|permit|licen[cs]e)/i },
];

function num(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).replace(/[,\s㎡m²제곱미터미터]/g, "").replace(/[^0-9.\-]/g, "");
  if (s === "" || s === "-" || s === ".") return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function parseNumber(raw) {
  return num(raw);
}

export function typeOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const t of TYPE_ALIASES) if (t.rx.test(s)) return t.key;
  return "기타";
}

export function kindOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const k of KIND_ALIASES) if (k.rx.test(s)) return k.key;
  return null;
}

/* 시행령 제36조 — 안전점검 대상인가 */
export function targetOf({ type, height, width, area, floor }) {
  if (!type) return false;
  if (type === "벽면") return (floor !== null && floor >= LIMITS.wallFloor) || (width !== null && width >= LIMITS.wallSide);
  if (type === "돌출") return height !== null && height >= LIMITS.protrudeH && area !== null && area >= LIMITS.protrudeA;
  if (type === "옥상") return true;
  if (type === "지주") return height !== null && height >= LIMITS.poleH;
  if (type === "애드벌룬") return height !== null && height >= LIMITS.poleH;
  if (type === "현수막") return true;
  if (type === "교통시설") return true;
  return false;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/^(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})[-./](\d{1,2})$/);
  if (m) return Date.UTC(2026, +m[1] - 1, +m[2]);
  return null;
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

export function daysBetween(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return null;
  return Math.round((b - a) / 86400000);
}

export function hasText(raw) {
  const s = norm(raw);
  return s !== "" && !NONE.test(low(s));
}

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const cands = [["\t", (line.match(/\t/g) || []).length], [",", (line.match(/,/g) || []).length], [";", (line.match(/;/g) || []).length]];
  cands.sort((a, b) => b[1] - a[1]);
  return cands[0][1] > 0 ? cands[0][0] : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim());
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
  if (map.no === undefined && map.name === undefined && map.target === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

const round1 = (v) => Math.round(v * 10) / 10;

const yes = (raw) => hasText(raw) && YES_WORD.test(norm(raw)) && !NO_WORD.test(norm(raw));

/* 예/아니오 칸 — "No"도 적힌 값으로 읽는다(비어 있음과 구분). */
const markOf = (raw) => {
  const s = norm(raw);
  if (!s || /^(없음|없|미기재|미정|해당없음|비해당|-|—)$/i.test(s)) return null;
  if (/^(예|있음|대상|y|yes|true|o)$/i.test(s)) return true;
  if (/^(아니오|아니요|미대상|비대상|n|no|false|x)$/i.test(s)) return false;
  return yes(s) ? true : /(아니오|비대상|no\b)/i.test(s) ? false : null;
};

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const type = typeOf(row.typeRaw);
  const kind = kindOf(row.kindRaw);
  const height = num(row.heightRaw);
  const width = num(row.widthRaw);
  const area = num(row.areaRaw);
  const floor = num(row.floorRaw);

  const grant = parseDate(row.grantRaw);
  const start = parseDate(row.startRaw);
  const end = parseDate(row.endRaw);
  const ext = parseDate(row.extRaw);
  const checkReq = parseDate(row.checkReqRaw);
  const check = parseDate(row.checkRaw);
  const order = parseDate(row.orderRaw);
  const fixed = parseDate(row.fixedRaw);
  const remove = parseDate(row.removeRaw);
  const retention = num(row.retentionRaw);
  const charge = num(row.chargeRaw);

  const computed = targetOf({ type, height, width, area, floor });
  const marked = markOf(row.subjectRaw);
  const exempt = kind === "면제";
  const expired = end !== null && end < TODAY;
  const daysLeft = end === null ? null : daysBetween(TODAY, end);
  const resText = norm(row.checkResRaw);
  const passed = /(합격|적합|pass)/i.test(resText) && !NO_WORD.test(resText);
  const failed = /(불합격|부적합|fail)/i.test(resText);
  const realMarked = yes(row.realnameRaw);
  const certIssued = hasText(row.certRaw) && !NO_WORD.test(norm(row.certRaw));

  const extGapEnd = ext === null || end === null ? null : daysBetween(end, ext);
  const extInWindow = extGapEnd !== null && Math.abs(extGapEnd) <= LIMITS.extWindow;
  const firstDue = start === null ? null : daysBetween(start, checkReq === null ? TODAY : checkReq);
  const checkLate = computed && checkReq !== null && ext === null && firstDue !== null && firstDue > LIMITS.firstDays;
  const extCheckLate = computed && checkReq !== null && ext !== null && !extInWindow && Math.abs(extGapEnd) > LIMITS.extWindow;
  const checkMissing = computed && !exempt && check === null && checkReq === null && (start === null || daysBetween(start, TODAY) > LIMITS.firstDays);
  const orderOpen = order !== null && fixed === null;
  const orderAge = order === null ? null : daysBetween(order, TODAY);

  return {
    type, kind, height, width, area, floor, computed, marked, exempt,
    grant, start, end, ext, checkReq, check, order, fixed, remove, retention, charge,
    expired, daysLeft, extGapEnd, extInWindow, firstDue, checkLate, extCheckLate, checkMissing,
    passed, failed, realMarked, certIssued, orderOpen, orderAge,
    hasNo: hasText(row.noRaw), hasName: hasText(row.nameRaw) || hasText(row.targetRaw),
    hasTarget: hasText(row.targetRaw), hasMaker: hasText(row.makerRaw), hasDept: hasText(row.deptRaw),
    hasBasis: hasText(row.basisRaw), hasLoc: hasText(row.locRaw),
    ownerMissing: !hasText(row.targetRaw) || !hasText(row.locRaw),
    numberMissing: !exempt && !hasText(row.noRaw),
    basisMissing: !hasText(row.basisRaw),
    kindMissing: !exempt && kind === null,
    grantMissing: !exempt && grant === null,
    periodMissing: start === null || end === null,
    periodReverse: start !== null && end !== null && end < start,
    extendedLate: ext !== null && end !== null && !extInWindow,
    extOpen: expired && ext === null && remove === null,
    extDue: ext === null && end !== null && daysLeft !== null && daysLeft >= 0 && daysLeft <= LIMITS.extWindow,
    realnameMissing: !exempt && !realMarked,
    makerMissing: !exempt && !hasText(row.makerRaw),
    subjectMismatch: !exempt && marked !== null && marked !== computed,
    subjectMissing: !exempt && marked === null && computed,
    resultMissing: check !== null && !hasText(row.checkResRaw),
    certMissing: computed && passed && !certIssued,
    orderMissing: computed && failed && order === null,
    orderStale: orderOpen && orderAge !== null && orderAge > 90,
    chargeNoOrder: charge !== null && charge > 0 && order === null,
    chargeOver: charge !== null && charge > LIMITS.chargeCap,
    chargeMissing: orderOpen && (charge === null || charge <= 0) && orderAge !== null && orderAge > 30,
    fixedBefore: fixed !== null && order !== null && fixed < order,
    removeMissing: expired && ext === null && remove === null,
    removeBefore: remove !== null && start !== null && remove < start,
    retentionMissing: retention === null,
    retentionZero: retention !== null && retention <= 0,
    note: norm(row.noteRaw),
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

const BLOCKING = ["permit_missing", "period_missing", "subject_mismatch", "check_missing", "check_fail", "order_missing", "remove_missing", "charge_no_order"];

/* ── 판정 ─────────────────────────────────────────────── */
export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.nameRaw || r.targetRaw || r.noRaw || `#${r.i}` };

    /* 1 — 허가·신고 */
    if (c.numberMissing) { flag("permit", r.i); add("permit_missing", "high", r.i, who); }
    if (c.basisMissing) { flag("permit", r.i); add("basis_missing", "high", r.i, who); }
    else if (!/법|령|규칙|조례|act|law|decree|rule|ordinance/i.test(r.basisRaw)) {
      flag("permit", r.i); add("basis_weak", "med", r.i, { sample: who.sample, value: norm(r.basisRaw) });
    }
    if (c.kindMissing) { flag("permit", r.i); add("kind_missing", "med", r.i, who); }
    if (c.grantMissing) { flag("permit", r.i); add("grant_missing", "med", r.i, who); }
    if (!c.hasDept) { flag("permit", r.i); add("dept_missing", "low", r.i, who); }

    /* 2 — 표시기간·연장 */
    if (c.periodMissing) { flag("period", r.i); add("period_missing", "high", r.i, who); }
    else {
      if (c.periodReverse) { flag("period", r.i); add("period_reverse", "high", r.i, who); }
      if (c.extOpen) { flag("period", r.i); add("period_expired", "high", r.i, { sample: who.sample, days: Math.abs(c.daysLeft) }); }
      else if (c.extendedLate) { flag("period", r.i); add("ext_late", "med", r.i, { sample: who.sample, days: c.extGapEnd }); }
      else if (c.extDue) { flag("period", r.i); add("ext_due", "low", r.i, { sample: who.sample, days: c.daysLeft }); }
    }

    /* 3 — 실명제·제작자 */
    if (c.realnameMissing) { flag("realname", r.i); add("realname_missing", "med", r.i, who); }
    if (c.makerMissing) { flag("realname", r.i); add("maker_missing", "med", r.i, who); }
    if (!c.hasLoc) { flag("realname", r.i); add("loc_missing", "low", r.i, who); }

    /* 4 — 점검 대상 판정 */
    if (c.subjectMismatch) { flag("subject", r.i); add("subject_mismatch", "high", r.i, { sample: who.sample, value: c.marked ? "yes" : "no", need: c.computed ? "yes" : "no" }); }
    else if (c.subjectMissing) { flag("subject", r.i); add("subject_missing", "med", r.i, who); }

    /* 5 — 안전점검 기일 */
    if (c.checkMissing) { flag("timing", r.i); add("check_missing", "high", r.i, who); }
    if (c.checkLate) { flag("timing", r.i); add("check_late", "med", r.i, { sample: who.sample, days: c.firstDue }); }
    if (c.extCheckLate) { flag("timing", r.i); add("ext_check_late", "med", r.i, { sample: who.sample, days: c.extGapEnd }); }

    /* 6 — 점검 결과·증명서 */
    if (c.failed) { flag("result", r.i); add("check_fail", "high", r.i, who); }
    if (c.resultMissing) { flag("result", r.i); add("result_missing", "med", r.i, who); }
    if (c.certMissing) { flag("result", r.i); add("cert_missing", "med", r.i, who); }

    /* 7 — 위반 조치·강제금 */
    if (c.orderMissing) { flag("enforce", r.i); add("order_missing", "high", r.i, who); }
    if (c.orderStale) { flag("enforce", r.i); add("order_stale", "med", r.i, { sample: who.sample, days: c.orderAge }); }
    if (c.chargeNoOrder) { flag("enforce", r.i); add("charge_no_order", "high", r.i, who); }
    if (c.chargeOver) { flag("enforce", r.i); add("charge_over", "high", r.i, { sample: who.sample, value: c.charge }); }
    if (c.chargeMissing) { flag("enforce", r.i); add("charge_missing", "med", r.i, who); }
    if (c.fixedBefore) { flag("enforce", r.i); add("fixed_before", "med", r.i, who); }

    /* 8 — 철거·기록 */
    if (c.removeMissing) { flag("keep", r.i); add("remove_missing", "high", r.i, who); }
    if (c.removeBefore) { flag("keep", r.i); add("remove_before", "med", r.i, who); }
    if (c.ownerMissing) { flag("keep", r.i); add("owner_missing", "low", r.i, who); }
    if (c.retentionMissing) { flag("keep", r.i); add("retention_missing", "low", r.i, who); }
    else if (c.retentionZero) { flag("keep", r.i); add("retention_zero", "med", r.i, { sample: who.sample, value: c.retention }); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (c.numberMissing) lost += 3;
    if (c.basisMissing) lost += 2;
    else if (!/법|령|규칙|조례|act|law|decree|rule|ordinance/i.test(r.basisRaw)) lost += 1;
    if (c.kindMissing) lost += 2;
    if (c.grantMissing) lost += 1;
    if (!c.hasDept) lost += 1;
    if (c.periodMissing) lost += 6;
    else {
      if (c.periodReverse) lost += 3;
      if (c.extOpen) lost += 4;
      else if (c.extendedLate) lost += 2;
      else if (c.extDue) lost += 1;
    }
    if (c.realnameMissing) lost += 3;
    if (c.makerMissing) lost += 2;
    if (!c.hasLoc) lost += 1;
    if (c.subjectMismatch) lost += 4;
    else if (c.subjectMissing) lost += 2;
    if (c.checkMissing) lost += 4;
    if (c.checkLate) lost += 2;
    if (c.extCheckLate) lost += 2;
    if (c.failed) lost += 3;
    if (c.resultMissing) lost += 1;
    if (c.certMissing) lost += 2;
    if (c.orderMissing) lost += 5;
    if (c.orderStale) lost += 2;
    if (c.chargeNoOrder) lost += 4;
    if (c.chargeOver) lost += 3;
    if (c.chargeMissing) lost += 2;
    if (c.fixedBefore) lost += 2;
    if (c.removeMissing) lost += 4;
    if (c.removeBefore) lost += 2;
    if (c.ownerMissing) lost += 1;
    if (c.retentionMissing) lost += 1;
    else if (c.retentionZero) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.targetRaw || r.noRaw || `#${r.i}`,
      kind: c.type,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      cells: {
        no: r.noRaw,
        target: r.targetRaw,
        dept: r.deptRaw,
        type: c.type,
        permit: c.kind,
        start: c.start,
        end: c.end,
        daysLeft: c.daysLeft,
        ext: c.ext,
        realname: c.realMarked,
        computed: c.computed,
        marked: c.marked,
        checkReq: c.checkReq,
        check: c.check,
        passed: c.passed,
        failed: c.failed,
        cert: c.certIssued,
        order: c.order,
        fixed: c.fixed,
        charge: c.charge,
        remove: c.remove,
        retention: c.retention,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const kind = (k) => rowScore.filter((x) => x.kind === k).length;
  const targetRows = rowScore.filter((x) => x.cells.computed);
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const stats = {
    rows: rows.length,
    target: targetRows.length,
    wall: kind("벽면"),
    roof: kind("옥상"),
    banner: kind("현수막"),
    expired: rowScore.filter((x) => x.cells.end !== null && x.cells.end < TODAY).length,
    checkOpen: targetRows.filter((x) => x.cells.check === null).length,
    failed: rowScore.filter((x) => x.cells.failed).length,
    ordered: rowScore.filter((x) => x.cells.order !== null).length,
    charged: rowScore.filter((x) => x.cells.charge !== null && x.cells.charge > 0).length,
    removed: rowScore.filter((x) => x.cells.remove !== null).length,
    retentionMissing: rowScore.filter((x) => x.cells.retention === null).length,
    axisRows: Object.fromEntries(AXES.map((a) => [a.key, flags[a.key].size])),
    findings: findings.length,
    highCount, medCount, lowCount,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    worst,
    worstRows: rowScore.filter((x) => x.score < 75).length,
  };
  const blocked = findings.some((f) => f.severity === "high" && BLOCKING.includes(f.code));
  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band: bandOf(score, blocked),
    blocked,
    axes,
    findings,
    rows: rowScore,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  const out = {};
  out.permit = !c.numberMissing && !c.basisMissing && !c.kindMissing && !c.grantMissing && c.hasDept;
  out.period = !c.periodMissing && !c.periodReverse && !c.extOpen && !c.extendedLate;
  out.realname = !c.realnameMissing && !c.makerMissing && c.hasLoc;
  out.subject = !c.subjectMismatch && !c.subjectMissing;
  out.timing = !c.checkMissing && !c.checkLate && !c.extCheckLate;
  out.result = !c.failed && !c.resultMissing && !c.certMissing;
  out.enforce = !c.orderMissing && !c.orderStale && !c.chargeNoOrder && !c.chargeOver && !c.chargeMissing && !c.fixedBefore;
  out.keep = !c.removeMissing && !c.removeBefore && !c.ownerMissing && !c.retentionMissing && !c.retentionZero;
  return out;
}

export function rowVerdict(row) {
  const st = stageOf(row);
  for (const a of AXES) if (!st[a.key]) return a.key;
  return "clear";
}

export function toCsv(result) {
  const head = ["행", "허가번호", "광고물명", "광고주", "광고물종류", "허가구분", "표시시작일", "표시종료일", "연장신청일", "점검대상", "점검일", "점검결과", "이행강제금", "철거일", "보존기간", "판정", "점수"];
  const lines = [head.join(",")];
  const q = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result && result.rows ? result.rows : []) {
    lines.push([
      r.i, r.cells.no, r.title, r.cells.target, r.kind || "", r.cells.permit || "",
      r.cells.start === null ? "" : fmtDate(r.cells.start),
      r.cells.end === null ? "" : fmtDate(r.cells.end),
      r.cells.ext === null ? "" : fmtDate(r.cells.ext),
      r.cells.computed ? "예" : "아니오",
      r.cells.check === null ? "" : fmtDate(r.cells.check),
      r.cells.failed ? "불합격" : r.cells.passed ? "합격" : "",
      r.cells.charge === null ? "" : r.cells.charge,
      r.cells.remove === null ? "" : fmtDate(r.cells.remove),
      r.cells.retention === null ? "" : r.cells.retention,
      r.flags ? Object.keys(r.flags).filter((k) => r.flags[k]).join(" ") : "", r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
