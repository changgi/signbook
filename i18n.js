/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Signbook — 간판에는 번호를, 점검에는 기한을": "Signbook — a number on the sign, a deadline on the check",
"광고물 대장 넣기로 바로 가기": "Skip to the register",
"Signbook 홈": "Signbook home",
"옥외광고물 표시·안전점검·정비 대장": "Outdoor advertising, safety inspection and enforcement register",
"주요 섹션": "Main sections",
"광고물 대장": "Register",
"판정": "Verdict",
"광고물별": "By sign",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"간판에는 번호를,": "A number on the sign,",
"점검에는 기한을": "a deadline on the check",
"간판은 세워 두는 동안 조용히 늙습니다. 허가·신고번호와 표시기간, 제작자명을 간판에 적는 실명제, 4층 이상 벽면과 높이 5미터 돌출간판부터 받아야 하는 안전점검, 최초 표시 뒤 15일·연장 때 만료 전후 30일의 신청 기한, 불합격한 간판을 그대로 두었을 때의 제거 명령과 이행강제금, 기간이 끝난 간판의 철거까지 — 어느 하나가 비면 그 간판은 거리 위의 책임 없는 물건이 됩니다. 이 도구는 기관의 옥외광고물 대장 한 장을 여덟 신호에 견주어, 점검 대상인데 점검을 받지 않은 간판, 담당자가 아니오로 적었지만 실제로는 대상인 간판, 기간이 끝나고도 남아 있는 간판을 행 번호로 먼저 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "A sign ages quietly while it stands. The permit or report number, the display term and the maker written on it; a safety inspection that starts with wall signs on the fourth floor and projecting signs five metres up; a fifteen-day deadline after first display and a thirty-day window around expiry when it is extended; a removal order and a charge when a failed sign is left standing; and the removal of a sign whose term has ended — leave one out and the sign becomes an object on the street with no one answerable for it. This tool sets an institution's outdoor advertising register against eight signals and points, row by row, to the in-scope sign never inspected, the sign an officer marked out of scope although the numbers put it in, and the sign still standing after its term. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 광고물 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"표본 광고물": "sample signs",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "network",
"표본 옥외광고물 대장 판정 요약": "Sample outdoor advertising register verdict summary",
"표본 · 가상 광고물 대장 12건": "Sample · 12 fictional signs",
"12행 · 29열": "12 rows · 29 columns",
"지적 21건": "21 findings",
"광고물별 판정 분포 — 허가 2 · 기간 3 · 실명 1 · 대상 2 · 결과 2 · 조치 2": "Verdict mix by sign — permit 2 · term 3 · real name 1 · scope 2 · result 2 · action 2",
"허가 2": "Permit 2",
"기간 3": "Term 3",
"실명 1": "Real name 1",
"대상 2": "Scope 2",
"결과 2": "Result 2",
"조치 2": "Action 2",
"광고물": "Sign",
"어긋난 자리": "Where it slips",
"한솔의원 벽면간판": "Hansol clinic wall sign",
"대상": "In scope",
"5층인데 대상란은 아니오, 점검 기록 없음": "5th floor but marked out of scope, no inspection",
"북부상가 옥상간판": "North arcade roof sign",
"결과": "Result",
"점검 불합격, 제거 명령 없음": "Failed inspection, no removal order",
"서부시장 현수막": "West market banner",
"기간": "Term",
"4월 30일 종료, 연장도 철거도 없음": "Ended 30 April, neither extended nor removed",
"점검대상 9건": "9 in scope",
"점검 미실시 1건": "1 never inspected",
"위반명령 2건": "2 removal orders",
"01 — 광고물 대장": "01 — Register",
"간판 하나에 한 줄이면 됩니다": "One line per sign is enough",
"머리글 한 줄과 광고물 하나당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 설치높이·가로·면적·층수는 숫자로 적으면 시행령 제36조 기준으로 점검 대상인지 스스로 셉니다. 점검대상란에는 담당자가 판단한 예·아니오를 적고, 도구가 계산한 값과 다르면 그 행을 짚습니다. 실명표시는 허가번호·표시기간·제작자명이 간판에 보이는지 여부입니다. 판정 기준일은 2026-12-10입니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per sign. Commas and tabs are both read, and a table pasted from a spreadsheet works. Height, width, area and floor as numbers let the tool decide the inspection scope under Decree article 36. In the scope column write the officer's yes or no; where it differs from what the numbers say, the row is flagged. Real-name mark means the permit number, display term and maker are visible on the sign. The reference date is 2026-12-10. The register is read only inside the browser.",
"대장 파일 고르기": "Choose a register file",
"표본 — 어긋난 대장": "Sample — a register that slips",
"표본 — 바로 선 대장": "Sample — a register in order",
"판정하기": "Judge it",
"비우기": "Clear",
"머리글 예 — 허가번호, 광고물명, 광고주, 제작자, 소관부서, 소재지, 근거법령, 광고물종류, 설치높이, 가로, 면적, 층수, 허가구분, 허가일, 표시시작일, 표시종료일, 연장신청일, 실명표시, 점검대상, 점검신청일, 점검일, 점검결과, 증명서, 위반명령일, 이행일, 이행강제금, 철거일, 보존기간, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — permit no, sign, advertiser, maker, department, location, legal basis, type, height, width, area, floor, permit type, permitted, display start, display end, extension, real-name, target, check request, checked, result, certificate, order date, remedied, charges, removed, retention, note. Column names may differ slightly; missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 간판의 기한을 지킨 기록인가": "Does this register keep the sign's deadlines?",
"여덟 신호는 각각 다른 자리를 봅니다. 허가·신고는 번호와 근거·구분·허가일이 있는가, 표시기간·연장은 시작과 종료가 서고 만료 전후 30일 안에 연장했는가, 실명제·제작자는 번호·기간·제작자명이 간판에 보이는가, 점검 대상 판정은 시행령 제36조 기준과 대장 표시가 같은가, 안전점검 기일은 최초 15일·연장 30일 안에 신청했는가, 점검 결과·증명서는 합격과 별지 제6호서식 증명서가 있는가, 위반 조치·강제금은 불합격 뒤 명령과 계고·부과가 순서대로였는가, 철거·기록은 기간이 끝난 간판을 내리고 보존기간을 적었는가입니다. 각 신호는 그 신호에 걸린 광고물의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks somewhere different. Permit and report: is there a number, a legal article, a permit type and date? Display term: do start and end stand, and was it extended within 30 days of expiry? Real-name mark: are the number, term and maker visible on the sign? Scope: does the register's mark agree with Decree article 36? Inspection timing: was the check requested within 15 days of first display, or within 30 days of expiry on extension? Result and certificate: is there a pass and a Form 6 certificate? Enforcement: after a failure, did the order, the warning and the charge come in order? Removal and records: was an expired sign taken down, and is retention set? Each signal loses points in proportion to the signs it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What it found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 광고물별": "03 — By sign",
"어느 간판부터 확인할까": "Which sign comes first",
"막대 하나가 광고물 하나이고, 길이는 그 행에 허가·기간·실명·대상·점검·결과·조치·기록이 얼마나 붙었는지입니다. 그 아래 표가 이 도구의 중심입니다 — 표시기간이 며칠 남았는지, 실명 표시가 있는지, 점검 대상인데 점검일이 비었는지, 철거일과 보존기간이 있는지를 나란히 놓고 확인이 필요한 칸을 붉게 표시합니다. 마지막 단계 판은 광고물마다 여덟 단계를 놓고 대장에 기록이 있는 단계를 채웁니다.": "One bar is one sign, and its length is how much of permit, term, real name, scope, check, result, action and records that row carries. The table underneath is the centre of the tool — how many days the term has left, whether the real-name mark is there, whether an in-scope sign has no inspection date, whether removal and retention are recorded, side by side, with the cells that need checking marked red. The stage board at the end lays out the eight stages for each sign and fills the ones the register records.",
"광고물별 완성도": "Completeness by sign",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"점검대상": "In scope",
"기간 만료": "Term ended",
"점검 미실시": "Never inspected",
"위반명령": "Removal ordered",
"광고물별 대상·기간·실명·점검·철거": "Scope, term, real name, inspection and removal by sign",
"종류": "Type",
"기간 종료": "Term end",
"실명": "Real name",
"안전점검": "Inspection",
"철거·보존": "Removal & retention",
"단계 판 — 허가에서 기록까지": "Stage board — permit to records",
"기록 있음": "Recorded",
"기록 없음": "Not recorded",
"어긋남·기한 지남": "Off or overdue",
"광고물·허가구분·기간·판정": "Sign, permit type, term and verdict",
"문제 유형 필터": "Problem filter",
"점검": "Check",
"조치": "Action",
"기록": "Records",
"허가구분": "Permit type",
"04 — 할 일": "04 — To do",
"이번 주에 볼 세 가지": "Three things this week",
"점수를 가장 많이 잃은 신호부터 정합니다. 점검 대상인데 점검이 없으면 최초 표시일을 확인해 15일 안에 신청하고, 불합격인데 명령이 없으면 제거 명령을 내린 뒤 이행하지 않을 때 상당한 기간을 정해 문서로 계고하고 500만원 이하의 이행강제금을 1년에 두 번까지 부과합니다. 기간이 끝난 간판은 연장 허가를 받거나 철거를 확인하고, 허가번호·표시기간·제작자명이 간판에 보이도록 실명 표시를 다시 합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. If an in-scope sign was never inspected, check the first display date and request the check within 15 days. If a sign failed and no order was made, order removal, then where it is not carried out set a period, warn in writing and impose a charge of up to 5 million won, twice a year at most. For a sign whose term has ended, extend the permit or confirm removal, and put the permit number, display term and maker back on the face of the sign. After fixing, run the same register again and note how the score and finding count moved.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 기한과 기준일로 셈했는지를 함께 적습니다. 이 보고서는 광고물이 적법했는지를 새로 판단하지 않고, 광고물 대장을 마감하기 전에 다시 볼 자리를 정리할 뿐입니다.": "It records how many out of how many, and which deadlines and reference date were used. The report does not judge whether a sign was lawful; it lists what to look at again before the register is closed.",
"문장 복사": "Copy the text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it leaves alone",
"허가·신고, 그리고 간판에 적히는 세 가지": "A permit, a report, and three things on the face of the sign",
"「옥외광고물 등의 관리와 옥외광고산업 진흥에 관한 법률」 제3조제1항은 도시지역, 문화유산·자연유산 보호구역, 보전산지, 자연공원, 도로·철도·공항·하천 등에서 광고물을 표시하려면 시장등의 허가를 받거나 신고하도록 합니다. 표시·설치 기간이 30일 이내인 비영리 목적 광고물은 허가·신고가 적용되지 않습니다(제8조제1항). 허가를 받거나 신고한 자는 간판에 허가·신고번호, 표시기간, 제작자명 등을 표시해야 합니다(제16조제1항). 이 도구는 허가번호·근거 조문·허가구분·허가일과 실명 표시, 제작자를 함께 셉니다.": "Article 3(1) of the Outdoor Advertising Act requires the mayor's permit or a report to display a sign in an urban area, in a cultural or natural heritage protection zone, on protected mountain land, in a natural park, or along a road, railway, airport or river. Signs for a non-profit purpose shown for 30 days or less are exempt from permit and report (art. 8(1)). A permit or report holder must display the permit or report number, the display term and the maker on the sign (art. 16(1)). This tool counts the number, the legal article, the permit type and date, the real-name mark and the maker together.",
"점검 대상은 숫자로 정해지고, 기한은 열닷새와 서른 날": "The scope is decided by numbers, the deadline by fifteen and thirty days",
"시행령 제36조는 4층 이상에 설치하는 벽면 이용 간판, 한 변이 10미터 이상인 벽면 간판, 높이가 5미터 이상이고 한 면이 1제곱미터 이상인 돌출간판, 옥상간판, 높이가 4미터 이상인 지주 이용 간판·공공시설물·교통시설 이용 광고물·현수막 지정게시시설, 높이 4미터 이상 게시시설의 애드벌룬을 안전점검 대상으로 둡니다. 점검은 최초로 표시한 경우와 규격·자재·위치를 바꾼 경우 표시·변경일부터 15일 이내, 표시기간을 연장하는 경우 만료일 전후 30일 이내에 신청합니다(시행령 제37조②③). 합격하면 별지 제6호서식 안전점검증명서를 발급합니다(제37조④). 이 도구는 층수·높이·가로·면적·종류로 대상을 다시 계산해 담당자의 표시와 다르면 그 행을 짚습니다.": "Decree article 36 puts in scope: wall signs on the fourth floor or above, wall signs 10 metres or more on a side, projecting signs 5 metres or more high with a face of 1 square metre or more, roof signs, pole signs and advertising on public or transit facilities and designated banner frames 4 metres or more high, and balloons on structures 4 metres or more high. The inspection is requested within 15 days of display or change when first displayed or when size, material or position changes, and within 30 days before or after expiry when the display term is extended (Decree art. 37(2)(3)). A pass earns the Form 6 certificate (art. 37(4)). The tool recalculates the scope from floor, height, width, area and type, and flags rows where the officer's mark differs.",
"불합격이면 제거 명령, 이행이 없으면 1년에 두 번": "A failed sign is ordered removed; non-compliance twice a year at most",
"허가·신고·금지·제한을 위반했거나 안전점검에 합격하지 못한 광고물에는 제거 등 필요한 조치를 명해야 합니다(법 제10조제1항). 명령을 받고 조치 기간 내에 이행하지 않으면 500만원 이하의 이행강제금을 부과·징수하며, 최초 명령일을 기준으로 1년에 2회 이내에서 반복합니다(제10조의3①④). 부과 전에는 상당한 기간을 정해 문서로 계고해야 합니다(제10조의3②). 표시기간이 끝난 광고물은 연장 허가를 받거나 철거해야 합니다. 이 도구는 명령일·이행일·부과 횟수와 철거일을 순서대로 견줍니다.": "A sign that breaches the permit, report, prohibition or restriction, or fails the safety inspection, is ordered to be removed or otherwise put right (Act art. 10(1)). Failure to comply within the period carries a charge of up to 5 million won, repeated at most twice a year from the first order (art. 10-3(1)(4)). Before charging, the authority must warn in writing and set a reasonable period (art. 10-3(2)). A sign whose term has ended is either extended or removed. The tool compares the order date, the compliance date, the number of charges and the removal date in order.",
"낮은 점수는 “이 대장으로는 간판의 기한과 조치가 확인되지 않는다”는 뜻입니다. 광고물이 적법했는지, 이행강제금 액수가 맞는지를 새로 판정하는 것이 아니며, 시장등의 판단이 우선합니다. 허가증·안전점검증명서·현장 사진 원본이 대장보다 앞섭니다. 이 페이지는 감사나 평가가 아닙니다.": "A low score means this register does not establish the sign's deadlines and the action taken. It does not judge whether a sign was lawful or a charge correct; the mayor decides, and the permit, the inspection certificate and the site photographs come before the register. This page is not an audit or an evaluation.",
"옥외광고물 대장의 허가·표시기간·실명제·점검 대상·안전점검 기일·결과·조치·철거를 여덟 신호와 견주어, 확인이 필요한 간판과 지난 기한을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that sets an outdoor advertising register against eight signals — permit, display term, real-name mark, inspection scope, inspection timing, result, enforcement and removal — and points row by row to what needs checking and which deadline has passed. It neither stores the register nor sends it anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "How to use",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Changgi · MIT Licence · no personal data processed",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Signbook — a number on the sign, a deadline on the check";
  var META_EN = {"og:locale": "en_US", "og:title": "A number on the sign, a deadline on the check", "og:description": "Permit number, display term and real-name mark, the scope and deadline of the safety inspection, removal orders and charges, and removal of expired signs. An outdoor advertising register judged by eight signals.", "twitter:title": "Signbook — a number on the sign, a deadline on the check", "twitter:description": "Permit, display term, real-name mark, inspection, charge and removal, checked from one outdoor advertising register.", "og:image:alt": "Signbook screen — eight signals on an outdoor advertising register"};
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
