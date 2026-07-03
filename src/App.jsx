import React, { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────
   가슈 (GASHU) — 안전 중심 전동킥보드 공유 앱
   Claude 미리보기용 React 버전 (RN 앱과 동일 플로우)
   ───────────────────────────────────────────── */

const C = {
  ink: "#FAFAFB", ink2: "#FFFFFF", surface: "#FFFFFF", surface2: "#F4F5F7",
  line: "#F0F1F3", line2: "#E6E8EC", go: "#BADC57", goDim: "#EFF6DA", amber: "#B58200",
  red: "#EF4444", text: "#18181B", muted: "#71717A", faint: "#A1A1AA", paper: "#F4F2EC",
  yellow: "#FFDB2D", dark: "#18181B", goInk: "#5C8A16",
};

const CSS = `
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css');
.gx *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0}
.gx{font-family:'Pretendard',-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;
  min-height:100vh;display:flex;align-items:center;justify-content:center;background:#ECEEF1;padding:16px}
.gx .mono{font-family:'Pretendard',-apple-system,'Noto Sans KR',sans-serif;font-variant-numeric:tabular-nums;font-feature-settings:'tnum';letter-spacing:.2px}
.gx .phone{width:390px;max-width:100%;height:800px;background:${C.ink};border-radius:40px;
  border:1px solid #E8EAED;overflow:hidden;position:relative;box-shadow:0 24px 60px rgba(15,20,30,.12);color:${C.text}}
.gx .notch{position:absolute;top:0;left:50%;transform:translateX(-50%);width:130px;height:24px;background:#15171C;border-radius:0 0 16px 16px;z-index:70}
.gx .sb{height:42px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 22px 4px;font-size:12px;font-weight:700;flex-shrink:0}
.gx .stage{position:absolute;top:42px;left:0;right:0;bottom:62px;overflow:hidden}
.gx .ov{position:absolute;inset:0;bottom:0;z-index:60}
.gx .scroll{height:100%;overflow-y:auto;overflow-x:hidden}
.gx .scroll::-webkit-scrollbar{display:none}
.gx .pad{padding:0 18px}
.gx .h1{font-size:21px;font-weight:800;letter-spacing:-.5px}
.gx .h2{font-size:16px;font-weight:800;letter-spacing:-.3px}
.gx .seclabel{font-size:12px;font-weight:700;letter-spacing:-.1px;color:${C.muted};margin:0 2px 8px}
.gx .muted{color:${C.muted}} .gx .tiny{font-size:11px}
/* ── Rule2: 화이트 마감 + 가는 보더 + 프리미엄 섀도우 / Rule1: 외곽 곡률 ── */
.gx .card{background:${C.surface};border:1px solid ${C.line};border-radius:20px;box-shadow:0 8px 30px rgba(0,0,0,.04)}
.gx .card.soft{border-radius:24px}
.gx .card.flat{box-shadow:none}
.gx .sub{background:${C.surface};border:1px solid ${C.line};border-radius:12px}
.gx .tint{background:${C.ink};border:1px solid ${C.line};border-radius:12px}
/* ── Rule3: 넉넉한 여백 + active 수축 마이크로 인터랙션 ── */
.gx .tap{transition:transform .15s ease}.gx .tap:active{transform:scale(.98)}
.gx .btn{border:none;border-radius:12px;font-weight:700;cursor:pointer;font-size:15px;font-family:inherit;letter-spacing:-.2px;transition:transform .15s ease,filter .15s ease,background .15s ease;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 20px}
.gx .btn:active{transform:scale(.98)} .gx .btn:disabled{opacity:.4;cursor:default;transform:none}
.gx .btn.lg{height:56px;font-size:16px;font-weight:800;border-radius:14px;padding:0 24px}
.gx .btn.sm{height:38px;font-size:13px;border-radius:10px;padding:0 14px}
.gx .btn.block{width:100%}
.gx .go{background:${C.go};color:#20290A;box-shadow:0 6px 18px rgba(186,220,87,.40)}
.gx .go:not(:disabled):active{filter:brightness(.97)}
.gx .dark{background:${C.dark};color:#fff;box-shadow:0 6px 18px rgba(24,24,27,.20)}
.gx .ghost{background:${C.surface2};color:${C.text}}
.gx .ghost:not(:disabled):active{background:#EBEDEF}
.gx .outline{background:${C.ink2};color:${C.text};border:1.5px solid ${C.line2}}
.gx .danger{background:#FEECEC;color:${C.red}}
.gx .yellow{background:${C.yellow};color:#3B2E00;box-shadow:0 6px 18px rgba(255,219,45,.40)}
.gx .yellow:not(:disabled):active{filter:brightness(.97)}
/* ── Rule4: 데이터 위계 (라벨 스택 + 숫자/단위 분리) ── */
.gx .stat-label{font-size:11px;font-weight:600;color:${C.muted};letter-spacing:.2px;line-height:1}
.gx .stat-val{font-size:22px;font-weight:800;color:${C.text};letter-spacing:-.6px;line-height:1.05;font-variant-numeric:tabular-nums}
.gx .unit{font-size:13px;font-weight:500;color:${C.faint};letter-spacing:0;margin-left:2px}
.gx .tag{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:4px 9px;border-radius:8px;background:${C.surface2};color:${C.muted};letter-spacing:-.1px}
.gx .tag.good{background:${C.goDim};color:${C.goInk}}
.gx .tag.warn{background:#FCF1D6;color:${C.amber}}
.gx .tag.bad{background:#FDE7E7;color:${C.red}}
.gx .tag.solid{background:${C.dark};color:#fff}
.gx .tag.point{background:#FFF3CE;color:#9A7400}
.gx .dot{width:6px;height:6px;border-radius:99px;display:inline-block}
.gx .field{width:100%;height:50px;border:1.5px solid ${C.line2};border-radius:12px;background:${C.ink2};padding:0 15px;font-size:15px;font-family:inherit;color:${C.text};outline:none;transition:border-color .15s}
.gx .field:focus{border-color:${C.go}}
.gx .divide{height:1px;background:${C.line};border:none}
.gx .nav{position:absolute;bottom:0;left:0;right:0;height:64px;display:flex;background:rgba(255,255,255,.94);backdrop-filter:saturate(1.4) blur(12px);border-top:1px solid ${C.line};padding-bottom:2px}
.gx .nav button{flex:1;background:none;border:none;color:#9CA0A8;font-size:10px;font-weight:600;letter-spacing:-.1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;font-family:inherit;position:relative;transition:color .12s}
.gx .nav button .ic-wrap{display:flex;align-items:center;justify-content:center;transition:transform .12s}
.gx .nav button.on{color:${C.text}} .gx .nav button.on .ic-wrap{transform:translateY(-1px)}
.gx .nav button.on::before{content:'';position:absolute;top:8px;width:36px;height:32px;border-radius:10px;background:${C.goDim};z-index:-1}
.gx .nav .ic{font-size:20px;line-height:1}
.gx .nav .fab{position:relative;flex:1}
.gx .nav .fab>span{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);width:54px;height:54px;border-radius:99px;background:${C.yellow};color:#3B2E00;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 6px 18px rgba(230,180,20,.45);border:4px solid #fff;transition:transform .1s}
.gx .nav .fab:active>span{transform:translateX(-50%) scale(.94)}
.gx .pin{position:absolute;transform:translate(-50%,-100%);background:none;border:none;cursor:pointer}
.gx .pin .b{position:relative;width:34px;height:40px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;display:flex;align-items:center;justify-content:center;background:${C.go};box-shadow:0 2px 6px rgba(95,142,27,.30)}
.gx .pin.sel .b{background:${C.go};border-color:#fff}
.gx .pin .i{transform:rotate(45deg);color:#1A1A22;display:flex;align-items:center;justify-content:center}
.gx .pin .h{position:absolute;top:-3px;right:-3px;width:15px;height:15px;border-radius:99px;background:#fff;border:1.5px solid ${C.go};display:flex;align-items:center;justify-content:center;color:${C.goInk}}
.gx .ping{position:absolute;left:50%;top:70%;width:34px;height:34px;margin-left:-17px;border-radius:99px;background:${C.go};animation:gxping 1.6s infinite}
.gx .me{position:absolute;width:16px;height:16px;border-radius:99px;background:#BADC57;border:3px solid #fff;box-shadow:0 0 0 6px rgba(186,220,87,.22)}
@keyframes gxping{0%{transform:scale(.6);opacity:.7}100%{transform:scale(2.4);opacity:0}}
@keyframes gxspin{to{transform:rotate(360deg)}}
@keyframes gxswirl{to{transform:rotate(360deg)}}
@keyframes gxpulse{0%,100%{box-shadow:0 0 0 0 rgba(186,220,87,.5)}70%{box-shadow:0 0 0 16px rgba(186,220,87,0)}}
@keyframes gxsnap{0%{transform:translate(-50%,-40px) scaleY(.2);opacity:0}60%{transform:translate(-50%,4px) scaleY(1.08);opacity:1}100%{transform:translate(-50%,0) scaleY(1)}}
@keyframes gxrise{from{transform:translateY(14px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes gxshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-9px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
@keyframes gxdrift{from{transform:translateY(0)}to{transform:translateY(-8px)}}
.gx .rise{animation:gxrise .35s ease both}
.gx .sheet{position:absolute;left:0;right:0;bottom:0;background:${C.ink2};border-radius:24px 24px 0 0;padding:8px 18px 18px;animation:gxrise .28s cubic-bezier(.2,.9,.3,1) both;box-shadow:0 -8px 30px rgba(0,0,0,.06)}
.gx .sheet::before{content:'';display:block;width:38px;height:4px;border-radius:99px;background:${C.line};margin:0 auto 12px}
.gx .toast{position:absolute;left:16px;right:16px;background:${C.dark};border:none;color:#fff;padding:14px 16px;border-radius:14px;font-size:13px;font-weight:700;text-align:center;z-index:90;animation:gxrise .25s both;box-shadow:0 10px 28px rgba(23,24,28,.28)}
.gx .dots{display:flex;gap:6px;justify-content:center;padding:14px 0 4px}
.gx .dots i{width:8px;height:8px;border-radius:99px;background:${C.surface2};transition:all .3s}
.gx .dots i.on{width:26px;background:${C.go}}
.gx .toggle{width:46px;height:26px;border-radius:99px;border:none;background:${C.surface2};position:relative;cursor:pointer;flex-shrink:0}
.gx .toggle .k{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:99px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.22);transition:left .18s}
.gx .toggle.on{background:${C.go}} .gx .toggle.on .k{left:23px}
.gx .bar{height:8px;border-radius:99px;background:${C.line};overflow:hidden}
@keyframes gxfall{0%{transform:translateY(-30px) rotate(0);opacity:1}100%{transform:translateY(780px) rotate(560deg);opacity:.85}}
@keyframes gxpop{0%{transform:scale(0)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.gx .modalbg{position:absolute;inset:0;background:rgba(0,0,0,.58);display:flex;align-items:center;justify-content:center;padding:24px;z-index:80}
.gx .modal{width:100%;max-width:320px;background:${C.ink2};border:1px solid ${C.line};border-radius:24px;animation:gxpop .3s cubic-bezier(.2,.9,.3,1) both;max-height:82%;overflow-y:auto;box-shadow:0 20px 50px rgba(24,24,27,.28)}
.gx .modal::-webkit-scrollbar{display:none}
.gx .confetti{position:absolute;top:0;width:9px;height:14px;border-radius:2px}
`;

/* placeholder to keep template closed */
const _cssEnd = ``;

const won = (n) => "₩" + n.toLocaleString();

const SCOOTERS = [
  { id: "GS-4471", x: 34, y: 42, bat: 84, range: 21, helmet: true, dist: 40, addr: "유성구 궁동로 12", lat: "36.3624", lng: "127.3562" },
  { id: "GS-2093", x: 64, y: 26, bat: 62, range: 15, helmet: true, dist: 120, addr: "유성구 대학로 99", lat: "36.3641", lng: "127.3548" },
  { id: "GS-7788", x: 76, y: 58, bat: 38, range: 9, helmet: false, dist: 210, addr: "유성구 어은로 45", lat: "36.3618", lng: "127.3601" },
  { id: "GS-1120", x: 22, y: 70, bat: 91, range: 23, helmet: true, dist: 260, addr: "유성구 봉명로 8", lat: "36.3559", lng: "127.3531" },
];
const CHALLENGES = [
  { id: "c1", t: "'10초의 기적' 연속 콤보", d: "5회 연속 안전 검증 완수", cur: 3, tot: 5, r: "x1.2 배수", e: "⚡", points: 60, credit: 500, badge: "b1" },
  { id: "c2", t: "스탠스 마스터", d: "바른 자세로 5km 주행", cur: 3, tot: 5, r: "배지 + 200 크레딧", e: "🎯", points: 40, credit: 200, badge: "b4" },
  { id: "c3", t: "안전 마이스터", d: "헬멧 100% 착용 10회", cur: 8, tot: 10, r: "+100 크레딧", e: "🛡️", points: 30, credit: 100, badge: "b2" },
];
const BADGES = [
  { id: "b1", icon: "⚡", label: "번개 라이더", earned: true, desc: "안전 검증 3초 타임어택을 번개처럼 통과한 라이더의 증표예유.", cond: "'10초의 기적' 챌린지 달성", date: "2026.06.20" },
  { id: "b2", icon: "🛡️", label: "안전 마이스터", earned: true, desc: "헬멧을 100% 착용하고 안전하게 달린 라이더에게 주어져유.", cond: "헬멧 100% 착용 10회", date: "2026.06.24" },
  { id: "b3", icon: "🥇", label: "골드 등급", earned: true, desc: "클린 포인트를 꾸준히 모아 골드 등급에 오른 라이더예유.", cond: "클린 포인트 1,000P 달성", date: "2026.06.28" },
  { id: "b4", icon: "🧭", label: "스탠스 마스터", earned: false, desc: "바른 압력·자세를 유지하며 오래 달리면 얻을 수 있어유.", cond: "바른 자세로 5km 주행", date: null },
  { id: "b5", icon: "💯", label: "클린 100", earned: false, desc: "단 한 번의 위반 없이 100회 주행을 완수한 명예의 배지예유.", cond: "무위반 100회 주행", date: null }
];
const PARTNERS = [
  { id: "pa1", icon: "☕", merchant: "궁동 대학가 카페", title: "음료 15% 할인", cond: "헬멧 100%·음주 미적발", off: "15%", code: "GASHU-CAFE15", exp: "2026.08.31" },
  { id: "pa2", icon: "🏢", merchant: "공유오피스 스팟", title: "이용권 10% 할인", cond: "골드 등급 이상", off: "10%", code: "GASHU-OFFICE10", exp: "2026.09.30" },
  { id: "pa3", icon: "🏪", merchant: "편의점 CU 궁동점", title: "5,000원 이상 5% 할인", cond: "클린 라이더 전용", off: "5%", code: "GASHU-CU05", exp: "2026.08.15" },
  { id: "pa4", icon: "🍔", merchant: "버거 조인트 유성점", title: "세트 1,000원 할인", cond: "실버 등급 이상", off: "₩1,000", code: "GASHU-BURGER1K", exp: "2026.09.10" },
  { id: "pa5", icon: "📚", merchant: "어은동 책방", title: "도서 10% 할인", cond: "화이트 라이더 전용", off: "10%", code: "GASHU-BOOK10", exp: "2026.10.01" }
];
const TIERS = [
  { key: "BRONZE", label: "브론즈", icon: "🥉", min: 0, color: "#C08457", perks: ["기본 분당 요금", "기본 포인트 적립"] },
  { key: "SILVER", label: "실버", icon: "🥈", min: 500, color: "#9AA0AB", perks: ["분당 요금 5% 할인", "생일 쿠폰 지급"] },
  { key: "GOLD", label: "골드", icon: "🥇", min: 1000, color: "#E5A93C", perks: ["분당 요금 15% 할인", "PM 보험료 20% 할인", "제휴 혜택 이용"] },
  { key: "PLATINUM", label: "플래티넘", icon: "💎", min: 2000, color: "#4CC7C7", perks: ["분당 요금 25% 할인", "PM 보험료 30% 할인", "전용 프리미엄 기기"] }
];
const PASSES = [
  { id: "ps1", title: "매일 30분 구독패스", desc: "30일간 매일 30분 잠금해제·주행 무료", price: 69900, per: "30일", kind: "구독", save: "70%", perks: ["매일 30분 무료", "잠금해제 무제한", "언제든 해지"] },
  { id: "ps2", title: "매일 10분 구독패스", desc: "30일간 매일 10분 잠금해제·주행 무료", price: 26900, per: "30일", kind: "구독", save: "79%", perks: ["매일 10분 무료", "잠금해제 무제한", "언제든 해지"] },
  { id: "ps3", title: "10분 4회 시간패스", desc: "30일간 총 4회, 회당 10분 이용", price: 6500, per: "30일", kind: "횟수", save: "38%", perks: ["총 4회 이용", "회당 10분", "30일 유효"] },
  { id: "ps4", title: "주말 라이더 패스", desc: "토·일마다 30분씩, 4주간", price: 19900, per: "4주", kind: "주말", save: "50%", perks: ["주말 30분 무료", "4주간 이용", "주중 요금 할인"] },
  { id: "ps5", title: "1일 자유이용권", desc: "구매일 하루 동안 잠금해제 무료", price: 3900, per: "1일", kind: "1일권", save: "30%", perks: ["당일 잠금해제 무료", "주행 요금만 부과"] }
];

const StatusBar = () => (
  <div className="sb">
    <span className="mono">9:41</span>
    <span style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 11 }}><span>◗◗</span><span className="mono">5G</span><span>▮▮▮▯</span></span>
  </div>
);

const GASHU_LOGO_FULL = "data:image/png;base64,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";
const GASHU_LOGO = "data:image/png;base64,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";
function GashuLogo({ height = 28 }) { return <img src={GASHU_LOGO} alt="가슈" style={{ height: height, width: "auto", display: "block" }} />; }
function GashuLogoFull({ width = 220 }) { return <img src={GASHU_LOGO_FULL} alt="대전시민공용 킥보드 가슈" style={{ width: width, height: "auto", display: "block" }} />; }

/* ── Rule4: 데이터 위계 헬퍼 ── */
// 숫자와 단위 폰트 분리: 84% → 84(크게) %(작고 은은하게)
function NumUnit({ n, unit }) {
  return <span style={{ display: "inline-flex", alignItems: "baseline" }}>
    <span className="stat-val">{n}</span>{unit ? <span className="unit">{unit}</span> : null}</span>;
}
// 라벨(위, 회색 소) → 값(아래, 크게) 스택
function Stat({ label, n, unit, valColor, align = "left" }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: align === "right" ? "flex-end" : "flex-start" }}>
    <span className="stat-label">{label}</span>
    <span style={{ display: "inline-flex", alignItems: "baseline" }}>
      <span className="stat-val" style={valColor ? { color: valColor } : undefined}>{n}</span>
      {unit ? <span className="unit">{unit}</span> : null}
    </span>
  </div>;
}

/* ── 라인 아이콘 (미니멀) ── */
function Icon({ name, size = 22, stroke = 1.6 }) {
  const paths = {
    map: <><path d="M12 21c4.5-4.2 7-7.4 7-10.5A7 7 0 1 0 5 10.5C5 13.6 7.5 16.8 12 21Z" /><circle cx="12" cy="10.2" r="2.4" /></>,
    chart: <><line x1="5" y1="20" x2="5" y2="13" /><line x1="12" y1="20" x2="12" y2="7" /><line x1="19" y1="20" x2="19" y2="10" /><line x1="3.5" y1="20.5" x2="20.5" y2="20.5" /></>,
    home: <><path d="M4 11 12 4l8 7" /><path d="M6 9.5V20h12V9.5" /></>,
    wallet: <><rect x="3" y="6" width="18" height="12.5" rx="3" /><path d="M3 10.5h18" /><circle cx="16.5" cy="14.3" r="1.1" /></>,
    user: <><circle cx="12" cy="8" r="3.4" /><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" /></>,
    users: <><circle cx="9" cy="9" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 6.4a3 3 0 0 1 0 5.6" /><path d="M17.5 14.4a5.5 5.5 0 0 1 3 4.6" /></>,
    bell: <><path d="M6 16c1-1 1-3 1-5a5 5 0 0 1 10 0c0 2 0 4 1 5H6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
    locate: <><circle cx="12" cy="12" r="4" /><line x1="12" y1="2.5" x2="12" y2="5" /><line x1="12" y1="19" x2="12" y2="21.5" /><line x1="2.5" y1="12" x2="5" y2="12" /><line x1="19" y1="12" x2="21.5" y2="12" /></>,
    scooter: <><circle cx="5.5" cy="18" r="2.2" /><circle cx="18" cy="18" r="2.2" /><path d="M7.7 18h6.8l2.5-11" /><path d="M15 7h4" /></>,
    helmet: <><path d="M3.5 14a8.5 8.5 0 0 1 17 0Z" /><line x1="3" y1="14.5" x2="21" y2="14.5" /></>,
    alcohol: <><path d="M10 3h4v3l1.4 3v9a2 2 0 0 1-2 2h-2.8a2 2 0 0 1-2-2V9L10 6Z" /><line x1="8.6" y1="12" x2="15.4" y2="12" /></>,
    rain: <><path d="M7 15a4 4 0 0 1 .6-8 5 5 0 0 1 9.4 1.5A3.5 3.5 0 0 1 17 15Z" /><line x1="8" y1="17.5" x2="7.3" y2="20" /><line x1="12" y1="17.5" x2="11.3" y2="20" /><line x1="16" y1="17.5" x2="15.3" y2="20" /></>,
    crosswalk: <><path d="M5 20 8 5" /><path d="M10 20 12 5" /><path d="M15 20 16 5" /><path d="M20 20 20 5" /></>,
    bag: <><rect x="6" y="7" width="12" height="13" rx="3" /><path d="M9 7V6a3 3 0 0 1 6 0v1" /><line x1="9" y1="12" x2="15" y2="12" /></>,
    offroad: <><path d="M3 19 10 7l4 6 2-3 5 9Z" /></>,
    traffic: <><rect x="8" y="3" width="8" height="16" rx="4" /><circle cx="12" cy="7" r="1.2" /><circle cx="12" cy="11" r="1.2" /><circle cx="12" cy="15" r="1.2" /><line x1="12" y1="19" x2="12" y2="22" /></>,
    gift: <><rect x="4" y="9.5" width="16" height="10.5" rx="2" /><line x1="12" y1="9.5" x2="12" y2="20" /><path d="M4 13.5h16" /><path d="M12 9.5C10 9.5 8 8.5 8 7S9.5 4.5 12 6.5c2.5-2 4-.5 4 .5s-2 2.5-4 2.5Z" /></>,
    wrench: <><path d="M15 6.2a4 4 0 0 0-5.3 5.1l-5.4 5.4 2 2 5.4-5.4A4 4 0 0 0 16.8 8L14.5 10.3 12.7 8.5Z" /></>,
    award: <><circle cx="12" cy="9" r="5" /><path d="M9 13.4 7.6 21l4.4-2.5L16.4 21 15 13.4" /></>,
    parking: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" /></>,
    shield: <><path d="M12 3 19 6v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6Z" /></>,
    megaphone: <><path d="M4 10.5v3l3 .5v-4Z" /><path d="M7 10 17 5.5v13L7 14" /><path d="M9.5 15v4.5H12" /></>,
    unlock: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 7.5-2" /><circle cx="12" cy="15.5" r="1.2" /></>,
    lock: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.2" /></>,
    gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 3v2.6M12 18.4V21M4.5 7l2.3 1.3M17.2 15.7 19.5 17M4.5 17l2.3-1.3M17.2 8.3 19.5 7" /></>,
    card: <><rect x="3" y="5.5" width="18" height="13" rx="3" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="7" y1="14.5" x2="11" y2="14.5" /></>,
    id: <><rect x="3" y="5.5" width="18" height="13" rx="3" /><circle cx="8.5" cy="11" r="2" /><path d="M6 15.4a3 3 0 0 1 5 0" /><line x1="14" y1="10" x2="18" y2="10" /><line x1="14" y1="13.6" x2="18" y2="13.6" /></>,
    doc: <><path d="M7 3h7l4 4v14H7Z" /><path d="M14 3v4h4" /><line x1="9.5" y1="12" x2="15" y2="12" /><line x1="9.5" y1="15.5" x2="15" y2="15.5" /></>,
    chat: <><path d="M4 5.5h16v10H10l-4 3v-3H4Z" /></>,
    phone: <><path d="M6 3h3l1.5 5-2 1.4a11 11 0 0 0 5 5l1.4-2 5 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4 5a2 2 0 0 1 2-2Z" /></>,
    globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17" /></>,
    info: <><circle cx="12" cy="12" r="8.5" /><line x1="12" y1="11" x2="12" y2="16.5" /><circle cx="12" cy="7.8" r="0.5" /></>,
    warning: <><path d="M12 4 21 19H3Z" /><line x1="12" y1="10" x2="12" y2="14.5" /><circle cx="12" cy="17" r="0.5" /></>,
    search: <><circle cx="11" cy="11" r="6" /><line x1="15.5" y1="15.5" x2="20" y2="20" /></>,
    close: <><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
    coin: <><circle cx="12" cy="12" r="8.5" /><path d="M9 9l1.5 6L12 11l1.5 4L15 9" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.2l3.4 2" /></>,
    ticket: <><path d="M4 7.5h16v3a2 2 0 0 0 0 3.5v3H4v-3a2 2 0 0 0 0-3.5Z" /><line x1="14" y1="7.5" x2="14" y2="17" strokeDasharray="1.5 2" /></>,
    folder: <><path d="M4 7a2 2 0 0 1 2-2h3.5l2 2H18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /></>,
    bolt: <><path d="M13 3 5 13h5l-1 8 8-11h-5Z" /></>,
    compass: <><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5 13 13l-4.5 2.5L11 11Z" /></>,
    coffee: <><path d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" /><path d="M16 9h2.5a2 2 0 0 1 0 4H16" /><line x1="8" y1="3.5" x2="8" y2="5.5" /><line x1="12" y1="3.5" x2="12" y2="5.5" /></>,
    building: <><rect x="5" y="4" width="14" height="16" rx="1.5" /><line x1="8.5" y1="8" x2="10" y2="8" /><line x1="14" y1="8" x2="15.5" y2="8" /><line x1="8.5" y1="12" x2="10" y2="12" /><line x1="14" y1="12" x2="15.5" y2="12" /><line x1="10.5" y1="20" x2="13.5" y2="20" /></>,
    store: <><path d="M4.5 9 5.5 5h13l1 4" /><path d="M5 9h14v10H5Z" /><path d="M4.5 9a2 2 0 0 0 3.7 0 2 2 0 0 0 3.8 0 2 2 0 0 0 3.8 0 2 2 0 0 0 3.7 0" /></>,
    food: <><path d="M5 9a7 7 0 0 1 14 0Z" /><line x1="4.5" y1="13" x2="19.5" y2="13" /><path d="M6 16.5h12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z" /></>,
    book: <><path d="M6 4h8a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2Z" /><line x1="6" y1="17" x2="14" y2="17" /></>,
    headset: <><path d="M5 13v-1a7 7 0 0 1 14 0v1" /><rect x="3.5" y="13" width="3.5" height="6" rx="1.5" /><rect x="17" y="13" width="3.5" height="6" rx="1.5" /><path d="M19 19a3 3 0 0 1-3 3h-2" /></>,
    question: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.6a2.5 2.5 0 0 1 4.6 1.4c0 1.6-2.2 2-2.2 3" /><circle cx="12" cy="16.6" r="0.5" /></>,
    sound: <><path d="M4 9h3l5-4v14l-5-4H4Z" /><path d="M16 9a4 4 0 0 1 0 6" /></>,
    bulb: <><path d="M9 17a5 5 0 1 1 6 0v1.5H9Z" /><line x1="9.5" y1="20.5" x2="14.5" y2="20.5" /></>,
    star: <><path d="M12 3.5 14.6 9l6 .6-4.5 4 1.3 5.9L12 16.4 6.6 19.5 7.9 13.6 3.4 9.6l6-.6Z" /></>,
    taxi: <><path d="M5 16 6.5 10h11L19 16" /><path d="M3.8 16h16.4v3H3.8Z" /><circle cx="7.5" cy="19" r="1.2" /><circle cx="16.5" cy="19" r="1.2" /><line x1="10" y1="8" x2="14" y2="8" /></>,
    qr: <><rect x="4" y="4" width="6.5" height="6.5" rx="1" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" /><path d="M13.5 13.5h3.2v3.2M20 13.5v6.5M13.5 20h3.2" /></>,
    camera: <><path d="M4 8h3l1.5-2h7L17 8h3v11H4Z" /><circle cx="12" cy="13" r="3.2" /></>,
    check: <><path d="M5 12.5 10 17 19 7" /></>,
    no: <><circle cx="12" cy="12" r="8.5" /><line x1="6.2" y1="6.2" x2="17.8" y2="17.8" /></>,
    gem: <><path d="M6 4h12l3 5-9 11L3 9Z" /><path d="M3 9h18M8 4l-1.8 5L12 20M16 4l1.8 5L12 20" /></>,
    leaf: <><path d="M5 19c0-8 6-13 14-13 0 8-6 14-14 13Z" /><path d="M5.5 18.5c3-4 6-6 9-7" /></>,
    wave: <><path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /><path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /><path d="M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0" /></>,
    play: <><path d="M7 5v14l12-7Z" /></>,
    refresh: <><path d="M4 12a8 8 0 1 1 2.3 5.6" /><path d="M4 20v-5h5" /></>,
    menu: <><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></>,
    chevron: <path d="M9 5l7 7-7 7" />,
    back: <path d="M15 5l-7 7 7 7" />,
    plusbold: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
  );
}
const EMOJI_MAP = {
  "🛴": "scooter", "⛑": "helmet", "🍺": "alcohol", "👥": "users", "🌧": "rain", "🚸": "crosswalk", "🎒": "bag", "🚵": "offroad", "🚦": "traffic",
  "🎁": "gift", "🛠": "wrench", "🏅": "award", "🥇": "award", "🅿": "parking", "🛡": "shield", "📢": "megaphone", "🔓": "unlock", "🔒": "lock",
  "⚙": "gear", "💳": "card", "🪪": "id", "📄": "doc", "💬": "chat", "📞": "phone", "🌐": "globe", "ℹ": "info", "⚠": "warning", "❗": "warning",
  "🔍": "search", "✕": "close", "📷": "camera", "🙋": "user", "👤": "user", "👨‍👩‍👧": "users", "🔔": "bell", "🗺": "map", "🪙": "coin", "🕐": "clock", "⏱": "clock",
  "🎫": "ticket", "🎟": "ticket", "🗂": "folder", "⚡": "bolt", "🧭": "compass", "☕": "coffee", "🏢": "building", "🏪": "store", "🍔": "food",
  "📚": "book", "📖": "book", "🎧": "headset", "❓": "question", "🔊": "sound", "💡": "bulb", "🚗": "taxi", "🚕": "taxi", "▦": "qr", "💯": "award", "🚀": "star", "🎯": "locate", "📍": "map", "🛟": "shield", "🥉": "award", "🥈": "award", "💎": "gem", "🌳": "leaf", "🌃": "building", "🌊": "wave", "🔬": "bulb"
};
function Gi({ e, size = 22, stroke = 1.6 }) {
  const n = EMOJI_MAP[(e || "").replace(/\uFE0F/g, "")];
  return n ? <Icon name={n} size={size} stroke={stroke} /> : <span style={{ fontSize: size, lineHeight: 1 }}>{e}</span>;
}

/* ── MAP (인터랙티브: 이동·확대·메뉴) ── */
const MAP_W = 760, MAP_H = 760, USER_XY = { x: 380, y: 340 };
const MAP_POIS = [
  { x: 300, y: 150, label: "충남대학교" }, { x: 540, y: 260, label: "궁동로데오" },
  { x: 200, y: 520, label: "유성온천역" }, { x: 600, y: 560, label: "갑천" },
  { x: 420, y: 420, label: "어은동" }
];
function MapScreen({ sel, setSel, onRent, open, unread }) {
  const containerRef = useRef(null);
  const [view, setView] = useState({ x: 0, y: 0, scale: 1.1 });
  const [menu, setMenu] = useState(false);
  const drag = useRef(null);
  const moved = useRef(false);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const recenter = () => {
    const r = containerRef.current && containerRef.current.getBoundingClientRect();
    if (!r) return;
    const s = 1.2;
    setView({ scale: s, x: r.width / 2 - USER_XY.x * s, y: r.height / 2 - USER_XY.y * s });
  };
  useEffect(() => { recenter(); }, []);

  const zoomBy = (f) => setView((v) => {
    const r = containerRef.current.getBoundingClientRect();
    const ns = clamp(v.scale * f, 0.7, 3.2), cx = r.width / 2, cy = r.height / 2;
    return { scale: ns, x: cx - ((cx - v.x) / v.scale) * ns, y: cy - ((cy - v.y) / v.scale) * ns };
  });

  const onDown = (e) => { drag.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y }; moved.current = false; };
  const onMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.sx, dy = e.clientY - drag.current.sy;
    if (Math.abs(dx) + Math.abs(dy) > 6) moved.current = true;
    setView((v) => ({ ...v, x: drag.current.ox + dx, y: drag.current.oy + dy }));
  };
  const onUp = () => { drag.current = null; };
  const pickPin = (s) => { if (!moved.current) setSel(s); };
  const showLabels = view.scale > 1.15;

  const MENU = [["📖", "이용안내", "guide"], ["🛴", "킥보드 정보", "kbinfo"], ["🗺️", "추천코스", "courses"], ["🛡️", "킥보드 보험", "insurance"]];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div className="pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "2px 18px 6px" }}>
        <div><div className="tiny muted" style={{ fontWeight: 700 }}>대전 유성구 · 궁동</div><div className="h1">가까운 기기 찾기</div></div>
        <button onClick={() => open("notifications")} className="card" style={{ width: 40, height: 40, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", border: "none", background: C.surface, cursor: "pointer", color: C.text }}>
          <Icon name="bell" size={20} />
          {unread > 0 && <span style={{ position: "absolute", top: -3, right: -3, minWidth: 18, height: 18, padding: "0 4px", borderRadius: 99, background: C.red, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${C.ink}` }}>{unread}</span>}
        </button>
      </div>

      <div ref={containerRef} style={{ position: "relative", flex: 1, overflow: "hidden", background: "#E8F0E6", touchAction: "none", cursor: drag.current ? "grabbing" : "grab" }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>

        {/* 이동·확대되는 지도 레이어 */}
        <div style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})`, transformOrigin: "0 0", userSelect: "none" }}>
          <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", inset: 0, display: "block" }}>
            <rect width={MAP_W} height={MAP_H} fill="#E8F0E6" />
            {[110, 260, 410, 560, 690].map((y) => <line key={y} x1="0" y1={y} x2={MAP_W} y2={y} stroke="#FFFFFF" strokeWidth="30" />)}
            {[140, 370, 600].map((x) => <line key={x} x1={x} y1="0" x2={x} y2={MAP_H} stroke="#FFFFFF" strokeWidth="30" />)}
            <line x1="0" y1="380" x2={MAP_W} y2="380" stroke="#DDE3D9" strokeWidth="44" />
            <path d="M560,520 C600,560 640,600 700,620" stroke="#FFFFFF" strokeWidth="26" fill="none" />
            {/* 구역 */}
            <polygon points="600,500 760,500 760,690 600,690" fill="rgba(255,94,94,.12)" stroke="rgba(255,94,94,.5)" strokeWidth="2" strokeDasharray="10 7" />
            <circle cx="300" cy="470" r="70" fill="rgba(186,220,87,.10)" stroke="rgba(186,220,87,.5)" strokeWidth="2" strokeDasharray="8 7" />
            <text x="680" y="600" fill={C.red} fontSize="14" fontWeight="800" textAnchor="middle">반납금지</text>
            <text x="300" y="474" fill={C.go} fontSize="14" fontWeight="800" textAnchor="middle">+크레딧 존</text>
            {/* 확대 시 나타나는 상세 위치 라벨 */}
            {showLabels && MAP_POIS.map((p) => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r="4" fill={C.muted} />
                <text x={p.x + 8} y={p.y + 4} fill="#5B6159" fontSize="13" fontWeight="700">{p.label}</text>
              </g>
            ))}
          </svg>

          {/* 내 위치 */}
          <div className="me" style={{ left: USER_XY.x, top: USER_XY.y, transform: "translate(-50%,-50%)" }} />

          {/* 기기 핀 */}
          {SCOOTERS.map((s) => {
            const mx = (s.x / 100) * MAP_W, my = (s.y / 100) * MAP_H;
            return (
              <button key={s.id} className={"pin" + (sel && sel.id === s.id ? " sel" : "")} style={{ left: mx, top: my }} onClick={(e) => { e.stopPropagation(); pickPin(s); }}>
                {sel && sel.id === s.id && <span className="ping" />}
                <span className="b"><span className="i"><Icon name="scooter" size={16} /></span></span>
                {s.helmet && <span className="h"><Icon name="check" size={9} stroke={2.8} /></span>}
              </button>
            );
          })}
        </div>

        {/* 좌측 상단 메뉴 버튼 */}
        <button onClick={() => setMenu(true)} className="card" style={{ position: "absolute", top: 12, left: 12, width: 44, height: 44, borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, cursor: "pointer", border: "none", background: C.ink2 }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: 18, height: 2, borderRadius: 2, background: C.text }} />)}
        </button>

        {/* 확대/축소 · 내 위치 */}
        <div style={{ position: "absolute", right: 12, bottom: sel ? 12 : 12, display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={() => zoomBy(1.35)} className="card" style={{ width: 44, height: 44, borderRadius: 12, fontSize: 22, fontWeight: 800, cursor: "pointer", border: "none", background: C.ink2, color: C.text }}>+</button>
          <button onClick={() => zoomBy(1 / 1.35)} className="card" style={{ width: 44, height: 44, borderRadius: 12, fontSize: 24, fontWeight: 800, cursor: "pointer", border: "none", background: C.ink2, color: C.text }}>−</button>
          <button onClick={recenter} className="card" style={{ width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: "none", background: C.ink2, color: C.text }}><Icon name="locate" size={18} /></button>
        </div>

        {/* 안내 힌트 */}
        {!sel && <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", background: "rgba(0,0,0,.5)", color: "#fff", fontSize: 11, fontWeight: 700, padding: "6px 12px", borderRadius: 99, pointerEvents: "none" }}>드래그로 이동 · +/−로 확대</div>}

        {/* 메뉴 드로어 */}
        {menu && (
          <div style={{ position: "absolute", inset: 0, zIndex: 30 }} onClick={() => setMenu(false)}>
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)" }} />
            <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: 0, left: 0, bottom: 0, width: 260, background: C.ink2, borderRight: `1px solid ${C.line}`, padding: 18, animation: "gxrise .25s both" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <GashuLogo height={26} />
                <button onClick={() => setMenu(false)} style={{ background: "none", border: "none", color: C.muted, fontSize: 22, cursor: "pointer", display: "flex", alignItems: "center" }}><Icon name="close" size={18} /></button>
              </div>
              {MENU.map(([ic, label, key]) => (
                <button key={key} onClick={() => { setMenu(false); open(key); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "16px 8px", background: "none", border: "none", borderBottom: `1px solid ${C.line}`, cursor: "pointer", color: C.text, fontFamily: "inherit", textAlign: "left" }}>
                  <Gi e={ic} size={22} /><span style={{ flex: 1, fontWeight: 700, fontSize: 15 }}>{label}</span><span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span>
                </button>
              ))}
              <div className="tiny muted" style={{ position: "absolute", bottom: 20, left: 18 }}>가슈 · 안전하게 타슈~ v1.0.0</div>
            </div>
          </div>
        )}
      </div>

      {sel && (
        <div className="sheet" key={sel.id}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span className="stat-label">기기 번호</span>
              <span className="mono" style={{ fontSize: 20, fontWeight: 800, letterSpacing: "0px" }}>{sel.id}</span>
            </div>
            <span className="tag" style={{ background: sel.helmet ? C.goDim : "#FBE7E5", color: sel.helmet ? C.goInk : C.red }}>
              <span className="dot" style={{ background: sel.helmet ? C.go : C.red }} />헬멧 {sel.helmet ? "정상" : "점검중"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, color: C.muted }}>
            <span style={{ fontSize: 13 }}><Gi e="📍" size={13} /></span>
            <span className="tiny" style={{ fontWeight: 500 }}>{sel.addr} · <span className="mono">{sel.lat}, {sel.lng}</span></span>
          </div>
          <div style={{ display: "flex", gap: 26, margin: "16px 0 16px" }}>
            <Stat label="배터리" n={sel.bat} unit="%" />
            <Stat label="주행가능" n={sel.range} unit="km" />
            <Stat label="거리" n={sel.dist} unit="m" />
          </div>
          <button className="btn go lg block" disabled={!sel.helmet} onClick={() => sel.helmet && onRent(sel)}>
            {sel.helmet ? "이 기기로 타슈 →" : "헬멧 점검중 · 대여 불가유"}</button>
        </div>
      )}
    </div>
  );
}

/* ── 지도 메뉴: 이용안내 / 킥보드 정보 / 추천코스 / 보험 ── */
function VideoModal({ onClose }) {
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const caps = ["① 지도에서 가까운 기기 선택", "② 핸들의 QR 코드 스캔", "③ 헬멧 감지 · 3초 음주 측정", "④ 안전하게 출발!"];
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProg((p) => { if (p >= 100) { clearInterval(t); setPlaying(false); return 100; } return p + 1.5; }), 70);
    return () => clearInterval(t);
  }, [playing]);
  const idx = Math.min(caps.length - 1, Math.floor(prog / (100 / caps.length)));
  const done = prog >= 100;
  return (
    <div className="modalbg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 340, overflow: "hidden" }}>
        <div style={{ position: "relative", width: "100%", aspectRatio: "16/10", background: "linear-gradient(160deg,#1c2530,#F2F4EF)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div style={{ fontSize: 70, opacity: playing ? 1 : .5, transition: "opacity .3s" }}><Gi e="🛴" size={70} /></div>
          {playing && <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", color: "#fff", fontSize: 14, fontWeight: 800, textShadow: "0 1px 4px #000" }}>{caps[idx]}</div>}
          {!playing && (
            <button onClick={() => { if (done) setProg(0); setPlaying(true); }} style={{ position: "absolute", width: 64, height: 64, borderRadius: 99, border: "none", background: "rgba(186,220,87,.92)", color: "#1A1A22", fontSize: 26, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>{done ? <Icon name="refresh" size={24} /> : <Icon name="play" size={24} />}</button>
          )}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 4, background: "rgba(255,255,255,.15)" }}><div style={{ width: prog + "%", height: "100%", background: C.go }} /></div>
        </div>
        <div style={{ padding: 18 }}>
          <div style={{ fontWeight: 900, fontSize: 16 }}>가슈 이용방법 (60초)</div>
          <div className="tiny muted" style={{ marginTop: 4, lineHeight: 1.5 }}>기기 선택부터 안전 검증·출발까지 한눈에 확인하슈.</div>
          <button className="btn ghost" onClick={onClose} style={{ width: "100%", height: 46, marginTop: 14 }}>닫기</button>
        </div>
      </div>
    </div>
  );
}
function FeeScreen({ onBack }) {
  const blue = "#BADC57";
  const notes = [
    [["기본 잠금해제 요금", " 외에 주행 시간만큼 "], ["분당 요금이 부과", "돼유."]],
    [["추가 요금 산정 시 "], ["1분 미만은 1분으로 간주", "돼유."]],
    [["클린 라이더 골드 등급은 "], ["분당 요금 15% 할인", "이 적용돼유."]],
    [["심야(00시~05시) 주행은 "], ["요금이 20% 할증", "돼유."]],
    [["구독패스 이용 시 매일 "], ["기본 시간까지 무료", "로 탈 수 있어유."]]
  ];
  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="이용요금 안내" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 12 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: C.goInk }}>이용요금</div>
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 12 }}>
            기본 잠금해제 후 <span style={{ color: "#5E8B1E", fontWeight: 800 }}>주행 시간만큼 요금이 더해져유.</span><br />
            운영시간 05시~24시 · 반납 24시간<br />
            ※ 3월~11월 성수기는 24시간 운영해유.
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 22 }}>
          <div className="card" style={{ flex: 1, padding: "22px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 40 }}><Gi e="🕐" size={40} /></div>
            <div style={{ color: "#5E8B1E", fontWeight: 800, fontSize: 14, marginTop: 10 }}>기본 잠금해제</div>
            <div style={{ color: C.goInk, fontWeight: 900, fontSize: 22, marginTop: 12 }}>₩500</div>
          </div>
          <div className="card" style={{ flex: 1, padding: "22px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 40 }}><Gi e="⏱️" size={40} /></div>
            <div style={{ color: "#5E8B1E", fontWeight: 800, fontSize: 14, marginTop: 10 }}>주행 요금</div>
            <div style={{ color: C.goInk, fontWeight: 900, fontSize: 22, marginTop: 12 }}>분당 ₩180</div>
            <div className="tiny muted" style={{ marginTop: 6 }}>심야 00~05시 20% 할증</div>
          </div>
        </div>

        {/* 대전 스카이라인 일러스트 */}
        <svg viewBox="0 0 340 130" style={{ width: "100%", marginTop: 26, display: "block" }}>
          <line x1="46" y1="40" x2="46" y2="95" stroke="rgba(186,220,87,.30)" strokeWidth="6" />
          <circle cx="46" cy="34" r="9" fill="none" stroke="rgba(186,220,87,.30)" strokeWidth="5" />
          {[[90, 55], [130, 40], [180, 60], [230, 45], [280, 58]].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="34" height={95 - y} fill="rgba(186,220,87,.12)" />
          ))}
          <rect x="0" y="95" width="340" height="20" fill="rgba(186,220,87,.12)" />
          <path d="M232 58a6 6 0 0 1 .8-11 8 8 0 0 1 15 1.5 5 5 0 0 1-.8 9.5Z" fill="none" stroke="rgba(155,162,174,.5)" strokeWidth="1.6" />
          <g transform="translate(140 96)" fill="none" stroke="rgba(53,208,127,.55)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="5.5" cy="18" r="2.2" /><circle cx="18" cy="18" r="2.2" /><path d="M7.7 18h6.8l2.5-11" /><path d="M15 7h4" /></g>
        </svg>

        <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "18px 0 12px" }}>
          <span style={{ fontSize: 16 }}><Gi e="⚠️" size={16} /></span><span style={{ fontWeight: 900, fontSize: 15 }}>유의사항</span>
        </div>
        <div className="card" style={{ padding: 16 }}>
          {notes.map((line, i) => (
            <div key={i} style={{ display: "flex", gap: 8, padding: "7px 0", alignItems: "flex-start" }}>
              <span style={{ color: C.muted, lineHeight: 1.6 }}>•</span>
              <div style={{ fontSize: 13, lineHeight: 1.65, color: C.muted }}>
                {line.map(([txt, em], j) => <span key={j} style={em ? {} : { color: C.text, fontWeight: 700 }}>{txt}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GuideCircle({ children, bg }) {
  return <div style={{ width: 176, height: 176, borderRadius: 99, background: bg || "#F1F5E2", margin: "18px auto", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>{children}</div>;
}
function GuideStep({ n, title, desc, children }) {
  return (
    <div style={{ textAlign: "center", marginBottom: 22 }}>
      <div style={{ fontSize: 16, fontWeight: 900, letterSpacing: 1 }}>STEP {n}</div>
      <div style={{ fontWeight: 800, fontSize: 16, color: C.goInk, marginTop: 6 }}>{title}</div>
      <div className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, marginTop: 6, padding: "0 12px" }}>{desc}</div>
      {children}
    </div>
  );
}
const GUIDE_QR = [0, 1, 2, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 24];
const SAFETY_RULES = [
  { e: "⛑️", no: false, t: "안전모(헬멧) 착용!", d: "가슈는 헬멧을 써야 시동이 걸려유. 바이저·음주 센서도 함께 확인해유." },
  { e: "🚦", no: false, t: "교통법규 지키기!", d: "킥보드도 차예유. 보행자 보호를 위해 과속하지 않아유." },
  { e: "🍺", no: true, t: "음주 운전 금지!", d: "3초 음주 측정을 꼭 통과해야 해유. 잠깐의 방심이 사고를 불러와유." },
  { e: "👥", no: true, t: "2인 이상 동반 탑승 금지!", d: "가슈는 1인용이에유. 2인 이상 타면 사고 위험이 커져유." },
  { e: "🌧️", no: false, t: "눈·비·태풍엔 이용 자제!", d: "길이 미끄러워 위험해유. 평소보다 감속해서 타주슈." },
  { e: "🚸", no: true, t: "횡단보도 주행 금지!", d: "횡단보도에선 내려서 끌고 건너주슈." },
  { e: "🎒", no: false, t: "짐이 너무 무겁지 않게!", d: "무거운 짐을 들고 타면 조종이 어려워져유." },
  { e: "🚵", no: true, t: "가슈는 일상 이동용!", d: "경주·곡예 등 특수 목적으로 사용하면 안 돼유." }
];
const PROMISE_CHECKS = [
  { n: "01", d: "더 많은 사람이 탈 수 있게 기본 이용 시간을 지켜주슈." },
  { n: "02", d: "기본 이용 시간 안에 반납하면 다시 대여해서 이어 탈 수 있어유." },
  { n: "03", d: "기기를 고의로 훼손하거나 분실·절도하면 규정에 따라 위약금이 부과돼유." },
  { n: "04", d: "이용 중 위법·부당 행위로 손실·비용이 발생하면 이용자가 부담해야 해유." }
];

const GUIDE_TABS = [["about", "가슈란"], ["rent", "대여"], ["return", "반납"], ["safety", "안전과 약속"]];
function GuideScreen({ onBack }) {
  const [tab, setTab] = useState("about");
  const [modal, setModal] = useState(null);

  if (modal === "fee") return <FeeScreen onBack={() => setModal(null)} />;

  const rentSteps = [["1", "기기 찾기", "지도에서 헬멧 정상(⛑️)인 가까운 기기를 골라주슈."], ["2", "QR 스캔", "핸들의 QR 코드를 비추면 3초 컷으로 인증돼유."], ["3", "안전 검증", "헬멧 감지 → 3초 음주 측정을 통과해야 시동이 걸려유."], ["4", "출발", "'Engine Unlocked'가 뜨면 안전하게 출발하슈."]];
  const returnSteps = [["1", "반납 장소 확인", "반납금지 구역(빨간 영역) 밖, 통행에 방해되지 않는 곳에 세워주슈."], ["2", "주차 인증 사진", "기기가 잘 보이게 사진을 찍으면 AI가 올바른 주차인지 판정해유."], ["3", "반납 완료", "판정을 통과하면 반납이 끝나고 요금이 정산돼유."], ["+", "주차 보너스", "환승역 등 권장 구역에 세우면 크레딧을 드려유."]];
  const rules = ["헬멧은 반드시 착용해유 (미착용 시 시동 불가).", "음주 상태 주행 금지 · 초과 시 안심 귀가 패스를 안내해유.", "2인 이상 탑승 금지 · 1인 전용이에유.", "인도 주행 금지 · 자전거도로나 차도 우측으로 다녀유.", "만 16세 이상 + 원동기 면허가 있어야 이용할 수 있어유."];
  const promises = ["보행자와 다른 이용자를 먼저 배려할게유.", "반납은 깔끔하게, 거리를 깨끗하게 지킬게유.", "정해진 속도와 구역을 꼭 지킬게유."];

  const StepList = ({ items }) => (
    <>
      {items.map(([n, t, d]) => (
        <div key={n} className="card" style={{ padding: 14, marginBottom: 10, display: "flex", gap: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: 99, background: C.goDim, color: C.goInk, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, flexShrink: 0 }}>{n}</div>
          <div><div style={{ fontWeight: 800 }}>{t}</div><div className="tiny muted" style={{ marginTop: 2, lineHeight: 1.5 }}>{d}</div></div>
        </div>
      ))}
    </>
  );

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="이용안내" onBack={onBack} />
      {/* 탭 바 */}
      <div style={{ display: "flex", borderBottom: `1px solid ${C.line}`, flexShrink: 0 }}>
        {GUIDE_TABS.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ flex: 1, background: "none", border: "none", padding: "14px 0 12px", cursor: "pointer", fontFamily: "inherit", fontSize: 14, fontWeight: 800, color: tab === k ? C.go : C.muted, position: "relative" }}>
            {l}
            {tab === k && <span style={{ position: "absolute", left: "20%", right: "20%", bottom: -1, height: 3, borderRadius: 3, background: C.go }} />}
          </button>
        ))}
      </div>

      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 16 }}>
        {tab === "about" && (
          <div className="rise">
            <div style={{ textAlign: "center", padding: "10px 0 4px" }}>
              <div style={{ display: "flex", justifyContent: "center" }}><GashuLogo height={70} /></div>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.goInk, marginTop: 14, lineHeight: 1.4 }}>안전하게, 깨끗하게<br />스마트 모빌리티 도시</div>
            </div>
            <button className="btn go" onClick={() => setModal("video")} style={{ width: "100%", height: 52, marginTop: 26, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>▶ 이용방법 동영상 보기</button>
            <button className="btn ghost" onClick={() => setModal("fee")} style={{ width: "100%", height: 52, marginTop: 12, color: C.goInk }}>이용요금 안내</button>
            <div style={{ textAlign: "center", color: C.goInk, fontWeight: 700, fontSize: 14, lineHeight: 1.6, margin: "24px 0 8px" }}>
              가슈는 만 16세 이상, 원동기 면허가 있어야 이용할 수 있어유.<br />이용 규칙을 꼭 지켜주슈.
            </div>
            {/* 대전 스카이라인 일러스트 */}
            <svg viewBox="0 0 340 120" style={{ width: "100%", marginTop: 10, display: "block" }}>
              <path d="M20,95 Q70,40 120,95" fill="none" stroke="rgba(186,220,87,.35)" strokeWidth="3" />
              <path d="M120,95 Q160,55 200,95" fill="none" stroke="rgba(186,220,87,.25)" strokeWidth="3" />
              <line x1="280" y1="55" x2="280" y2="95" stroke="rgba(186,220,87,.4)" strokeWidth="4" />
              <circle cx="280" cy="50" r="7" fill="none" stroke="rgba(186,220,87,.4)" strokeWidth="3" />
              <rect x="0" y="95" width="340" height="25" fill="rgba(186,220,87,.10)" />
              <text x="170" y="112" fill="rgba(155,162,174,.6)" fontSize="9" fontWeight="700" textAnchor="middle">대전을 안전하게 달려유</text>
            </svg>
          </div>
        )}
        {tab === "rent" && (
          <div className="rise">
            <GuideStep n="01" title="가까운 가슈 찾기" desc="지도에서 헬멧 정상(⛑️)인 가까운 기기를 찾아주슈.">
              <GuideCircle>
                <span style={{ fontSize: 68 }}><Gi e="🛴" size={68} /></span>
                <span style={{ position: "absolute", top: 30, right: 44, fontSize: 30 }}><Gi e="📍" size={30} /></span>
              </GuideCircle>
            </GuideStep>

            <GuideStep n="02" title="QR 스캔 · 안전 검증" desc="핸들의 QR을 스캔하고 헬멧 감지·3초 음주 측정을 통과해주슈.">
              <GuideCircle>
                <div style={{ width: 82, height: 82, borderRadius: 14, background: "#fff", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 3, padding: 8 }}>
                  {Array.from({ length: 25 }).map((_, i) => <div key={i} style={{ background: GUIDE_QR.includes(i) ? "#111" : "transparent", borderRadius: 1 }} />)}
                </div>
                <span style={{ position: "absolute", bottom: 30, right: 40, fontSize: 26 }}><Gi e="🔓" size={26} /></span>
              </GuideCircle>
            </GuideStep>

            <GuideStep n="03" title="출발!" desc="'Engine Unlocked'가 뜨면 즐겁게 달려유!">
              <GuideCircle>
                <span style={{ fontSize: 68 }}><Gi e="🛴" size={68} /></span>
                <span style={{ position: "absolute", top: 30, left: 52, width: 40, height: 40, borderRadius: 99, background: "#BADC57", color: "#1A1A22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900 }}>✓</span>
              </GuideCircle>
            </GuideStep>

            {/* TIP */}
            <div style={{ margin: "8px -18px 0", background: C.ink2, padding: "24px 18px" }}>
              <div style={{ textAlign: "center" }}>
                <span className="tag" style={{ background: C.goDim, color: C.goInk }}>TIP</span>
                <div style={{ fontSize: 20, fontWeight: 900, color: C.goInk, marginTop: 12 }}>잠깐 세워두고 싶나유?</div>
              </div>
              <GuideCircle bg="#F1F5E2">
                <span style={{ fontSize: 58 }}><Gi e="🔒" size={58} /></span>
                <span style={{ position: "absolute", bottom: 42, left: 44, color: C.amber, display: "flex" }}><Icon name="refresh" size={24} /></span>
              </GuideCircle>
              <div style={{ textAlign: "center", fontWeight: 800, fontSize: 15 }}>주행을 일시정지하면 잠금이 걸려유.</div>
              <div className="muted" style={{ textAlign: "center", fontSize: 13.5, lineHeight: 1.6, marginTop: 8, padding: "0 6px" }}>다시 탈 때 앱에서 잠금 해제 버튼을 누르면 잠금이 풀리고 재이용할 수 있어유. 일시정지 중에도 요금은 계속 부과돼유.</div>
            </div>
          </div>
        )}
        {tab === "return" && (
          <div className="rise">
            <GuideStep n="01" title="반납 장소 확인" desc="반납금지 구역(빨간 영역) 밖, 통행에 방해되지 않는 곳에 세워주슈.">
              <GuideCircle>
                <span style={{ fontSize: 60 }}><Gi e="🛴" size={60} /></span>
                <span style={{ position: "absolute", top: 28, right: 40, fontSize: 34 }}><Gi e="🅿️" size={34} /></span>
              </GuideCircle>
            </GuideStep>

            <GuideStep n="02" title="주차 인증 사진" desc="기기가 잘 보이게 촬영하면 AI가 올바른 주차인지 자동으로 판정해유.">
              <GuideCircle>
                <span style={{ fontSize: 62 }}><Gi e="📷" size={62} /></span>
                <span style={{ position: "absolute", bottom: 34, left: 44, fontSize: 26 }}><Gi e="🛴" size={26} /></span>
              </GuideCircle>
            </GuideStep>

            <GuideStep n="03" title="반납 완료" desc="반납 완료 안내(앱 알림)를 '꼭' 확인하고 이동해주슈.">
              <GuideCircle>
                <span style={{ fontSize: 66 }}><Gi e="🛴" size={66} /></span>
                <span style={{ position: "absolute", top: 30, left: 52, width: 40, height: 40, borderRadius: 99, background: "#BADC57", color: "#1A1A22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900 }}>✓</span>
              </GuideCircle>
            </GuideStep>

            {/* TIP */}
            <div style={{ margin: "8px -18px 0", background: C.ink2, padding: "24px 18px" }}>
              <div style={{ textAlign: "center" }}>
                <span className="tag" style={{ background: C.goDim, color: C.goInk }}>TIP</span>
                <div style={{ fontSize: 20, fontWeight: 900, color: C.goInk, marginTop: 12 }}>주차 잘하면 크레딧을 드려유</div>
              </div>
              <GuideCircle bg="#F1F5E2">
                <span style={{ fontSize: 58 }}><Gi e="🅿️" size={58} /></span>
                <span style={{ position: "absolute", bottom: 40, right: 44, fontSize: 26 }}><Gi e="🪙" size={26} /></span>
              </GuideCircle>
              <div style={{ textAlign: "center", fontWeight: 800, fontSize: 15 }}>환승역 등 권장 구역에 반납해보슈.</div>
              <div className="muted" style={{ textAlign: "center", fontSize: 13.5, lineHeight: 1.6, marginTop: 8, padding: "0 6px" }}>지도의 '+크레딧 존'에 주차하면 크레딧을 적립해드려유. 다 같이 거리를 깨끗하게 만드는 거쥬.</div>
            </div>
          </div>
        )}
        {tab === "safety" && (
          <div className="rise">
            <div style={{ textAlign: "center", marginBottom: 6 }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.goInk, lineHeight: 1.3 }}>안전 운전! 꼭 지켜주슈.</div>
              <div className="muted" style={{ fontSize: 13, fontWeight: 700, marginTop: 8 }}>#안전운전 #안전수칙 #꼭_지켜유</div>
            </div>
            <div style={{ marginTop: 10 }}>
              {SAFETY_RULES.map((r) => (
                <div key={r.t} style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "14px 0" }}>
                  <div style={{ width: 56, height: 56, borderRadius: 99, background: C.surface, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", flexShrink: 0 }}>
                    <Gi e={r.e} size={24} />
                    {r.no && <span style={{ position: "absolute", color: C.red, display: "flex" }}><Icon name="no" size={46} stroke={1.6} /></span>}
                  </div>
                  <div style={{ flex: 1, paddingTop: 2 }}>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{r.t}</div>
                    <div className="muted" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 4 }}>{r.d}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* 가슈의 약속 밴드 */}
            <div style={{ margin: "18px -18px 0", background: C.ink2, padding: "24px 18px 28px" }}>
              <div style={{ textAlign: "center", marginBottom: 22 }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: C.goInk, lineHeight: 1.3 }}>가슈의 약속! 함께 지켜유.</div>
                <div className="muted" style={{ fontSize: 13, fontWeight: 700, marginTop: 8 }}>#책임 #의무 #모두_같이_지켜유</div>
              </div>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 31, top: 32, bottom: 32, width: 2, background: C.go, opacity: .5 }} />
                {PROMISE_CHECKS.map((c) => (
                  <div key={c.n} style={{ display: "flex", gap: 14, alignItems: "flex-start", paddingBottom: 18, position: "relative" }}>
                    <div style={{ width: 64, height: 64, borderRadius: 99, border: `2px solid ${C.go}`, background: C.ink2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative", zIndex: 1 }}>
                      <span style={{ fontSize: 10, color: C.goInk, fontWeight: 700 }}>Check</span>
                      <span style={{ fontSize: 18, color: C.goInk, fontWeight: 900 }}>{c.n}</span>
                    </div>
                    <div className="muted" style={{ flex: 1, fontSize: 13.5, lineHeight: 1.65, paddingTop: 14 }}>{c.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {modal === "video" && <VideoModal onClose={() => setModal(null)} />}
    </div>
  );
}
function KbInfoScreen({ onBack, open }) {
  const specs = [["모델명", "GASHU S1"], ["최고 속도", "25 km/h (법정 제한)"], ["완충 주행거리", "최대 25 km"], ["배터리", "36V 리튬이온"], ["무게", "약 18 kg"], ["타이어", "10인치 공기입 타이어"], ["스마트 헬멧", "음주 센서 · BLE 연동"], ["안전 센서", "LiDAR 이탈 감지"], ["앱 연동", "실시간 위치 · 상태 동기화"]];
  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="킥보드 정보" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        <div className="card" style={{ padding: 24, textAlign: "center", background: "linear-gradient(135deg,#F1F5E2,#E7ECD6)" }}>
          <div style={{ fontSize: 72 }}><Gi e="🛴" size={72} /></div>
          <div style={{ fontSize: 20, fontWeight: 900, marginTop: 6 }}>GASHU S1</div>
          <div className="tiny muted">안전 특화 스마트 전동킥보드</div>
        </div>
        <div style={{ fontSize: 15, fontWeight: 900, margin: "18px 0 10px" }}>제원</div>
        <div className="card" style={{ overflow: "hidden" }}>
          {specs.map(([k, v], i) => (
            <div key={k} style={{ display: "flex", padding: "13px 16px", borderTop: i ? `1px solid ${C.line}` : "none" }}>
              <span className="muted" style={{ flex: 1, fontSize: 14 }}>{k}</span><span style={{ fontWeight: 700, fontSize: 14 }}>{v}</span>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: 14, marginTop: 14, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}><Gi e="🛡️" size={20} /></span><span className="tiny muted" style={{ fontWeight: 600, lineHeight: 1.5 }}>헬멧 연동·음주 측정·이탈 감지로 다른 킥보드와 차별화된 안전 기능을 제공해유.</span>
        </div>

        <div style={{ fontSize: 15, fontWeight: 900, margin: "20px 0 10px" }}>바로가기</div>
        <div style={{ display: "flex", gap: 10 }}>
          {[["🗺️", "추천코스", "가까운 라이딩 코스", "courses"], ["🛡️", "킥보드 보험", "PM 주행 보장 안내", "insurance"]].map(([ic, t, sub, key]) => (
            <button key={key} onClick={() => open(key)} className="card" style={{ flex: 1, padding: 16, cursor: "pointer", background: C.surface, fontFamily: "inherit", textAlign: "left", display: "flex", flexDirection: "column", gap: 6 }}>
              <Gi e={ic} size={30} />
              <div><div style={{ fontWeight: 800, fontSize: 14 }}>{t}</div><div className="tiny muted">{sub}</div></div>
              <span style={{ color: C.goInk, fontWeight: 700, fontSize: 12 }}>바로가기 ›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
function CoursesScreen({ onBack }) {
  const courses = [
    { e: "🌳", t: "캠퍼스 힐링 코스", area: "충남대 → 궁동", km: 3.5, min: 20, lv: "쉬움", hi: ["가로수길 라이딩", "카페거리 경유"] },
    { e: "🌃", t: "유성온천 야경 코스", area: "유성온천역 → 봉명동", km: 5.0, min: 30, lv: "보통", hi: ["온천천 야경", "족욕 체험장"] },
    { e: "🌊", t: "갑천 라이딩 코스", area: "어은동 → 갑천 둔치", km: 8.0, min: 45, lv: "도전", hi: ["강변 자전거도로", "일몰 포인트"] },
    { e: "🔬", t: "카이스트 탐방 코스", area: "카이스트 → 어은동", km: 4.0, min: 25, lv: "쉬움", hi: ["거위 연못", "대학 캠퍼스"] }
  ];
  const lvColor = { "쉬움": C.go, "보통": C.amber, "도전": C.red };
  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="추천 코스" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        <div className="tiny muted" style={{ marginBottom: 12, lineHeight: 1.5 }}>대전 유성구의 안전하고 경치 좋은 라이딩 코스를 골라봤어유.</div>
        {courses.map((c) => (
          <div key={c.t} className="card" style={{ padding: 16, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Gi e={c.e} size={28} />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 15 }}>{c.t}</div><div className="tiny muted">{c.area}</div></div>
              <span className="tag" style={{ background: C.surface2, color: lvColor[c.lv] }}>{c.lv}</span>
            </div>
            <div style={{ display: "flex", gap: 16, margin: "12px 0" }}>
              <span className="tiny muted">거리 <b className="mono" style={{ color: C.text }}>{c.km}km</b></span>
              <span className="tiny muted">예상 <b className="mono" style={{ color: C.text }}>{c.min}분</b></span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {c.hi.map((h) => <span key={h} className="tiny" style={{ color: C.muted, background: C.surface2, padding: "4px 10px", borderRadius: 99 }}>#{h}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
const INS_BASIC = [
  ["보험기간", "가입일 00:00부터 1년 단위로 갱신"],
  ["보험계약자", "가슈 (운영사)"],
  ["피보험자", "가슈에 가입해 이용하는 회원 전체 (만 16세 이상)"],
  ["수익자", "피보험자 본인 (사망 시 법정상속인)"]
];
const INS_COVERAGE = [
  { name: "사망·후유장해", red: "(15세 미만자 사망제외)", reason: "보험기간 중 자전거 또는 PM 사고로 사망 시 2,000만원.\n후유장해(3%~100%) 시 타제도와 관계없이 2,000만원 한도." },
  { name: "상해 진단 위로금", reason: "자전거·PM 교통사고로 4주 이상 치료 진단 시 진단일 기준 1회 지급\n· 4주(28일) 이상: 10만원\n· 5주(35일) 이상: 20만원\n· 6주(42일) 이상: 30만원\n· 7주(49일) 이상: 40만원\n· 8주(56일) 이상: 50만원", reasonRed: "※ 단, 6일 이상 입원 시 추가로 20만원 지급" },
  { name: "사고 벌금", red: "(만 14세 미만자 제외)", reason: "운전 중 타인을 사상케 해 확정판결로 벌금 부담 시\n1사고당 2,000만원 한도 내 실비보상." },
  { name: "변호사 선임비용", red: "(만 14세 미만자 제외)", reason: "운전 중 타인 사상으로 구속영장에 의해 구속되거나 공소 제기 시\n1사고당 200만원 한도." },
  { name: "교통사고 처리지원금", red: "(만 14세 미만자 제외)", reason: "운전 중 타인(가족 제외, 동승자 포함)을 사망케 하거나 중대법규위반 6주 이상 진단·중상해로 검찰에 공소 제기되어 형사합의 시\n1사고당 3,000만원 한도." }
];
const INS_DOCS = [
  { t: "공통서류", d: "보험금청구서, 신분증 사본(미성년자는 부모 중 1인), 통장 사본, 주민등록초본, 최초진단서(진단 주 기재), 초진진료차트, 입퇴원확인서(6일 이상 입원 시)", note: "※ 사고장소는 반드시 기재해주슈. 미기재 시 보험금 지급에 제한이 있을 수 있어유." },
  { t: "후유장애", d: "장해진단서(입원 또는 치료 병원). 다만 운동장해의 경우 AMA식 장해진단서·장애인복지법상 장해진단서는 해당되지 않아유.", note: "※ 원본으로 우편 접수만 가능해유." },
  { t: "사망", d: "사망진단서, 기본증명서, 가족관계증명서, 혼인증명서, 위임장, 인감증명서(위임장 기재 전원), 지급결의서, 교통사고확인서", note: "※ 원본으로 우편 접수만 가능해유." }
];
function InsuranceScreen({ onBack, toast }) {
  const [joined, setJoined] = useState(false);
  const blue = "#BADC57";
  const Pill = ({ children }) => (
    <div style={{ display: "flex", justifyContent: "center", margin: "26px 0 14px" }}>
      <span style={{ background: blue, color: "#1A1A22", fontWeight: 800, fontSize: 14, padding: "8px 22px", borderRadius: 99 }}>{children}</span>
    </div>
  );
  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="킥보드 보험" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        {/* 안내 */}
        <div className="card" style={{ padding: 18, background: C.surface }}>
          <div style={{ color: blue, fontWeight: 900, fontSize: 17, lineHeight: 1.4 }}>대전 PM 이용자를 위한{"\n"}가슈 안전보험 안내</div>
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 10 }}>가슈 이용 중 자전거 또는 PM(개인형 이동장치) 사고에 대비해 제휴 손해보험사와 보험계약을 체결하여, 아래와 같이 보장내용 및 청구방법을 안내드려유.</div>
        </div>

        {/* 기본정보 */}
        <Pill>기본정보</Pill>
        {INS_BASIC.map(([k, v]) => (
          <div key={k} style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 900, fontSize: 15 }}>{k}</div>
            <div className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, marginTop: 4 }}>{v}</div>
          </div>
        ))}

        {/* 보장내용 */}
        <Pill>보장내용</Pill>
        <div className="card" style={{ overflow: "hidden", borderTop: `2px solid ${C.text}` }}>
          <div style={{ display: "flex", background: C.surface2 }}>
            <div style={{ width: 116, padding: "10px 12px", fontWeight: 800, fontSize: 13, textAlign: "center", flexShrink: 0, borderRight: `1px solid ${C.line}` }}>보장명</div>
            <div style={{ flex: 1, padding: "10px 12px", fontWeight: 800, fontSize: 13, textAlign: "center" }}>보험금 지급사유</div>
          </div>
          {INS_COVERAGE.map((c, i) => (
            <div key={c.name} style={{ display: "flex", borderTop: `1px solid ${C.line}` }}>
              <div style={{ width: 116, padding: "12px", flexShrink: 0, borderRight: `1px solid ${C.line}` }}>
                <div style={{ fontWeight: 800, fontSize: 12.5, lineHeight: 1.5 }}>{c.name}</div>
                {c.red && <div style={{ color: C.warning, fontSize: 11, fontWeight: 700, marginTop: 3, lineHeight: 1.4 }}>{c.red}</div>}
              </div>
              <div style={{ flex: 1, padding: "12px" }}>
                <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.7, whiteSpace: "pre-line" }}>{c.reason}</div>
                {c.reasonRed && <div style={{ color: C.warning, fontSize: 12.5, fontWeight: 700, marginTop: 6, lineHeight: 1.5 }}>{c.reasonRed}</div>}
              </div>
            </div>
          ))}
        </div>

        {/* 첨부서류 */}
        <Pill>보험금 지급사유별 첨부서류</Pill>
        {INS_DOCS.map((d) => (
          <div key={d.t} style={{ marginBottom: 18 }}>
            <div style={{ color: blue, fontWeight: 900, fontSize: 15, marginBottom: 6 }}>{d.t}</div>
            <div className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>{d.d}</div>
            <div style={{ color: C.muted, fontSize: 12.5, lineHeight: 1.6, marginTop: 4, opacity: .9 }}>{d.note}</div>
          </div>
        ))}

        {/* 문의 */}
        <div className="card" style={{ padding: 16, marginTop: 6 }}>
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>보험금 관련 서류 및 기타 문의는 아래로 연락주시면 돼유.</div>
          <div style={{ fontWeight: 800, fontSize: 13.5, marginTop: 10, lineHeight: 1.7 }}>
            Tel : 1533-0000<br />Fax : 0505-000-0000<br />email : help@gashu.example
          </div>
          <div className="tiny muted" style={{ marginTop: 10 }}>제휴 손해보험사를 통해 운영돼유 · 데모 화면</div>
        </div>

        {/* 가입 CTA */}
        <div className="card" style={{ padding: 16, marginTop: 16, display: "flex", alignItems: "center" }}>
          <div style={{ flex: 1 }}><div className="tiny muted" style={{ fontWeight: 700 }}>월 보험료 (골드 등급 20% 할인)</div><div className="mono" style={{ fontSize: 20, fontWeight: 900 }}>₩3,900<span className="tiny muted" style={{ textDecoration: "line-through", marginLeft: 6 }}>₩4,900</span></div></div>
        </div>
        <button className="btn go" disabled={joined} onClick={() => { setJoined(true); toast("보험 가입 신청됐슈! 다음 주행부터 적용돼유 🛡️"); }} style={{ width: "100%", height: 54, marginTop: 14 }}>{joined ? "✓ 가입 완료" : "보험 가입하기"}</button>
        <div className="tiny muted" style={{ textAlign: "center", marginTop: 10, lineHeight: 1.5 }}>실제 가입·보장은 제휴 손해보험사 약관을 따라유. 본 화면은 데모용 예시예유.</div>
      </div>
    </div>
  );
}

/* ── HOME ── */
function HomeScreen({ user, setTab, toast, open }) {
  const Tile = ({ t, sub, ic, go }) => (
    <div onClick={go} className="card tap" style={{ flex: 1, padding: 15, display: "flex", flexDirection: "column", gap: 12, cursor: "pointer" }}>
      <div style={{ width: 38, height: 38, borderRadius: 11, background: C.goDim, color: C.goInk, display: "flex", alignItems: "center", justifyContent: "center" }}><Gi e={ic} size={20} /></div>
      <div><div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-.3px" }}>{t}</div>
        <div className="tiny muted" style={{ marginTop: 3, fontWeight: 500 }}>{sub}</div></div>
    </div>
  );
  return (
    <div className="scroll pad rise" style={{ paddingBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0 16px" }}>
        <GashuLogo height={26} />
        <button onClick={() => open("notifications")} style={{ background: "none", border: "none", cursor: "pointer", color: C.text, display: "flex", padding: 4, position: "relative" }}>
          <Icon name="bell" size={22} />
          <span style={{ position: "absolute", top: 3, right: 3, width: 8, height: 8, borderRadius: 99, background: C.yellow, border: "1.5px solid #fff" }} />
        </button>
      </div>

      {/* 지갑 요약 — Rule4 라벨 스택 + 숫자/단위 분리 */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.muted }}><b style={{ fontWeight: 800, color: C.text }}>{user.name}</b> 님, 안전하게 타슈~</div>
        <div style={{ display: "flex", marginTop: 18 }}>
          <div onClick={() => setTab("wallet")} className="tap" style={{ flex: 1, cursor: "pointer" }}>
            <Stat label="크레딧" n={won(user.credit)} />
          </div>
          <div style={{ width: 1, background: C.line, margin: "2px 6px" }} />
          <div onClick={() => setTab("mile")} className="tap" style={{ flex: 1, cursor: "pointer", paddingLeft: 18 }}>
            <Stat label="클린 포인트" n={user.cleanPoints.toLocaleString()} unit="P" valColor={C.goInk} />
          </div>
        </div>
      </div>

      {/* 메인 액션: 타슈 — Rule3 py-4/px-6 덩어리감 */}
      <button className="btn go block" style={{ marginTop: 14, height: 62, borderRadius: 16, justifyContent: "space-between", padding: "0 22px" }} onClick={() => { setTab("map"); toast("지도에서 기기를 골라 타슈~"); }}>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
          <span style={{ fontSize: 17, fontWeight: 800 }}>QR 스캔하고 바로 타슈</span>
          <span style={{ fontSize: 12, fontWeight: 500, opacity: .65 }}>주변 킥보드 4대 대기중</span>
        </span>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(32,41,10,.10)", display: "flex", alignItems: "center", justifyContent: "center" }}><Gi e="▦" size={22} /></span>
      </button>

      {/* 이벤트 — Rule2 화이트 카드 + 옐로우 포인트(원색 면분할 금지) */}
      <div onClick={() => toast("이벤트 페이지는 준비중이에유")} className="card tap" style={{ marginTop: 14, padding: 15, display: "flex", alignItems: "center", gap: 13, cursor: "pointer" }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: C.yellow, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "#3B2E00" }}><Gi e="🎁" size={22} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 14.5, fontWeight: 800, letterSpacing: "-.3px" }}>친구 초대 이벤트</span>
            <span className="tag point" style={{ padding: "2px 7px" }}>+3,000</span>
          </div>
          <div className="tiny muted" style={{ marginTop: 3, fontWeight: 500 }}>친구도 나도 크레딧 받는 이벤트, 지금 참여하슈</div>
        </div>
        <span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span>
      </div>

      {/* 안전 등급 — Rule2 화이트 카드 + 골드 포인트 */}
      <div onClick={() => setTab("mile")} className="card tap" style={{ marginTop: 12, padding: 15, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
        <div style={{ width: 46, height: 46, borderRadius: 13, background: "#FBF1D9", color: C.amber, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Gi e="🥇" size={24} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-.3px" }}>{user.grade}</div>
          <div className="tiny muted" style={{ marginTop: 3, fontWeight: 500 }}>안전하게 탈수록 요금이 싸져유</div>
        </div>
        <span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span>
      </div>

      <div className="seclabel" style={{ margin: "22px 2px 10px" }}>바로가기</div>
      <div style={{ display: "flex", gap: 11 }}>
        <Tile t="지도" sub="킥보드 찾기" ic="🗺️" go={() => setTab("map")} />
        <Tile t="스토어" sub="패스 구매" ic="🎟️" go={() => setTab("wallet")} />
        <Tile t="내 정보" sub="결제·기록" ic="👤" go={() => setTab("my")} />
      </div>

      <div className="seclabel" style={{ margin: "22px 2px 10px" }}>도움이 필요하슈?</div>
      <div className="card" style={{ overflow: "hidden" }}>
        {[["🛠️", "기기 고장신고", "고장난 킥보드를 알려주세유", () => open("faultreport")], ["🎧", "고객센터", "문의·신고·FAQ", () => open("support")]].map(([e, t, sub, fn], i) => (
          <div key={t} onClick={fn} className="tap" style={{ padding: 16, display: "flex", alignItems: "center", gap: 13, cursor: "pointer", borderTop: i ? `1px solid ${C.line}` : "none" }}>
            <span style={{ color: C.muted, display: "flex" }}><Gi e={e} size={21} /></span>
            <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{t}</div><div className="tiny muted" style={{ marginTop: 2, fontWeight: 500 }}>{sub}</div></div>
            <span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── MILE / CLEAN RIDER ── */
/* ── 쿠폰 코드 복사 ── */
function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* fall through */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.focus(); ta.select();
    const ok = document.execCommand("copy"); document.body.removeChild(ta); return ok;
  } catch (e) { return false; }
}
function CodeBox({ code, toast }) {
  const [done, setDone] = useState(false);
  const copy = () => { const ok = copyText(code); if (ok) { setDone(true); setTimeout(() => setDone(false), 1400); } toast(ok ? "쿠폰 코드를 복사했슈 📋" : "복사가 안 돼유. 코드: " + code); };
  return (
    <div style={{ border: `1.5px dashed ${C.line}`, borderRadius: 12, padding: "12px 12px 12px 14px", margin: "16px 0 8px", background: C.surface, display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
        <div className="tiny muted" style={{ fontWeight: 700 }}>쿠폰 코드</div>
        <div className="mono" style={{ fontSize: 16, fontWeight: 900, letterSpacing: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{code}</div>
      </div>
      <button onClick={copy} className={done ? "btn ghost" : "btn go"} style={{ height: 40, padding: "0 14px", fontSize: 13, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", gap: 5, color: done ? C.go : undefined }}>
        {done ? "✓ 복사됨" : "📋 복사"}
      </button>
    </div>
  );
}

function MileScreen({ user, setUser, challenges, setChallenges, badges, setBadges, goWallet, claimCoupon, toast }) {
  const [modal, setModal] = useState(null);
  const [celebs, setCelebs] = useState([]);

  const pct = Math.min(100, Math.round((user.cleanPoints / 2000) * 100));
  const earnedBadges = badges.filter((b) => b.earned);
  const curTier = [...TIERS].reverse().find((t) => user.cleanPoints >= t.min) || TIERS[0];
  const nextTier = TIERS.find((t) => t.min > user.cleanPoints);

  const advance = (id) => {
    const c = challenges.find((x) => x.id === id);
    if (!c || c.cur >= c.tot) return;
    const cur = c.cur + 1, done = cur >= c.tot;
    setChallenges((prev) => prev.map((x) => (x.id === id ? { ...x, cur } : x)));
    if (done) {
      setUser((u) => ({ ...u, credit: u.credit + c.credit, cleanPoints: u.cleanPoints + c.points }));
      const q = [{ kind: "🎉 챌린지 달성!", icon: c.e, title: c.t, sub: `+${c.points} 클린 포인트 · +₩${c.credit.toLocaleString()} 크레딧` }];
      const b = badges.find((x) => x.id === c.badge);
      if (b && !b.earned) { setBadges((prev) => prev.map((x) => (x.id === c.badge ? { ...x, earned: true, date: "2026.07.03" } : x))); q.push({ kind: "🏅 배지 획득!", icon: b.icon, title: b.label, sub: b.desc }); }
      setCelebs((cur2) => [...cur2, ...q]);
    }
  };

  const COLORS = [C.go, C.amber, "#BADC57", C.red, "#fff"];

  return (
    <>
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="h1" style={{ padding: "2px 0 14px" }}>마일리지</div>

        {/* 등급 카드 → 화이트 마감 + 골드 포인트 + 데이터 위계 */}
        <div onClick={() => setModal({ type: "grade" })} className="card tap" style={{ padding: 18, cursor: "pointer" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "#FBF1D9", color: curTier.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Gi e={curTier.icon} size={24} /></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="stat-label">내 등급 · 눌러서 혜택 보기</span>
                <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-.4px" }}>{user.grade}</span>
              </div>
            </div>
            <Stat label="클린 포인트" n={user.cleanPoints.toLocaleString()} unit="P" align="right" valColor={C.text} />
          </div>
          <div className="bar" style={{ marginTop: 16 }}><div style={{ width: pct + "%", height: "100%", background: `linear-gradient(90deg,#F0C34A,${curTier.color})`, borderRadius: 99, transition: "width .5s" }} /></div>
          <div className="tiny muted" style={{ marginTop: 9, fontWeight: 500 }}>{nextTier ? `다음 등급(${nextTier.label})까지 ${(nextTier.min - user.cleanPoints).toLocaleString()}P 남았어유` : "최고 등급이에유!"} · 혜택 보기 →</div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          {/* 크레딧 지갑 → 지갑 탭 이동 */}
          <div onClick={goWallet} className="card tap" style={{ flex: 1, padding: 16, cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="stat-label">크레딧 지갑</span><span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={14} /></span></div>
            <div style={{ marginTop: 8 }}><NumUnit n={won(user.credit)} /></div>
          </div>
          <div className="card" style={{ flex: 1, padding: 16 }}>
            <span className="stat-label">획득 배지</span>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 10 }}>{earnedBadges.slice(0, 3).map((b) => <Gi key={b.id} e={b.icon} size={20} />)}<span className="mono muted" style={{ fontSize: 13 }}>{earnedBadges.length > 3 ? "+" + (earnedBadges.length - 3) : ""}</span></div>
          </div>
        </div>

        {/* 챌린지 */}
        <div style={{ fontSize: 15, fontWeight: 900, margin: "20px 0 10px" }}>진행 중인 챌린지</div>
        {challenges.map((c) => {
          const done = c.cur >= c.tot, p = Math.round((c.cur / c.tot) * 100);
          return (
            <div key={c.id} className="card" style={{ padding: 14, marginBottom: 10, borderColor: done ? C.go : C.line }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Gi e={c.e} size={22} />
                  <div><div style={{ fontWeight: 800, fontSize: 14 }}>{c.t}</div><div className="tiny muted">{c.d}</div></div></div>
                <span className="tag point">{c.r}</span>
              </div>
              <div style={{ height: 6, borderRadius: 99, background: C.surface2, overflow: "hidden" }}><div style={{ width: p + "%", height: "100%", background: C.go, transition: "width .4s" }} /></div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
                <span className="mono tiny muted" style={{ flex: 1 }}>{c.cur} / {c.tot}</span>
                {done
                  ? <span className="tag" style={{ background: C.goDim, color: C.goInk }}>✓ 달성 완료</span>
                  : <button onClick={() => advance(c.id)} className="btn go" style={{ height: 34, padding: "0 16px", fontSize: 12.5, borderRadius: 10 }}>진행하기</button>}
              </div>
            </div>
          );
        })}

        {/* 배지 → 정보 팝업 */}
        <div style={{ fontSize: 15, fontWeight: 900, margin: "8px 0 10px" }}>획득 배지 <span className="tiny muted" style={{ fontWeight: 600 }}>· 눌러서 정보 보기</span></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {badges.map((b) => (
            <button key={b.id} onClick={() => setModal({ type: "badge", badge: b })} className="card" style={{ width: 84, padding: "12px 6px", display: "flex", flexDirection: "column", alignItems: "center", opacity: b.earned ? 1 : .4, cursor: "pointer", background: C.surface, fontFamily: "inherit" }}>
              <Gi e={b.icon} size={26} /><div className="tiny" style={{ fontWeight: 700, marginTop: 6, textAlign: "center", color: C.text }}>{b.label}</div></button>
          ))}
        </div>

        {/* 제휴 혜택 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "20px 0 10px" }}>
          <span style={{ fontSize: 15, fontWeight: 900 }}>화이트 라이더 제휴 혜택</span>
          <button onClick={() => setModal({ type: "partners" })} style={{ background: "none", border: "none", color: C.goInk, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>둘러보기 ›</button>
        </div>
        {PARTNERS.slice(0, 2).map((p) => (
          <button key={p.id} onClick={() => setModal({ type: "coupon", partner: p })} className="card" style={{ width: "100%", padding: 14, marginBottom: 10, display: "flex", gap: 12, alignItems: "center", cursor: "pointer", background: C.surface, fontFamily: "inherit", textAlign: "left" }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center" }}><Gi e={p.icon} size={24} /></div>
            <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 14, color: C.text }}>{p.merchant} {p.title}</div><div className="tiny muted">{p.cond}</div></div>
            <span className="tag" style={{ background: C.goDim, color: C.goInk }}>쿠폰</span>
          </button>
        ))}
      </div>

      {/* ── 팝업(모달) ── */}
      {modal && (
        <div className="modalbg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {modal.type === "grade" && (
              <div style={{ padding: 22 }}>
                <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>클린 라이더 등급</div>
                <div className="tiny muted" style={{ marginBottom: 16 }}>안전하게 탈수록 등급이 오르고 혜택이 커져유.</div>
                {TIERS.map((t) => {
                  const on = t.key === curTier.key;
                  return (
                    <div key={t.key} style={{ borderRadius: 14, border: `1px solid ${on ? t.color : C.line}`, background: on ? "rgba(255,255,255,.04)" : "transparent", padding: 14, marginBottom: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Gi e={t.icon} size={20} />
                        <span style={{ fontWeight: 800, flex: 1 }}>{t.label}</span>
                        {on && <span className="tag" style={{ background: C.goDim, color: C.goInk }}>현재</span>}
                        <span className="tiny muted mono">{t.min.toLocaleString()}P~</span>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                        {t.perks.map((pk) => <span key={pk} className="tiny" style={{ color: C.muted, background: C.surface2, padding: "3px 8px", borderRadius: 99 }}>{pk}</span>)}
                      </div>
                    </div>
                  );
                })}
                <button className="btn ghost" onClick={() => setModal(null)} style={{ width: "100%", height: 46, marginTop: 4 }}>닫기</button>
              </div>
            )}

            {modal.type === "badge" && (
              <div style={{ padding: 24, textAlign: "center" }}>
                <div style={{ width: 92, height: 92, margin: "0 auto 14px", borderRadius: 99, background: modal.badge.earned ? C.goDim : C.surface, border: `2px solid ${modal.badge.earned ? C.go : C.line}`, display: "flex", alignItems: "center", justifyContent: "center", opacity: modal.badge.earned ? 1 : .5 }}><Gi e={modal.badge.icon} size={44} /></div>
                <div style={{ fontSize: 19, fontWeight: 900 }}>{modal.badge.label}</div>
                <span className="tag" style={{ background: modal.badge.earned ? C.goDim : C.surface2, color: modal.badge.earned ? C.go : C.muted, marginTop: 8 }}>{modal.badge.earned ? `✓ 획득 · ${modal.badge.date}` : "미획득"}</span>
                <div className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, margin: "14px 0" }}>{modal.badge.desc}</div>
                <div className="card" style={{ padding: 12, background: C.surface2, borderColor: C.surface2 }}>
                  <div className="tiny muted" style={{ fontWeight: 700 }}>획득 조건</div><div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 2 }}>{modal.badge.cond}</div>
                </div>
                <button className="btn go" onClick={() => setModal(null)} style={{ width: "100%", height: 48, marginTop: 16 }}>확인</button>
              </div>
            )}

            {modal.type === "coupon" && (
              <div style={{ padding: 24, textAlign: "center" }}>
                <div style={{ display: "flex", justifyContent: "center" }}><Gi e={modal.partner.icon} size={44} /></div>
                <div style={{ fontSize: 17, fontWeight: 900, marginTop: 8 }}>{modal.partner.merchant}</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: C.goInk, margin: "6px 0" }}>{modal.partner.off} 할인</div>
                <div className="tiny muted">{modal.partner.title} · {modal.partner.cond}</div>
                <CodeBox code={modal.partner.code} toast={toast} />
                <div className="tiny muted">유효기간 ~{modal.partner.exp}</div>
                <button className="btn go" onClick={() => { claimCoupon(modal.partner); setModal(null); toast("쿠폰함에 담았슈~ 지갑에서 확인하슈"); }} style={{ width: "100%", height: 50, marginTop: 16 }}>쿠폰 받기</button>
              </div>
            )}

            {modal.type === "partners" && (
              <div style={{ padding: 20 }}>
                <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>제휴 혜택 둘러보기</div>
                <div className="tiny muted" style={{ marginBottom: 14 }}>안전 데이터가 검증된 화이트 라이더 전용 혜택이에유.</div>
                {PARTNERS.map((p) => (
                  <button key={p.id} onClick={() => setModal({ type: "coupon", partner: p })} style={{ width: "100%", display: "flex", gap: 12, alignItems: "center", padding: "10px 4px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "left", color: C.text }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center" }}><Gi e={p.icon} size={22} /></div>
                    <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{p.merchant}</div><div className="tiny muted">{p.title}</div></div>
                    <span className="tag" style={{ background: C.goDim, color: C.goInk }}>{p.off}</span>
                  </button>
                ))}
                <button className="btn ghost" onClick={() => setModal(null)} style={{ width: "100%", height: 46, marginTop: 10 }}>닫기</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── 달성/획득 축하 효과 ── */}
      {celebs.length > 0 && (
        <div className="modalbg" style={{ zIndex: 85, overflow: "hidden" }}>
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="confetti" style={{ left: (i * 6.5) + "%", background: COLORS[i % COLORS.length], animation: `gxfall ${1 + (i % 5) * 0.25}s linear ${(i % 4) * 0.15}s infinite` }} />
          ))}
          <div className="modal" style={{ padding: 26, textAlign: "center", position: "relative", zIndex: 2 }}>
            <div style={{ fontSize: 12, fontWeight: 900, color: C.goInk, letterSpacing: 1 }}>{celebs[0].kind}</div>
            <div style={{ margin: "10px 0", display: "flex", justifyContent: "center", animation: "gxpop .45s cubic-bezier(.2,.9,.3,1) both" }}><Gi e={celebs[0].icon} size={64} /></div>
            <div style={{ fontSize: 20, fontWeight: 900 }}>{celebs[0].title}</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{celebs[0].sub}</div>
            <button className="btn go" onClick={() => setCelebs((q) => q.slice(1))} style={{ width: "100%", height: 50, marginTop: 20 }}>확인</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ── 패스 구매 플로우 (다단계) ── */
function PurchaseFlow({ pass, user, onClose, onDone }) {
  const pays = user.payments || [];
  const [step, setStep] = useState("method");
  const [payId, setPayId] = useState((pays.find((p) => p.default) || pays[0] || {}).id || null);
  const [agree, setAgree] = useState(false);
  const isSub = pass.kind === "구독";
  const pay = pays.find((p) => p.id === payId);

  useEffect(() => { if (step === "processing") { const t = setTimeout(() => setStep("done"), 1600); return () => clearTimeout(t); } }, [step]);

  const STEPS = ["method", "confirm", "done"];
  const idx = STEPS.indexOf(step === "processing" ? "confirm" : step);

  return (
    <div className="modalbg" onClick={step === "processing" ? undefined : onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {step !== "done" && (
          <div className="dots" style={{ paddingTop: 18 }}>{[0, 1, 2].map((i) => <i key={i} className={i <= idx ? "on" : ""} />)}</div>
        )}

        {step === "method" && (
          <div style={{ padding: "6px 22px 22px" }}>
            <div style={{ fontSize: 18, fontWeight: 900 }}>결제수단 선택</div>
            <div className="tiny muted" style={{ marginBottom: 14 }}>{pass.title}</div>
            {pays.length === 0 && <div className="tiny muted" style={{ marginBottom: 12, lineHeight: 1.5 }}>등록된 결제수단이 없어유. MY → 결제수단에서 추가할 수 있어유. (데모는 그대로 진행돼유)</div>}
            {pays.map((p) => (
              <button key={p.id} onClick={() => setPayId(p.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 4px", background: "none", border: "none", cursor: "pointer", color: C.text, fontFamily: "inherit" }}>
                <span style={{ width: 18, height: 18, borderRadius: 99, border: `2px solid ${payId === p.id ? C.go : C.muted}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{payId === p.id && <span style={{ width: 8, height: 8, borderRadius: 99, background: C.go }} />}</span>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: p.color, color: p.fg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900 }}>{p.icon}</div>
                <span style={{ flex: 1, textAlign: "left", fontWeight: 700 }}>{p.brand}</span>
                {p.default && <span className="tag" style={{ background: C.goDim, color: C.goInk }}>기본</span>}
              </button>
            ))}
            <button className="btn go" onClick={() => setStep("confirm")} style={{ width: "100%", height: 50, marginTop: 16 }}>다음</button>
            <button className="btn ghost" onClick={onClose} style={{ width: "100%", height: 46, marginTop: 8 }}>취소</button>
          </div>
        )}

        {step === "confirm" && (
          <div style={{ padding: "6px 22px 22px" }}>
            <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 14 }}>주문 확인</div>
            <div className="card" style={{ padding: 14, background: C.surface }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span className="muted" style={{ fontSize: 13 }}>상품</span><span style={{ fontWeight: 700, fontSize: 13 }}>{pass.title}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span className="muted" style={{ fontSize: 13 }}>이용 기간</span><span style={{ fontWeight: 700, fontSize: 13 }}>{pass.per}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span className="muted" style={{ fontSize: 13 }}>결제수단</span><span style={{ fontWeight: 700, fontSize: 13 }}>{pay ? pay.brand : "기본 결제수단"}</span></div>
              <div style={{ height: 1, background: C.line, margin: "8px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 0" }}><span style={{ fontWeight: 800, fontSize: 14 }}>결제 금액</span><span className="mono" style={{ fontWeight: 900, fontSize: 18 }}>{won(pass.price)}</span></div>
            </div>
            {isSub && (
              <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: C.goDim }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: C.goInk, marginBottom: 4 }}>🔄 자동 갱신 구독</div>
                <div className="tiny" style={{ color: C.goInk, lineHeight: 1.6, opacity: .95 }}>매 {pass.per}마다 {won(pass.price)}이 자동 결제돼유. 다음 결제일 2026.08.02 · 언제든 해지할 수 있어유.</div>
              </div>
            )}
            <button onClick={() => setAgree(!agree)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "14px 2px", background: "none", border: "none", cursor: "pointer", color: C.text, fontFamily: "inherit", textAlign: "left" }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: agree ? C.go : C.surface2, color: "#1A1A22", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, flexShrink: 0 }}>{agree ? "✓" : ""}</span>
              <span className="tiny" style={{ fontWeight: 600 }}>{isSub ? "구독 결제 및 자동 갱신 약관에 동의해유 (필수)" : "결제 약관에 동의해유 (필수)"}</span>
            </button>
            <button className="btn go" disabled={!agree} onClick={() => setStep("processing")} style={{ width: "100%", height: 50 }}>{won(pass.price)} 결제하기</button>
            <button className="btn ghost" onClick={() => setStep("method")} style={{ width: "100%", height: 46, marginTop: 8 }}>이전</button>
          </div>
        )}

        {step === "processing" && (
          <div style={{ padding: "20px 22px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: 99, border: `3px solid ${C.surface2}`, borderTopColor: C.go, animation: "gxspin .8s linear infinite" }} />
            <div style={{ fontWeight: 800 }}>결제 중이에유…</div>
            <div className="tiny muted">{pay ? pay.brand : "기본 결제수단"}으로 승인 요청 중</div>
          </div>
        )}

        {step === "done" && (
          <div style={{ padding: 26, textAlign: "center" }}>
            <div style={{ width: 100, height: 100, margin: "0 auto 16px", borderRadius: 99, background: C.goDim, border: `3px solid ${C.go}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, animation: "gxpop .4s both" }}><Gi e="🎫" size={48} /></div>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.goInk }}>{isSub ? "구독이 시작됐슈!" : "패스가 적용됐슈!"}</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{pass.title}<br />{isSub ? "다음 결제일 2026.08.02 · 마이패스에서 해지할 수 있어유." : "만료일까지 이용할 수 있어유."}</div>
            <button className="btn go" onClick={() => onDone({ payId })} style={{ width: "100%", height: 50, marginTop: 20 }}>확인</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 패스 관리 · 구독 해지 ── */
function ManagePassModal({ pass, onClose, onCancel, onResume }) {
  const [confirm, setConfirm] = useState(false);
  const isSub = pass.kind === "구독";
  const canceled = pass.status === "CANCELED";
  return (
    <div className="modalbg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: 22 }}>
          <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 14 }}>패스 관리</div>
          <div className="card" style={{ padding: 16, background: C.surface }}>
            <div style={{ fontWeight: 900, fontSize: 15, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}><Gi e="🎫" size={16} /> {pass.title}</div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}><span className="muted" style={{ fontSize: 13 }}>이용 기간</span><span style={{ fontWeight: 700, fontSize: 13 }}>~{pass.expiresAt}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}><span className="muted" style={{ fontSize: 13 }}>자동 갱신</span><span style={{ fontWeight: 700, fontSize: 13, color: isSub ? (canceled ? C.amber : C.go) : C.muted }}>{isSub ? (canceled ? "해지 예정" : "ON") : "없음(1회성)"}</span></div>
            {isSub && !canceled && <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}><span className="muted" style={{ fontSize: 13 }}>다음 결제일</span><span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{pass.expiresAt}</span></div>}
          </div>

          {isSub && !canceled && (confirm ? (
            <div style={{ marginTop: 14 }}>
              <div style={{ padding: 12, borderRadius: 12, background: "#FBE7E5", color: "#B42318", fontSize: 12.5, lineHeight: 1.6, marginBottom: 12 }}>정말 해지할까유? {pass.expiresAt}까지는 그대로 이용되고, 이후 자동 갱신이 중단돼유.</div>
              <button className="btn" onClick={onCancel} style={{ width: "100%", height: 50, background: C.red, color: "#fff" }}>해지 확정</button>
              <button className="btn ghost" onClick={() => setConfirm(false)} style={{ width: "100%", height: 46, marginTop: 8 }}>계속 이용할래유</button>
            </div>
          ) : (
            <button className="btn ghost" onClick={() => setConfirm(true)} style={{ width: "100%", height: 50, marginTop: 14, color: C.red }}>구독 해지하기</button>
          ))}

          {isSub && canceled && (
            <div style={{ marginTop: 14 }}>
              <div className="tiny muted" style={{ textAlign: "center", marginBottom: 12, lineHeight: 1.5 }}>{pass.expiresAt}까지 이용 가능 · 이후 갱신되지 않아유.</div>
              <button className="btn go" onClick={onResume} style={{ width: "100%", height: 50 }}>구독 재개하기</button>
            </div>
          )}

          {!isSub && <div className="tiny muted" style={{ textAlign: "center", marginTop: 14, lineHeight: 1.5 }}>1회성 패스는 별도 해지가 없어유. {pass.expiresAt}까지 이용돼유.</div>}

          <button className="btn ghost" onClick={onClose} style={{ width: "100%", height: 46, marginTop: 8 }}>닫기</button>
        </div>
      </div>
    </div>
  );
}

const COUPON_STATUS = { AVAILABLE: { t: "사용가능", bg: C.goDim, fg: C.go }, USED: { t: "사용완료", bg: C.surface2, fg: C.muted }, EXPIRED: { t: "기간만료", bg: "#FBE7E5", fg: C.red } };
function WalletScreen({ user, wallet, chargeCredit, buyPass, cancelPass, resumePass, addCoupon, useCoupon, toast }) {
  const [view, setView] = useState("main");
  const [modal, setModal] = useState(null);
  const [code, setCode] = useState("");
  const owned = (id) => wallet.passes.some((p) => p.id === id);

  if (view === "tx") {
    return (
      <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <div className="pad" style={{ display: "flex", alignItems: "center", paddingTop: 4, position: "relative", height: 44 }}>
          <button className="btn ghost" onClick={() => setView("main")} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
          <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontWeight: 800, fontSize: 16, pointerEvents: "none" }}>크레딧 내역</div>
        </div>
        <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
          {wallet.tx.map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "14px 2px", borderBottom: `1px solid ${C.line}` }}>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{t.label}</div><div className="tiny muted mono">{t.date}</div></div>
              <div className="mono" style={{ fontWeight: 800, fontSize: 15, color: t.dir === "in" ? C.go : C.text }}>{t.dir === "in" ? "+" : "-"}{won(t.amount)}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="h1" style={{ padding: "2px 0 14px" }}>지갑 · 스토어</div>

        <div className="card" style={{ padding: 20 }}>
          <span className="stat-label">크레딧 잔액</span>
          <div style={{ margin: "8px 0 16px" }}><span className="mono" style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-1px", fontVariantNumeric: "tabular-nums" }}>{won(user.credit)}</span></div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn go" onClick={() => setModal({ type: "charge" })} style={{ flex: 1, height: 46, fontSize: 14 }}>충전하기</button>
            <button className="btn ghost" onClick={() => setView("tx")} style={{ flex: 1, height: 46, fontSize: 14 }}>사용 내역</button>
          </div>
        </div>

        {wallet.passes.length > 0 && (
          <>
            <div className="seclabel" style={{ margin: "22px 2px 10px" }}>내 패스 · 눌러서 관리·해지</div>
            {wallet.passes.map((p) => {
              const canceled = p.status === "CANCELED", sub = p.kind === "구독";
              const ac = canceled ? C.yellow : C.go;
              return (
                <button key={p.id} onClick={() => setModal({ type: "manage", pass: p })} className="card tap" style={{ width: "100%", cursor: "pointer", fontFamily: "inherit", textAlign: "left", padding: 15, marginBottom: 10, display: "flex", alignItems: "center", gap: 13 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: canceled ? "#FFF3CE" : C.goDim, color: canceled ? "#9A7400" : C.goInk, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Gi e="🎫" size={20} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: "-.3px" }}>{p.title}</div>
                    <div className="tiny muted" style={{ marginTop: 3, fontWeight: 500 }}>{canceled ? `해지 예정 · ~${p.expiresAt}까지 이용` : sub ? `자동 갱신 · 다음 결제 ${p.expiresAt}` : `~${p.expiresAt}까지 이용`}</div>
                  </div>
                  <span className={canceled ? "tag point" : "tag good"}>{canceled ? "해지예정" : "이용중"}</span>
                </button>
              );
            })}
          </>
        )}

        <div className="seclabel" style={{ margin: "22px 2px 10px" }}>패스 스토어 · 자주 타면 더 저렴해유</div>
        {PASSES.map((p) => (
          <button key={p.id} onClick={() => setModal({ type: "pass", pass: p })} className="card" style={{ width: "100%", padding: 16, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", background: C.surface, fontFamily: "inherit", textAlign: "left", borderColor: owned(p.id) ? C.go : C.line }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}>{p.title}{owned(p.id) && <span className="tag" style={{ background: C.goDim, color: C.goInk }}>이용중</span>}</div>
              <div className="tiny muted" style={{ marginTop: 2 }}>{p.desc}</div>
            </div>
            <div style={{ textAlign: "right", marginLeft: 10 }}><span className="tag" style={{ background: C.goDim, color: C.goInk }}>{p.save}↓</span><div className="mono" style={{ fontWeight: 900, marginTop: 4 }}>{won(p.price)}</div></div>
          </button>
        ))}

        <div style={{ fontSize: 15, fontWeight: 900, margin: "20px 0 10px" }}>쿠폰함</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="쿠폰 코드 입력"
            style={{ flex: 1, height: 46, borderRadius: 12, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 14, fontWeight: 700, padding: "0 14px", outline: "none", fontFamily: "inherit" }} />
          <button className="btn go" disabled={!code.trim()} onClick={() => { addCoupon({ id: "cp" + Date.now(), title: "등록 쿠폰", off: "₩1,000", code: code.trim(), exp: "2026.09.30" }); setCode(""); toast("쿠폰이 등록됐슈"); }} style={{ width: 80, height: 46, fontSize: 14 }}>등록</button>
        </div>
        {wallet.coupons.length === 0 && <div className="tiny muted" style={{ padding: "8px 2px" }}>보유한 쿠폰이 없어유.</div>}
        {wallet.coupons.map((c) => {
          const st = COUPON_STATUS[c.status];
          return (
            <button key={c.id} onClick={() => c.status === "AVAILABLE" && setModal({ type: "coupon", coupon: c })} className="card" style={{ width: "100%", padding: 14, marginBottom: 10, display: "flex", gap: 12, alignItems: "center", cursor: c.status === "AVAILABLE" ? "pointer" : "default", opacity: c.status === "AVAILABLE" ? 1 : .55, background: C.surface, fontFamily: "inherit", textAlign: "left" }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}><Gi e="🎟️" size={20} /></div>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 14, color: C.text }}>{c.title} <span style={{ color: C.goInk }}>{c.off}</span></div><div className="tiny muted">~{c.exp}</div></div>
              <span className="tag" style={{ background: st.bg, color: st.fg }}>{st.t}</span>
            </button>
          );
        })}
        <div className="tiny muted" style={{ textAlign: "center", marginTop: 8, lineHeight: 1.6 }}>제휴 쿠폰은 마일리지 → 제휴 혜택에서도 받을 수 있어유.</div>
      </div>

      {modal && ["charge", "pass", "coupon"].includes(modal.type) && (
        <div className="modalbg" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {modal.type === "charge" && (
              <div style={{ padding: 22 }}>
                <div style={{ fontSize: 18, fontWeight: 900 }}>크레딧 충전</div>
                <div className="tiny muted" style={{ marginBottom: 16 }}>현재 잔액 {won(user.credit)}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[5000, 10000, 30000, 50000].map((amt) => (
                    <button key={amt} onClick={() => { chargeCredit(amt); setModal(null); toast(won(amt) + " 충전됐슈"); }} className="card" style={{ padding: "16px 0", fontWeight: 900, fontSize: 16, cursor: "pointer", background: C.surface2, color: C.text, fontFamily: "inherit" }}>+{won(amt)}</button>
                  ))}
                </div>
                <div className="tiny muted" style={{ textAlign: "center", marginTop: 12 }}>기본 결제수단으로 결제돼유 (데모)</div>
                <button className="btn ghost" onClick={() => setModal(null)} style={{ width: "100%", height: 46, marginTop: 12 }}>닫기</button>
              </div>
            )}
            {modal.type === "pass" && (
              <div style={{ padding: 24 }}>
                <span className="tag" style={{ background: C.goDim, color: C.goInk }}>{modal.pass.kind} · {modal.pass.save} 절약</span>
                <div style={{ fontSize: 20, fontWeight: 900, margin: "10px 0 4px" }}>{modal.pass.title}</div>
                <div className="tiny muted">{modal.pass.desc}</div>
                <div style={{ margin: "16px 0" }}>
                  {modal.pass.perks.map((pk) => (
                    <div key={pk} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0" }}><span style={{ color: C.goInk }}>✓</span><span style={{ fontSize: 14, fontWeight: 600 }}>{pk}</span></div>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "12px 0", borderTop: `1px solid ${C.line}` }}>
                  <span className="muted" style={{ fontSize: 13 }}>{modal.pass.per} 이용료</span><span className="mono" style={{ fontWeight: 900, fontSize: 22 }}>{won(modal.pass.price)}</span>
                </div>
                {owned(modal.pass.id)
                  ? <button className="btn ghost" disabled style={{ width: "100%", height: 50 }}>이미 이용 중이에유</button>
                  : <button className="btn go" onClick={() => setModal({ type: "buy", pass: modal.pass })} style={{ width: "100%", height: 50 }}>구매하기</button>}
              </div>
            )}
            {modal.type === "coupon" && (
              <div style={{ padding: 24, textAlign: "center" }}>
                <div style={{ fontSize: 46 }}><Gi e="🎟️" size={46} /></div>
                <div style={{ fontSize: 30, fontWeight: 900, color: C.goInk, margin: "8px 0 2px" }}>{modal.coupon.off}</div>
                <div style={{ fontWeight: 800 }}>{modal.coupon.title}</div>
                <CodeBox code={modal.coupon.code} toast={toast} />
                <div className="tiny muted">유효기간 ~{modal.coupon.exp}</div>
                <button className="btn go" onClick={() => { useCoupon(modal.coupon.id); setModal(null); toast("쿠폰을 사용했슈. 다음 주행에 적용돼유"); }} style={{ width: "100%", height: 50, marginTop: 16 }}>쿠폰 사용하기</button>
              </div>
            )}
          </div>
        </div>
      )}

      {modal && modal.type === "buy" && (
        <PurchaseFlow pass={modal.pass} user={user} onClose={() => setModal(null)}
          onDone={(meta) => { buyPass(modal.pass, meta); setModal(null); toast(modal.pass.kind === "구독" ? "구독이 시작됐슈! 🎫" : "패스가 적용됐슈! 🎫"); }} />
      )}
      {modal && modal.type === "manage" && (
        <ManagePassModal pass={modal.pass} onClose={() => setModal(null)}
          onCancel={() => { cancelPass(modal.pass.id); setModal(null); toast("구독이 해지 예약됐슈. 만료일까지 이용돼유."); }}
          onResume={() => { resumePass(modal.pass.id); setModal(null); toast("구독을 다시 시작했슈~"); }} />
      )}
    </>
  );
}
function MyScreen({ user, openProfile, openSupport }) {
  const defaultPay = (user.payments || []).find((p) => p.default);
  const rows = [
    ["💳", "결제수단", defaultPay ? defaultPay.brand : "미등록", () => openProfile("payment")],
    ["👥", "안심 귀가 연락처", (user.guardians || []).length + "명", () => openProfile("guardians")],
    ["🪪", "운전면허 등록", user.license && user.license.registered ? "완료" : "미등록", () => openProfile("license")],
    ["📄", "주행 기록", "", () => openProfile("rides")],
    ["⚙️", "설정", "", () => openProfile("settings")],
    ["🎧", "고객센터 · FAQ", "", openSupport]
  ];
  return (
    <div className="scroll pad" style={{ paddingBottom: 24 }}>
      <div className="h1" style={{ padding: "2px 0 14px" }}>내 정보</div>
      <div onClick={() => openProfile("edit")} className="card" style={{ padding: 20, display: "flex", gap: 14, alignItems: "center", cursor: "pointer" }}>
        <Avatar photo={user.photo} size={56} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 900, display: "flex", alignItems: "center", gap: 8 }}>{user.name}
            {user.mbti && <span className="tag" style={{ background: C.surface2, color: C.goInk }}>{user.mbti}</span>}</div>
          <div className="tiny muted">{user.age ? "만 " + user.age + "세 · " : ""}010-****-8760 · <Gi e="🥇" size={12} /> 골드</div>
        </div>
        <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>편집 ›</span>
      </div>
      <div className="card" style={{ marginTop: 14, overflow: "hidden" }}>
        {rows.map(([e, t, v, fn], i) => (
          <div key={t} onClick={fn} style={{ display: "flex", gap: 12, alignItems: "center", padding: 16, borderTop: i ? `1px solid ${C.line}` : "none", cursor: "pointer" }}>
            <Gi e={e} size={20} /><span style={{ flex: 1, fontWeight: 700 }}>{t}</span>
            <span className="tiny" style={{ color: v === "미등록" ? C.amber : C.muted, fontWeight: 600 }}>{v}</span><span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span></div>
        ))}
      </div>
    </div>
  );
}

/* ── SAFETY FLOW ── */
function SafetyFlow({ scooter, onUnlock, onCancel, onSafeReturn }) {
  const [step, setStep] = useState("qr");
  const [drunk, setDrunk] = useState(false);
  const [ring, setRing] = useState(0);
  const timer = useRef(null);

  useEffect(() => {
    if (step === "helmet") { const t = setTimeout(() => setStep("breath"), 1900); return () => clearTimeout(t); }
  }, [step]);
  useEffect(() => () => clearInterval(timer.current), []);

  const startBreath = () => {
    setRing(0); const start = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start) / 3000) * 100);
      setRing(p);
      if (p >= 100) { clearInterval(timer.current); setStep("result"); }
    }, 30);
  };
  const order = ["qr", "helmet", "breath", "result"], idx = order.indexOf(step);
  const R = 78, CIRC = 2 * Math.PI * R;
  const cells = [0, 1, 2, 5, 6, 7, 12, 13, 14, 21, 24, 28, 34, 35, 41, 42, 43, 46, 47, 48];

  return (
    <div className="ov" style={{ background: "#F2F4EF", display: "flex", flexDirection: "column" }}>
      <div className="pad" style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8 }}>
        <button className="btn ghost" onClick={onCancel} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
        <div className="mono" style={{ fontWeight: 800 }}>{scooter.id}</div>
      </div>
      <div className="dots">{order.map((s, i) => <i key={s} className={i <= idx ? "on" : ""} />)}</div>
      <div className="scroll" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "0 26px", textAlign: "center" }}>
        {step === "qr" && (
          <div className="rise" style={{ width: "100%" }}>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>QR 코드를 스캔하슈</div>
            <div className="muted" style={{ fontSize: 13, marginBottom: 24 }}>킥보드 핸들의 QR을 비추면 3초 컷으로 인증돼유</div>
            <div style={{ position: "relative", width: 200, height: 200, margin: "0 auto", borderRadius: 22, background: C.surface, overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 20, borderRadius: 12, background: "#fff", display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3, padding: 10 }}>
                {Array.from({ length: 49 }).map((_, i) => <div key={i} style={{ background: cells.includes(i) ? "#111" : "transparent", borderRadius: 2 }} />)}
              </div>
            </div>
            <button className="btn go" onClick={() => setStep("helmet")} style={{ width: "100%", height: 52, marginTop: 28 }}>스캔 완료 (데모)</button>
          </div>
        )}
        {step === "helmet" && (
          <div style={{ width: "100%" }}>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>헬멧 감지 중…</div>
            <div className="muted" style={{ fontSize: 13, marginBottom: 34 }}>스마트 헬멧과 연결하고 바이저를 세팅해유</div>
            <div style={{ position: "relative", width: 150, height: 150, margin: "0 auto" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 99, border: `3px solid ${C.surface2}`, borderTopColor: C.go, animation: "gxspin .9s linear infinite" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 58 }}><Gi e="⛑️" size={58} /></div>
              <div style={{ position: "absolute", left: "50%", top: 30, width: 90, height: 12, background: C.go, borderRadius: 99, animation: "gxsnap .6s ease both", opacity: .85 }} />
            </div>
            <div className="tag" style={{ background: C.goDim, color: C.goInk, marginTop: 26 }}>✓ 바이저 스냅-인 완료</div>
          </div>
        )}
        {step === "breath" && (
          <div className="rise" style={{ width: "100%" }}>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>3초 호흡 측정</div>
            <div className="muted" style={{ fontSize: 13, marginBottom: 24 }}>바이저 안쪽 센서에 3초간 후~ 불어주슈</div>
            <div style={{ position: "relative", width: 200, height: 200, margin: "0 auto" }}>
              <svg width="200" height="200" style={{ transform: "rotate(-90deg)" }}>
                <circle cx="100" cy="100" r={R} fill="none" stroke={C.surface2} strokeWidth="14" />
                <circle cx="100" cy="100" r={R} fill="none" stroke={drunk ? C.amber : C.go} strokeWidth="14" strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={CIRC - (ring / 100) * CIRC} style={{ transition: "stroke-dashoffset .05s linear" }} />
              </svg>
              <div style={{ position: "absolute", inset: 26, borderRadius: 99, background: `conic-gradient(${drunk ? C.amber : C.go}22,transparent,${drunk ? C.amber : C.go}22)`, animation: ring > 0 ? "gxswirl 1.4s linear infinite" : "none" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div className="mono" style={{ fontSize: 40, fontWeight: 800 }}>{Math.ceil((100 - ring) / 33.4) || 0}</div>
                <div className="tiny muted">{ring > 0 ? "측정 중…" : "대기"}</div>
              </div>
            </div>
            <div className="card" style={{ padding: 12, marginTop: 22, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="tiny muted" style={{ fontWeight: 700 }}>데모: 음주 상태 시뮬레이션</span>
              <button className={"toggle" + (drunk ? " on" : "")} onClick={() => ring === 0 && setDrunk(!drunk)}><span className="k" /></button>
            </div>
            {ring === 0 && <button className="btn go" onClick={startBreath} style={{ width: "100%", height: 52, marginTop: 14, animation: "gxpulse 2s infinite" }}>호흡 측정 시작</button>}
          </div>
        )}
        {step === "result" && !drunk && (
          <div className="rise" style={{ width: "100%" }}>
            <div style={{ width: 110, height: 110, margin: "0 auto 20px", borderRadius: 99, background: C.goDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 54, border: `3px solid ${C.go}`, animation: "gxpulse 2s infinite" }}>✓</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: C.goInk }}>Engine Unlocked</div>
            <div className="muted" style={{ fontSize: 13, margin: "8px 0 6px" }}>클린 검증 통과 · 하드웨어로 잠금해제 신호 송신</div>
            <div className="tag" style={{ background: C.goDim, color: C.goInk }}>+50 클린 포인트 적립</div>
            <button className="btn go" onClick={onUnlock} style={{ width: "100%", height: 52, marginTop: 28 }}>안전하게 출발하슈 🛴</button>
          </div>
        )}
        {step === "result" && drunk && (
          <div className="rise" style={{ width: "100%" }}>
            <div style={{ width: 110, height: 110, margin: "0 auto 20px", borderRadius: 99, background: "#FBE7E5", display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${C.red}`, color: C.red }}><Icon name="no" size={50} stroke={2} /></div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.red }}>오늘 주행은 불가유</div>
            <div className="muted" style={{ fontSize: 13, margin: "8px 0 20px", lineHeight: 1.5 }}>음주 수치가 기준을 초과했어유.<br />안전하게 집까지 모셔다 드릴게유 🙏</div>
            <div className="card" style={{ padding: 6, textAlign: "left" }}>
              {[["🚗", "대리운전 호출", "카카오T 연동"], ["🚕", "택시 호출", "TMAP 연동"], ["💬", "가족에게 안심 메시지", "\"안전하게 가슈~\" 전송"]].map(([e, t, s], i) => (
                <button key={t} onClick={onSafeReturn} style={{ width: "100%", background: "none", border: "none", display: "flex", alignItems: "center", gap: 12, padding: "13px 12px", cursor: "pointer", textAlign: "left", color: C.text, fontFamily: "inherit", borderTop: i ? `1px solid ${C.line}` : "none" }}>
                  <Gi e={e} size={24} /><div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 15 }}>{t}</div><div className="tiny muted">{s}</div></div><span className="muted" style={{ fontSize: 18 }}>›</span>
                </button>
              ))}
            </div>
            <button className="btn ghost" onClick={onCancel} style={{ width: "100%", height: 48, marginTop: 14, color: C.muted }}>대여 취소</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── RIDING ── */
function RidingScreen({ onReturn }) {
  const [sec, setSec] = useState(0), [km, setKm] = useState(0), [rssi, setRssi] = useState(-52), [alert, setAlert] = useState(false);
  useEffect(() => {
    const t = setInterval(() => { setSec((s) => s + 1); setKm((k) => +(k + 0.006).toFixed(2)); setRssi(-48 - Math.floor(Math.random() * 8)); }, 1000);
    return () => clearInterval(t);
  }, []);
  const won2 = 500 + Math.ceil(sec / 60) * 180;
  const mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(sec % 60).padStart(2, "0");
  return (
    <div className="ov" style={{ background: alert ? "#FBE7E5" : C.ink, transition: "background .3s", animation: alert ? "gxshake .5s" : "none", display: "flex", flexDirection: "column" }}>
      {alert && (
        <div style={{ position: "absolute", inset: 0, zIndex: 70, background: "rgba(20,6,6,.94)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 30, textAlign: "center" }}>
          <div style={{ fontSize: 66, animation: "gxdrift .5s infinite alternate" }}><Gi e="⚠️" size={66} /></div>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.red, margin: "16px 0 6px" }}>연결 반경 이탈</div>
          <div style={{ color: "#B42318", fontSize: 15, lineHeight: 1.5 }}>안전 장비를 착용하고<br />킥보드 곁으로 돌아오슈!</div>
          <div className="tag" style={{ background: "#FBE7E5", color: C.red, marginTop: 20 }}><Gi e="🔊" size={13} /> 음성 경고 재생 중 · 강제 진동</div>
        </div>
      )}
      <div style={{ textAlign: "center", padding: "8px 0" }}>
        <span className="tag" style={{ background: C.goDim, color: C.goInk }}><span className="dot" style={{ background: C.go, animation: "gxpulse 1.6s infinite" }} />주행 중 · 백그라운드 리스너 ON</span>
      </div>
      <div className="scroll pad">
        <div style={{ textAlign: "center", padding: "18px 0" }}>
          <div className="tiny muted" style={{ fontWeight: 700 }}>현재 속도</div>
          <div className="mono" style={{ fontSize: 74, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>18<span style={{ fontSize: 22, color: C.muted, marginLeft: 4 }}>km/h</span></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          {[["주행 시간", `${mm}:${ss}`], ["이동 거리", `${km}km`], ["예상 요금", won(won2)]].map(([k, v]) => (
            <div key={k} className="card" style={{ flex: 1, padding: "12px 4px", textAlign: "center" }}><div className="tiny muted" style={{ fontWeight: 700 }}>{k}</div><div className="mono" style={{ fontSize: 17, fontWeight: 800, marginTop: 3 }}>{v}</div></div>
          ))}
        </div>
        <div className="card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}><span style={{ fontWeight: 800, fontSize: 14 }}>이탈 방지 리스너</span><span className="tag" style={{ background: C.goDim, color: C.goInk }}>정상</span></div>
          <div style={{ display: "flex", gap: 18 }}>
            {[["헬멧 BLE", "연결됨"], ["RSSI", `${rssi} dBm`], ["LiDAR 거리", "0.4 m"]].map(([k, v]) => (
              <div key={k} style={{ flex: 1 }}><div className="tiny muted" style={{ fontWeight: 700, marginBottom: 3 }}>{k}</div><div className="mono" style={{ fontSize: 12.5, fontWeight: 800, color: C.goInk }}>{v}</div></div>
            ))}
          </div>
        </div>
        <button className="btn ghost" onClick={() => { setAlert(true); setTimeout(() => setAlert(false), 3200); }} style={{ width: "100%", height: 46, fontSize: 13, color: C.amber, marginBottom: 12 }}>⚡ 이탈 상황 시뮬레이션 (데모)</button>
        <button className="btn" onClick={onReturn} style={{ width: "100%", height: 56, background: C.red, color: "#fff" }}>주행 종료 · 반납하기</button>
      </div>
    </div>
  );
}

/* ── RETURN ── */
function ReturnScreen({ ride, onDone, onCancel }) {
  const [phase, setPhase] = useState("cam");
  const shoot = () => { setPhase("judging"); setTimeout(() => setPhase("pass"), 2000); };
  const fare = 500 + Math.ceil(ride.sec / 60) * 180;
  return (
    <div className="ov" style={{ background: "#F2F4EF", display: "flex", flexDirection: "column" }}>
      <div className="pad" style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8 }}>
        <button className="btn ghost" onClick={onCancel} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button><div style={{ fontWeight: 800 }}>주차 인증</div>
      </div>
      <div className="scroll" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center" }}>
        {phase !== "pass" ? (
          <>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>주차 사진을 찍어주슈</div>
            <div className="muted" style={{ fontSize: 13, marginBottom: 20 }}>AI가 올바른 주차인지 자동으로 판정해유</div>
            <div style={{ position: "relative", width: 230, height: 290, borderRadius: 20, background: "#1c2530", overflow: "hidden", border: `1px solid ${C.line}` }}>
              <div style={{ position: "absolute", bottom: 0, width: "100%", height: 88, background: "#2b3a44" }} />
              <div style={{ position: "absolute", bottom: 56, left: "50%", transform: "translateX(-50%)", fontSize: 54 }}><Gi e="🛴" size={54} /></div>
              {phase === "judging" && <div style={{ position: "absolute", inset: 0, background: "rgba(10,12,16,.78)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 99, border: `3px solid ${C.surface2}`, borderTopColor: C.go, animation: "gxspin .8s linear infinite" }} />
                <div style={{ fontSize: 13, color: C.goInk, fontWeight: 800 }}>AI 주차 판정 중…</div></div>}
            </div>
            <div className="muted tiny" style={{ marginTop: 16, lineHeight: 1.5 }}>✓ 점자블록·횡단보도 위 주차 금지<br />✓ 인도 통행 방해 시 재촬영 요청</div>
            {phase === "cam" && <button className="btn go" onClick={shoot} style={{ width: "100%", height: 54, marginTop: 20 }}>📷 촬영</button>}
          </>
        ) : (
          <div className="rise" style={{ width: "100%" }}>
            <div style={{ width: 110, height: 110, margin: "0 auto 18px", borderRadius: 99, background: C.goDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, border: `3px solid ${C.go}` }}>✓</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.goInk }}>반납 완료!</div>
            <div className="muted" style={{ fontSize: 13, margin: "8px 0 18px" }}>올바른 주차로 확인됐어유. 수고하셨슈~</div>
            <div className="card" style={{ padding: 16, textAlign: "left" }}>
              {[["주행 요금", won(fare), 0, 0], ["주차 인증", "✓ 정상", 1, 0], ["환승역 주차 보너스", "+₩300 크레딧", 1, 0]].map(([k, v, go]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                  <span className="muted" style={{ fontSize: 13 }}>{k}</span><span className="mono" style={{ fontWeight: 800, fontSize: 14, color: go ? C.go : C.text }}>{v}</span></div>
              ))}
              <div style={{ height: 1, background: C.line, margin: "10px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", alignItems: "center" }}>
                <span style={{ fontSize: 14, fontWeight: 800 }}>클린 포인트</span><span className="mono" style={{ fontWeight: 800, fontSize: 17, color: C.goInk }}>+50 P</span></div>
            </div>
            <button className="btn go" onClick={onDone} style={{ width: "100%", height: 54, marginTop: 20 }}>확인 · 조심히 가슈~</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── LOGIN (logged-out start) ── */
function LoginScreen({ onLogin }) {
  const [step, setStep] = useState("landing"); // landing → code
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const codeRef = useRef(null);

  const fmtPhone = (raw) => {
    const d = raw.replace(/\D/g, "").slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 8) return d.slice(0, 3) + "-" + d.slice(3);
    return d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7);
  };
  const phoneOk = phone.replace(/\D/g, "").length >= 10;

  useEffect(() => { if (step === "code" && codeRef.current) codeRef.current.focus(); }, [step]);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: C.ink, padding: "0 22px" }}>
      {step === "landing" && (
        <>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
            <GashuLogoFull width={248} />
            <div className="muted" style={{ fontSize: 13, marginTop: 20, lineHeight: 1.6, fontWeight: 500 }}>헬멧·음주 검증까지 챙기는<br />대전 시민공용 안심 모빌리티</div>
          </div>
          <div style={{ paddingBottom: 8 }}>
            <div className="stat-label" style={{ marginBottom: 8, marginLeft: 2 }}>휴대폰 번호</div>
            <input
              value={phone}
              onChange={(e) => setPhone(fmtPhone(e.target.value))}
              inputMode="numeric" placeholder="010-0000-0000"
              style={{ width: "100%", height: 54, borderRadius: 14, background: C.surface, border: `1.5px solid ${C.line2}`, color: C.text, fontSize: 18, fontWeight: 700, padding: "0 16px", outline: "none", fontFamily: "inherit", letterSpacing: ".5px" }}
            />
            <button className="btn go lg block" disabled={!phoneOk} onClick={() => { setCode(""); setStep("code"); }}
              style={{ marginTop: 12 }}>인증번호 받기</button>

            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
              <div style={{ flex: 1, height: 1, background: C.line }} /><span className="tiny muted">또는</span><div style={{ flex: 1, height: 1, background: C.line }} />
            </div>
            {[["카카오로 시작하기", "#FEE500", "#191600", "💬"], ["네이버로 시작하기", "#03C75A", "#fff", "N"], ["Apple로 시작하기", "#fff", "#000", ""]].map(([label, bg, fg, ic]) => (
              <button key={label} className="btn block" onClick={() => onLogin("소셜 로그인")}
                style={{ marginBottom: 10, height: 52, background: bg, color: fg, border: label.includes("Apple") ? `1.5px solid ${C.line2}` : "none", fontSize: 15 }}>
                <span style={{ fontWeight: 900 }}>{ic}</span>{label}</button>
            ))}
            <div className="tiny muted" style={{ textAlign: "center", marginTop: 6, lineHeight: 1.5, paddingBottom: 8 }}>
              가입 시 이용약관 및 개인정보 처리방침에<br />동의하는 것으로 간주해유</div>
          </div>
        </>
      )}

      {step === "code" && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 10 }}>
            <button className="btn ghost" onClick={() => setStep("landing")} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 900 }}>인증번호를 넣어주슈</div>
            <div className="muted" style={{ fontSize: 13.5, marginTop: 8 }}>{phone} 로 보낸 6자리 숫자를 입력해유</div>

            <div style={{ position: "relative", marginTop: 28 }}>
              <div style={{ display: "flex", gap: 8 }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ flex: 1, height: 58, borderRadius: 14, background: C.surface, border: `1px solid ${i === code.length ? C.go : C.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{code[i] || ""}</span>
                  </div>
                ))}
              </div>
              <input
                ref={codeRef} value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric" maxLength={6}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "text" }}
              />
            </div>

            <button className="btn ghost" onClick={() => setCode("482913")} style={{ width: "100%", height: 44, marginTop: 14, fontSize: 13, color: C.goInk }}>
              데모: 인증번호 자동입력</button>
          </div>
          <div style={{ paddingBottom: 12 }}>
            <button className="btn go" disabled={code.length < 6} onClick={() => onLogin("휴대폰 로그인")}
              style={{ width: "100%", height: 54 }}>로그인</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ── 기기 고장신고 (device fault report) ── */
const FAULT_PARTS = ["엑셀/스로틀", "브레이크", "손잡이/핸들", "QR코드 손실", "발판/데크", "벨/경적", "바퀴/타이어", "전조등/후미등", "헬멧/거치대", "바이저/음주센서"];
const FAULT_TIMING = ["탑승 전", "탑승 중", "탑승 종료 후"];

function FaultReportScreen({ onBack, onDone, toast }) {
  const [device, setDevice] = useState(null);
  const [timing, setTiming] = useState("탑승 전");
  const [parts, setParts] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [desc, setDesc] = useState("");
  const [sent, setSent] = useState(false);

  const togglePart = (p) => setParts((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p]));
  const onFiles = (e) => {
    const files = Array.from(e.target.files || []);
    const room = 4 - photos.length;
    const next = files.slice(0, room).map((f, i) => ({ id: Date.now() + i, url: URL.createObjectURL(f) }));
    setPhotos((p) => [...p, ...next]);
    e.target.value = "";
  };
  const addDemoPhoto = () => { if (photos.length < 4) setPhotos((p) => [...p, { id: Date.now(), demo: true }]); };
  const removePhoto = (id) => setPhotos((p) => p.filter((x) => { if (x.id === id && x.url) URL.revokeObjectURL(x.url); return x.id !== id; }));

  const valid = device && parts.length > 0 && photos.length > 0;

  if (sent) {
    return (
      <div className="ov" style={{ background: "#F2F4EF", display: "flex", flexDirection: "column" }}>
        <div className="scroll" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 26, textAlign: "center" }}>
          <div className="rise" style={{ width: "100%" }}>
            <div style={{ width: 110, height: 110, margin: "0 auto 18px", borderRadius: 99, background: C.goDim, display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${C.go}`, color: C.goInk }}><Gi e="🛠️" size={48} /></div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.goInk }}>신고가 접수됐슈!</div>
            <div className="muted" style={{ fontSize: 13, margin: "8px 0 18px", lineHeight: 1.5 }}>가슈팀이 확인하고 빠르게 조치할게유.<br />처리 상황은 '신고 내역보기'에서 볼 수 있어유.</div>
            <div className="card" style={{ padding: 16, textAlign: "left" }}>
              {[["접수번호", "R-" + String(Date.now()).slice(-6)], ["기기", device], ["발견 시점", timing], ["고장 부위", parts.join(", ")]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                  <span className="muted" style={{ fontSize: 13, flexShrink: 0 }}>{k}</span>
                  <span style={{ fontWeight: 700, fontSize: 13, textAlign: "right" }}>{v}</span></div>
              ))}
            </div>
            <button className="btn go" onClick={() => onDone({ category: "device", title: "기기 고장신고", device, detail: parts.join(", ") })} style={{ width: "100%", height: 54, marginTop: 20 }}>확인</button>
          </div>
        </div>
      </div>
    );
  }

  const Section = ({ title, hint, children }) => (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 16, fontWeight: 900 }}>{title}</span>
        {hint && <span className="tiny muted" style={{ fontWeight: 700 }}>{hint}</span>}
      </div>
      {children}
    </div>
  );

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <div className="pad" style={{ display: "flex", alignItems: "center", paddingTop: 8, position: "relative", height: 44 }}>
        <button className="btn ghost" onClick={onBack} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
        <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontWeight: 800, fontSize: 16, pointerEvents: "none" }}>기기 고장신고</div>
      </div>

      <div className="scroll pad" style={{ paddingBottom: 100 }}>
        <Section title="신고할 기기 선택하기">
          <div style={{ display: "flex", gap: 10 }}>
            {[["탑승내역에서 선택", "GS-4471"], ["QR코드 촬영", "GS-2093"]].map(([label, code]) => (
              <button key={label} onClick={() => setDevice(code)}
                style={{ flex: 1, height: 56, borderRadius: 14, border: `1px solid ${device === code ? C.go : C.line}`, background: device === code ? C.goDim : C.surface, color: device === code ? C.go : C.text, fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
                {label}</button>
            ))}
          </div>
          {device && (
            <div className="tag" style={{ background: C.goDim, color: C.goInk, marginTop: 10 }}>
              <span className="dot" style={{ background: C.go }} />선택된 기기 · <span className="mono">{device}</span></div>
          )}
        </Section>

        <Section title="고장 발견 시점">
          <div style={{ display: "flex", gap: 8 }}>
            {FAULT_TIMING.map((t) => (
              <button key={t} onClick={() => setTiming(t)}
                style={{ flex: 1, height: 48, borderRadius: 12, border: "none", background: timing === t ? C.go : C.surface, color: timing === t ? "#ffffff" : C.muted, fontWeight: 800, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit" }}>
                {t}</button>
            ))}
          </div>
        </Section>

        <Section title="고장난 부위를 골라주슈" hint="(복수선택 가능)">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {FAULT_PARTS.map((p) => {
              const on = parts.includes(p);
              return (
                <button key={p} onClick={() => togglePart(p)}
                  style={{ height: 50, borderRadius: 12, border: `1px solid ${on ? C.go : C.line}`, background: on ? C.goDim : C.surface, color: on ? C.go : C.text, fontWeight: 700, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  {on && <span style={{ fontSize: 12 }}>✓</span>}{p}</button>
              );
            })}
          </div>
        </Section>

        <Section title="고장난 부분 사진 등록" hint="(필수)">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {photos.map((ph) => (
              <div key={ph.id} style={{ position: "relative", width: 88, height: 88, borderRadius: 14, overflow: "hidden", border: `1px solid ${C.line}` }}>
                {ph.demo
                  ? <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#2b3a44,#1c2530)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}><Gi e="🛴" size={30} /></div>
                  : <img src={ph.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <button onClick={() => removePhoto(ph.id)} style={{ position: "absolute", top: 4, right: 4, width: 22, height: 22, borderRadius: 99, border: "none", background: "rgba(0,0,0,.6)", color: "#fff", fontSize: 12, cursor: "pointer", lineHeight: 1 }}>✕</button>
              </div>
            ))}
            {photos.length < 4 && (
              <label style={{ width: 88, height: 88, borderRadius: 14, border: `1.5px dashed ${C.line}`, background: C.surface, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, cursor: "pointer", color: C.muted }}>
                <span style={{ fontSize: 26 }}><Gi e="📷" size={26} /></span>
                <span className="tiny" style={{ fontWeight: 700 }}>{photos.length}/4</span>
                <input type="file" accept="image/*" multiple onChange={onFiles} style={{ display: "none" }} />
              </label>
            )}
          </div>
          <button onClick={addDemoPhoto} style={{ background: "none", border: "none", color: C.goInk, fontSize: 12.5, fontWeight: 700, marginTop: 10, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>
            데모: 예시 사진 추가</button>
        </Section>

        <Section title="상세 내용" hint="(선택)">
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3}
            placeholder="어떤 상황이었는지 적어주시면 더 빨리 도와드릴 수 있어유."
            style={{ width: "100%", borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 14, padding: 14, outline: "none", fontFamily: "inherit", resize: "none" }} />
        </Section>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 18px 16px", background: C.ink, borderTop: `1px solid ${C.line}` }}>
        {!valid && <div className="tiny muted" style={{ textAlign: "center", marginBottom: 8, fontWeight: 600 }}>
          {!device ? "기기를 선택해주슈" : parts.length === 0 ? "고장 부위를 1개 이상 골라주슈" : "사진을 1장 이상 등록해주슈 (필수)"}</div>}
        <button className="btn go" disabled={!valid} onClick={() => setSent(true)} style={{ width: "100%", height: 54 }}>신고 접수하기</button>
      </div>
    </div>
  );
}

/* ── shared report helpers ── */
function Sec({ title, hint, children }) {
  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 16, fontWeight: 900 }}>{title}</span>
        {hint && <span className="tiny muted" style={{ fontWeight: 700 }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}
function ReportDone({ icon, title, desc, rows, footer, onDone }) {
  return (
    <div className="ov" style={{ background: "#F2F4EF", display: "flex", flexDirection: "column" }}>
      <div className="scroll" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 26, textAlign: "center" }}>
        <div className="rise" style={{ width: "100%" }}>
          <div style={{ width: 110, height: 110, margin: "0 auto 18px", borderRadius: 99, background: C.goDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, border: `3px solid ${C.go}` }}><Gi e={icon} size={48} /></div>
          <div style={{ fontSize: 22, fontWeight: 800, color: C.goInk }}>{title}</div>
          <div className="muted" style={{ fontSize: 13, margin: "8px 0 18px", lineHeight: 1.5 }} dangerouslySetInnerHTML={{ __html: desc }} />
          <div className="card" style={{ padding: 16, textAlign: "left" }}>
            {rows.map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                <span className="muted" style={{ fontSize: 13, flexShrink: 0 }}>{k}</span>
                <span style={{ fontWeight: 700, fontSize: 13, textAlign: "right" }}>{v}</span></div>
            ))}
          </div>
          {footer}
          <button className="btn go" onClick={onDone} style={{ width: "100%", height: 54, marginTop: 20 }}>확인</button>
        </div>
      </div>
    </div>
  );
}
function ReportHeader({ title, onBack }) {
  return (
    <div className="pad" style={{ display: "flex", alignItems: "center", paddingTop: 8, position: "relative", height: 44 }}>
      <button className="btn ghost" onClick={onBack} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
      <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontWeight: 800, fontSize: 16, pointerEvents: "none" }}>{title}</div>
    </div>
  );
}
function PhotoRow({ photos, setPhotos, max = 4 }) {
  const onFiles = (e) => {
    const files = Array.from(e.target.files || []);
    const next = files.slice(0, max - photos.length).map((f, i) => ({ id: Date.now() + i, url: URL.createObjectURL(f) }));
    setPhotos((p) => [...p, ...next]); e.target.value = "";
  };
  const remove = (id) => setPhotos((p) => p.filter((x) => { if (x.id === id && x.url) URL.revokeObjectURL(x.url); return x.id !== id; }));
  return (
    <>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {photos.map((ph) => (
          <div key={ph.id} style={{ position: "relative", width: 88, height: 88, borderRadius: 14, overflow: "hidden", border: `1px solid ${C.line}` }}>
            {ph.demo
              ? <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#2b3a44,#1c2530)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}><Gi e="🛴" size={30} /></div>
              : <img src={ph.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
            <button onClick={() => remove(ph.id)} style={{ position: "absolute", top: 4, right: 4, width: 22, height: 22, borderRadius: 99, border: "none", background: "rgba(0,0,0,.6)", color: "#fff", fontSize: 12, cursor: "pointer", lineHeight: 1 }}>✕</button>
          </div>
        ))}
        {photos.length < max && (
          <label style={{ width: 88, height: 88, borderRadius: 14, border: `1.5px dashed ${C.line}`, background: C.surface, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, cursor: "pointer", color: C.muted }}>
            <span style={{ fontSize: 26 }}><Gi e="📷" size={26} /></span><span className="tiny" style={{ fontWeight: 700 }}>{photos.length}/{max}</span>
            <input type="file" accept="image/*" multiple onChange={onFiles} style={{ display: "none" }} />
          </label>
        )}
      </div>
      <button onClick={() => photos.length < max && setPhotos((p) => [...p, { id: Date.now(), demo: true }])}
        style={{ background: "none", border: "none", color: C.goInk, fontSize: 12.5, fontWeight: 700, marginTop: 10, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>데모: 예시 사진 추가</button>
    </>
  );
}
function SubmitBar({ valid, hint, label, onSubmit }) {
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 18px 16px", background: C.ink, borderTop: `1px solid ${C.line}` }}>
      {!valid && <div className="tiny muted" style={{ textAlign: "center", marginBottom: 8, fontWeight: 600 }}>{hint}</div>}
      <button className="btn go" disabled={!valid} onClick={onSubmit} style={{ width: "100%", height: 54 }}>{label}</button>
    </div>
  );
}

/* ── 대여/반납 신고 ── */
const RENTAL_ISSUES = ["잠금 해제가 안 돼유", "반납 처리가 안 됐어유", "요금이 이상하게 나왔어유", "QR 인식이 안 돼유", "결제 오류가 났어유", "기타"];
function RentalReportScreen({ onBack, onDone, toast }) {
  const [device, setDevice] = useState(null);
  const [issue, setIssue] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [desc, setDesc] = useState("");
  const [sent, setSent] = useState(false);
  const valid = device && issue;

  if (sent) return (
    <ReportDone icon="🔓" title="신고가 접수됐슈!"
      desc="가슈팀이 확인하고 처리해드릴게유.<br />처리 상황은 '신고 내역보기'에서 볼 수 있어유."
      rows={[["접수번호", "R-" + String(Date.now()).slice(-6)], ["기기", device], ["문제 유형", issue]]}
      onDone={() => onDone({ category: "rental", title: issue, device, detail: desc })} />
  );

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="대여/반납 신고" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 100 }}>
        <Sec title="신고할 기기 선택하기">
          <div style={{ display: "flex", gap: 10 }}>
            {[["탑승내역에서 선택", "GS-4471"], ["QR코드 촬영", "GS-2093"]].map(([label, code]) => (
              <button key={label} onClick={() => setDevice(code)}
                style={{ flex: 1, height: 56, borderRadius: 14, border: `1px solid ${device === code ? C.go : C.line}`, background: device === code ? C.goDim : C.surface, color: device === code ? C.go : C.text, fontWeight: 800, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>{label}</button>
            ))}
          </div>
          {device && <div className="tag" style={{ background: C.goDim, color: C.goInk, marginTop: 10 }}><span className="dot" style={{ background: C.go }} />선택된 기기 · <span className="mono">{device}</span></div>}
        </Sec>

        <Sec title="어떤 문제가 있었나유?">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {RENTAL_ISSUES.map((it) => {
              const on = issue === it;
              return (
                <button key={it} onClick={() => setIssue(it)}
                  style={{ height: 50, borderRadius: 12, border: `1px solid ${on ? C.go : C.line}`, background: on ? C.goDim : C.surface, color: on ? C.go : C.text, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 10, paddingLeft: 16 }}>
                  <span style={{ width: 18, height: 18, borderRadius: 99, border: `2px solid ${on ? C.go : C.muted}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{on && <span style={{ width: 8, height: 8, borderRadius: 99, background: C.go }} />}</span>{it}</button>
              );
            })}
          </div>
        </Sec>

        <Sec title="사진 첨부" hint="(선택)"><PhotoRow photos={photos} setPhotos={setPhotos} max={3} /></Sec>
        <Sec title="상세 내용" hint="(선택)">
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} placeholder="상황을 적어주시면 더 빨리 도와드릴 수 있어유."
            style={{ width: "100%", borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 14, padding: 14, outline: "none", fontFamily: "inherit", resize: "none" }} />
        </Sec>
      </div>
      <SubmitBar valid={valid} label="신고 접수하기" onSubmit={() => setSent(true)}
        hint={!device ? "기기를 선택해주슈" : "문제 유형을 골라주슈"} />
    </div>
  );
}

/* ── 부정주차 신고 ── */
const PARK_VIOLATIONS = ["보도 통행 방해", "점자블록 위", "횡단보도 앞", "차도/자전거도로", "지하철 출입구", "경사로/계단", "기타"];
function ParkingReportScreen({ onBack, onDone, toast }) {
  const [code, setCode] = useState("");
  const [violations, setViolations] = useState([]);
  const [loc, setLoc] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [desc, setDesc] = useState("");
  const [sent, setSent] = useState(false);
  const toggle = (v) => setViolations((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));
  const valid = code.trim() && violations.length > 0 && photos.length > 0;
  const REWARD = 300;

  if (sent) return (
    <ReportDone icon="🅿️" title="신고 고마워유!"
      desc={"확인 후 조치할게유. 깨끗한 거리를 만드는 데<br />큰 도움이 됐어유 🙏"}
      rows={[["접수번호", "P-" + String(Date.now()).slice(-6)], ["기기", code.toUpperCase()], ["위반 유형", violations.join(", ")]]}
      footer={<div className="tag" style={{ background: C.goDim, color: C.goInk, marginTop: 14 }}><Gi e="🎁" size={13} /> 신고 리워드 +{REWARD} 크레딧 지급</div>}
      onDone={() => onDone({ category: "parking", title: violations.join(", "), device: code.toUpperCase(), detail: desc, reward: REWARD })} />
  );

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="부정주차 신고" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 100 }}>
        <div className="card" style={{ padding: 14, marginTop: 16, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}><Gi e="💡" size={20} /></span>
          <span className="tiny muted" style={{ fontWeight: 600, lineHeight: 1.5 }}>내가 타지 않은 기기라도 신고할 수 있어유. 정상 신고 시 크레딧을 드려유.</span>
        </div>

        <Sec title="기기 번호">
          <div style={{ display: "flex", gap: 10 }}>
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 10))} placeholder="예: GS-7788"
              style={{ flex: 1, height: 52, borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 16, fontWeight: 700, padding: "0 16px", outline: "none", fontFamily: "inherit" }} />
            <button onClick={() => setCode("GS-7788")} style={{ width: 120, borderRadius: 14, border: `1px solid ${C.line}`, background: C.surface2, color: C.text, fontWeight: 800, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>QR로 불러오기</button>
          </div>
        </Sec>

        <Sec title="위반 유형을 골라주슈" hint="(복수선택 가능)">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {PARK_VIOLATIONS.map((v) => {
              const on = violations.includes(v);
              return (
                <button key={v} onClick={() => toggle(v)}
                  style={{ height: 50, borderRadius: 12, border: `1px solid ${on ? C.go : C.line}`, background: on ? C.goDim : C.surface, color: on ? C.go : C.text, fontWeight: 700, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  {on && <span style={{ fontSize: 12 }}>✓</span>}{v}</button>
              );
            })}
          </div>
        </Sec>

        <Sec title="위치">
          <button onClick={() => setLoc("대전 유성구 궁동 439-7 앞 보도")}
            style={{ width: "100%", height: 52, borderRadius: 14, border: `1px solid ${loc ? C.go : C.line}`, background: loc ? C.goDim : C.surface, color: loc ? C.go : C.text, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 8, paddingLeft: 16 }}>
            <Gi e="📍" size={16} /> {loc || "현재 위치로 설정하기"}</button>
        </Sec>

        <Sec title="현장 사진" hint="(필수)"><PhotoRow photos={photos} setPhotos={setPhotos} max={3} /></Sec>
        <Sec title="상세 내용" hint="(선택)">
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} placeholder="어떻게 주차돼 있었는지 적어주슈."
            style={{ width: "100%", borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 14, padding: 14, outline: "none", fontFamily: "inherit", resize: "none" }} />
        </Sec>
      </div>
      <SubmitBar valid={valid} label="신고 접수하기" onSubmit={() => setSent(true)}
        hint={!code.trim() ? "기기 번호를 넣어주슈" : violations.length === 0 ? "위반 유형을 1개 이상 골라주슈" : "현장 사진을 1장 이상 등록해주슈 (필수)"} />
    </div>
  );
}

/* ── 신고 내역보기 ── */
const STATUS_STYLE = {
  "접수됨": { bg: C.surface2, fg: C.muted },
  "처리중": { bg: "#FBF0CE", fg: C.amber },
  "처리완료": { bg: C.goDim, fg: C.go }
};
const CAT_META = {
  device: { icon: "⚙️", label: "기기 고장신고" },
  rental: { icon: "🔓", label: "대여/반납 신고" },
  parking: { icon: "🅿️", label: "부정주차 신고" }
};
function ReportHistoryScreen({ title, onBack, reports }) {
  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title={title} onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        {reports.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: C.muted }}>
            <div style={{ fontSize: 46, marginBottom: 12 }}><Gi e="🗂️" size={46} /></div>
            <div style={{ fontWeight: 700 }}>아직 접수한 신고가 없어유</div>
          </div>
        ) : reports.map((r) => {
          const meta = CAT_META[r.category]; const st = STATUS_STYLE[r.status] || STATUS_STYLE["접수됨"];
          return (
            <div key={r.id} className="card" style={{ padding: 16, marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <Gi e={meta.icon} size={20} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{meta.label}</div>
                  <div className="tiny muted mono">{r.id} · {r.date}</div>
                </div>
                <span className="tag" style={{ background: st.bg, color: st.fg }}>{r.status}</span>
              </div>
              <div className="tiny" style={{ color: C.muted }}>
                {r.device ? <span className="mono">{r.device}</span> : null}{r.device && r.title ? " · " : ""}{r.title}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── 자주 묻는 질문 (FAQ · 킥보드·헬멧 중심) ── */
const FAQ_CATS = [["all", "전체"], ["safety", "헬멧·안전"], ["ride", "킥보드 이용"], ["fee", "대여·요금·반납"]];
const FAQ_DATA = [
  // 헬멧·안전 (가슈 핵심)
  { id: "f1", cat: "safety", q: "헬멧은 어디에 있나유?", a: "모든 가슈 킥보드에는 스마트 헬멧이 핸들 앞 거치대에 잠겨 있어유. 대여를 시작하면 헬멧이 자동으로 앱과 연동되고, 반납할 때 다시 거치대에 걸어 잠그면 돼유." },
  { id: "f2", cat: "safety", q: "헬멧을 꼭 써야 하나유?", a: "네, 전동킥보드는 도로교통법상 인명보호 장구(헬멧) 착용이 의무예유. 가슈는 헬멧이 정상 연동된 걸 확인해야만 시동(Engine Unlock)이 걸려유. 안 쓰면 아예 출발이 안 돼유." },
  { id: "f3", cat: "safety", q: "출발 전 3초 호흡 측정은 뭐예유?", a: "헬멧 바이저 안쪽 음주 센서에 3초간 숨을 불어넣으면 음주 여부를 확인하는 절차예유. 기준치 미만이어야 'Engine Unlocked' 신호가 하드웨어로 전달돼 주행이 시작돼유." },
  { id: "f4", cat: "safety", q: "음주 측정에서 초과가 뜨면 어떻게 되나유?", a: "그날 주행은 불가유. 대신 화면에서 바로 안심 귀가 패스(대리운전·택시 호출, 가족에게 안심 메시지)를 안내해드려유. 안전하게 귀가하는 것까지 도와드리는 게 가슈예유." },
  { id: "f5", cat: "safety", q: "주행 중에 헬멧을 벗으면 어떻게 되나유?", a: "이탈 방지 리스너(블루투스 신호·라이다)가 헬멧이 벗겨지거나 멀어지는 걸 감지해유. 이탈이 확인되면 앱이 꺼져 있어도 강제 진동과 음성 경고로 착용을 안내해유." },
  { id: "f6", cat: "safety", q: "헬멧 위생은 괜찮나유?", a: "이너 라이너는 항균 소재이고 정기적으로 소독해유. 더 신경 쓰이는 분들을 위해 일회용 위생 캡도 거치대에서 뽑아 쓸 수 있어유." },
  { id: "f7", cat: "safety", q: "헬멧이 '미연결'로 떠서 대여가 안 돼유.", a: "헬멧 배터리 방전이나 점검 중일 때 미연결로 표시돼유. 그 기기는 대여가 막히니 지도에서 헬멧 정상(⛑️) 기기를 골라주시고, 상태가 이상하면 고객센터 → 기기 고장신고로 알려주슈." },
  // 킥보드 이용
  { id: "f8", cat: "ride", q: "킥보드는 어떻게 대여하나유?", a: "지도에서 가까운 기기를 고르고 → QR 스캔 → 헬멧 감지·3초 호흡 측정을 통과하면 시동이 걸려유. 대여는 3초 컷이에유." },
  { id: "f9", cat: "ride", q: "최고 속도는 얼마인가유?", a: "법정 기준에 따라 최고 25km/h로 제한돼유. 어린이보호구역·인파 밀집 구역 같은 안전구역에서는 자동으로 감속돼유." },
  { id: "f10", cat: "ride", q: "몇 살부터 탈 수 있나유?", a: "만 16세 이상이면서 원동기장치자전거 면허(또는 그 이상)를 보유해야 이용할 수 있어유. 면허 등록은 MY → 운전면허 등록에서 해주슈." },
  { id: "f11", cat: "ride", q: "둘이 같이 타도 되나유?", a: "안 돼유. 전동킥보드는 1인 전용이에유. 2인 이상 탑승은 법상 금지이고 범칙금 대상이라, 안전을 위해 꼭 혼자 타주슈." },
  { id: "f12", cat: "ride", q: "어디로 다녀야 하나유?", a: "자전거도로가 있으면 자전거도로로, 없으면 차도 우측 가장자리로 다녀유. 인도 주행은 금지예유. 횡단보도를 건널 땐 내려서 끌고 건너주슈." },
  { id: "f13", cat: "ride", q: "비 오는 날 타도 되나유?", a: "노면이 미끄러워 제동거리가 길어지니 우천·강풍 시에는 이용을 자제하는 걸 권장해유. 꼭 타야 한다면 속도를 낮추고 급제동을 피해주슈." },
  { id: "f14", cat: "ride", q: "배터리가 부족하면 어떻게 되나유?", a: "화면에 남은 주행 가능 거리가 km로 표시돼유. 방전되면 갑자기 멈출 수 있으니 여유 있게 반납하거나 배터리가 넉넉한 기기를 골라주슈." },
  // 대여·요금·반납
  { id: "f15", cat: "fee", q: "요금은 어떻게 계산되나유?", a: "기본 잠금해제 요금 + 분당 요금으로 계산돼유. 주행 화면에서 실시간 예상 요금을 확인할 수 있고, 자주 타면 구독패스가 더 저렴해유." },
  { id: "f16", cat: "fee", q: "반납은 아무 데나 해도 되나유?", a: "반납 금지구역 밖, 통행에 방해되지 않는 곳에 세우고 주차 인증 사진을 찍어야 반납이 완료돼유. AI가 올바른 주차인지 자동으로 판정해유." },
  { id: "f17", cat: "fee", q: "주차를 잘하면 혜택이 있나유?", a: "환승역 같은 반납 권장 구역에 주차하면 크레딧을 드려유. 부정주차를 신고해도 리워드가 쌓여유. 다 같이 거리를 깨끗하게 만드는 거쥬." },
  { id: "f18", cat: "fee", q: "클린 라이더 등급이 뭐예유?", a: "헬멧 착용·음주 미적발 같은 안전 주행이 쌓이면 클린 포인트가 올라가고 등급이 높아져유. 등급이 오르면 분당 요금과 PM 보험료를 할인받아유." }
];

function FAQScreen({ onBack }) {
  const [cat, setCat] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const list = FAQ_DATA.filter((f) => (cat === "all" || f.cat === cat) && (query.trim() === "" || f.q.includes(query) || f.a.includes(query)));

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="자주 묻는 질문" onBack={onBack} />
      <div className="pad" style={{ paddingTop: 4 }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 15 }}><Gi e="🔍" size={15} /></span>
          <input value={query} onChange={(e) => { setQuery(e.target.value); setOpenId(null); }} placeholder="킥보드, 헬멧, 음주 측정…"
            style={{ width: "100%", height: 46, borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 14, fontWeight: 600, padding: "0 14px 0 38px", outline: "none", fontFamily: "inherit" }} />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, overflowX: "auto", paddingBottom: 2 }}>
          {FAQ_CATS.map(([k, l]) => (
            <button key={k} onClick={() => { setCat(k); setOpenId(null); }}
              style={{ flexShrink: 0, height: 34, padding: "0 14px", borderRadius: 99, border: `1px solid ${cat === k ? C.go : C.line}`, background: cat === k ? C.goDim : C.surface, color: cat === k ? C.go : C.muted, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>{l}</button>
          ))}
        </div>
      </div>

      <div className="scroll pad" style={{ paddingTop: 12, paddingBottom: 24 }}>
        {list.length === 0 ? (
          <div style={{ textAlign: "center", padding: "70px 0", color: C.muted }}>
            <div style={{ marginBottom: 12, display: "flex", justifyContent: "center" }}><Icon name="search" size={40} /></div>
            <div style={{ fontWeight: 700 }}>검색 결과가 없어유</div>
            <div className="tiny muted" style={{ marginTop: 6 }}>다른 검색어로 찾아보슈</div>
          </div>
        ) : list.map((f) => {
          const open = openId === f.id;
          return (
            <div key={f.id} className="card" style={{ marginBottom: 10, overflow: "hidden" }}>
              <button onClick={() => setOpenId(open ? null : f.id)}
                style={{ width: "100%", background: "none", border: "none", display: "flex", alignItems: "center", gap: 10, padding: 16, cursor: "pointer", textAlign: "left", fontFamily: "inherit", color: C.text }}>
                <span style={{ color: C.goInk, fontWeight: 900, fontSize: 16, flexShrink: 0 }}>Q</span>
                <span style={{ flex: 1, fontWeight: 700, fontSize: 14.5, lineHeight: 1.4 }}>{f.q}</span>
                <span className="muted" style={{ fontSize: 14, transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
              </button>
              {open && (
                <div className="rise" style={{ display: "flex", gap: 10, padding: "0 16px 16px", borderTop: `1px solid ${C.line}`, paddingTop: 14 }}>
                  <span style={{ color: C.muted, fontWeight: 900, fontSize: 16, flexShrink: 0 }}>A</span>
                  <span style={{ flex: 1, color: C.muted, fontSize: 13.5, lineHeight: 1.7 }}>{f.a}</span>
                </div>
              )}
            </div>
          );
        })}

        <div className="card" style={{ marginTop: 8, padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22 }}><Gi e="💬" size={22} /></span>
          <span className="tiny muted" style={{ flex: 1, fontWeight: 600, lineHeight: 1.5 }}>찾는 답이 없나유? 채팅 상담으로 물어보슈.</span>
        </div>
      </div>
    </div>
  );
}

/* ── 고객센터 (support hub) ── */
function SupportScreen({ onBack, toast, reports, addReport }) {
  const [sub, setSub] = useState(null);
  if (sub === "fault") return <FaultReportScreen onBack={() => setSub(null)} onDone={(s) => { addReport(s); setSub("history-report"); }} toast={toast} />;
  if (sub === "rental") return <RentalReportScreen onBack={() => setSub(null)} onDone={(s) => { addReport(s); setSub("history-report"); }} toast={toast} />;
  if (sub === "parking") return <ParkingReportScreen onBack={() => setSub(null)} onDone={(s) => { addReport(s); setSub("history-parking"); }} toast={toast} />;
  if (sub === "history-report") return <ReportHistoryScreen title="고장·대여 신고 내역" onBack={() => setSub(null)} reports={reports.filter((r) => r.category !== "parking")} />;
  if (sub === "history-parking") return <ReportHistoryScreen title="부정주차 신고 내역" onBack={() => setSub(null)} reports={reports.filter((r) => r.category === "parking")} />;
  if (sub === "faq") return <FAQScreen onBack={() => setSub(null)} />;

  const Row = ({ icon, badge, title, onClick, warn }) => (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 2px", cursor: "pointer" }}>
      <div style={{ position: "relative", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
        <Gi e={icon} size={22} />{warn && <span style={{ position: "absolute", top: -2, right: -4, display: "flex" }}><Gi e={warn} size={12} /></span>}
      </div>
      <span style={{ flex: 1, fontWeight: 700, fontSize: 16 }}>{title}</span>
      {badge
        ? <span className="tag" style={{ background: badge[1] === "go" ? C.goDim : "#FBE7E5", color: badge[1] === "go" ? C.go : C.red }}>{badge[0]}</span>
        : <span className="muted" style={{ fontSize: 22 }}>›</span>}
    </div>
  );
  const SecTitle = ({ children }) => <div style={{ fontSize: 14, fontWeight: 900, color: C.muted, margin: "8px 2px 2px" }}>{children}</div>;
  const Divider = () => <div style={{ height: 8, background: "#F2F4EF", margin: "10px -18px" }} />;

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <div className="pad" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 8 }}>
        <button className="btn ghost" onClick={onBack} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
        <div className="tag" style={{ background: C.surface, color: C.muted }}><Gi e="🌐" size={13} /> KO ▾</div>
      </div>
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div style={{ fontSize: 23, fontWeight: 900, lineHeight: 1.35, margin: "10px 0 8px" }}>
          문제가 생기셨나유?<br />가슈팀이 빠르게 도와드릴게유.</div>

        <SecTitle>고장신고</SecTitle>
        <Row icon="⚙️" warn="⚠️" title="기기 고장신고" onClick={() => setSub("fault")} />
        <Row icon="🔒" warn="❗" title="대여/반납 신고" onClick={() => setSub("rental")} />
        <Row icon="📋" title="신고 내역보기" onClick={() => setSub("history-report")} />

        <Divider />
        <SecTitle>부정주차 신고</SecTitle>
        <Row icon="🅿️" title="부정주차 신고" onClick={() => setSub("parking")} />
        <Row icon="📋" title="신고 내역보기" onClick={() => setSub("history-parking")} />

        <Divider />
        <Row icon="❓" title="자주 묻는 질문" onClick={() => setSub("faq")} />

        <Divider />
        <Row icon="💬" title="채팅 상담" badge={["상담 가능", "go"]} onClick={() => toast("채팅 상담을 연결할게유~")} />
        <Row icon="📞" title="전화 상담" badge={["상담 지연중", "red"]} onClick={() => toast("전화 상담이 몰려서 조금 지연되고 있어유")} />
      </div>
    </div>
  );
}

/* ── MY: 공통 헬퍼 ── */
const fmtKR = (raw) => {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return d.slice(0, 3) + "-" + d.slice(3);
  return d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7);
};
function Avatar({ photo, size }) {
  if (photo && photo.url) return <img src={photo.url} alt="" style={{ width: size, height: size, borderRadius: 99, objectFit: "cover" }} />;
  return <div style={{ width: size, height: size, borderRadius: 99, background: C.goDim, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.46 }}><Gi e={photo || "🙋"} size={size * 0.46} /></div>;
}

/* ── 프로필 편집 ── */
const AVATAR_EMOJIS = ["🙋", "🧑", "👩", "🧔", "😎", "🦸", "🐱", "🐶", "🦊", "🐻", "🚀", "⚡"];
const MBTI_AXES = [["E", "I"], ["S", "N"], ["T", "F"], ["J", "P"]];
function ProfileEditScreen({ user, setUser, onBack, toast }) {
  const [name, setName] = useState(user.name);
  const [photo, setPhoto] = useState(user.photo || "🙋");
  const [pick, setPick] = useState(false);
  const [mbti, setMbti] = useState((user.mbti || "ENFP").split(""));
  const [age, setAge] = useState(String(user.age || 24));
  const onFile = (e) => { const f = e.target.files?.[0]; if (f) { setPhoto({ url: URL.createObjectURL(f) }); setPick(false); } e.target.value = ""; };

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="프로필 편집" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 100 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 12 }}>
          <div style={{ position: "relative" }}>
            <Avatar photo={photo} size={96} />
            <button onClick={() => setPick(!pick)} style={{ position: "absolute", bottom: 0, right: 0, width: 32, height: 32, borderRadius: 99, border: `2px solid ${C.ink}`, background: C.go, color: "#1A1A22", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="camera" size={15} /></button>
          </div>
          {pick && (
            <div className="card rise" style={{ padding: 14, marginTop: 14, width: "100%" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 8 }}>
                {AVATAR_EMOJIS.map((e) => (
                  <button key={e} onClick={() => { setPhoto(e); setPick(false); }} style={{ aspectRatio: "1", borderRadius: 12, border: `1px solid ${photo === e ? C.go : C.line}`, background: photo === e ? C.goDim : C.surface2, fontSize: 22, cursor: "pointer" }}><Gi e={e} size={22} /></button>
                ))}
              </div>
              <label style={{ display: "block", textAlign: "center", marginTop: 12, color: C.goInk, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                <Gi e="📁" size={15} /> 갤러리에서 사진 올리기<input type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
              </label>
            </div>
          )}
        </div>

        <Sec title="이름 / 닉네임">
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 12))} placeholder="이름을 입력해주슈"
            style={{ width: "100%", height: 52, borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 16, fontWeight: 700, padding: "0 16px", outline: "none", fontFamily: "inherit" }} />
        </Sec>

        <Sec title="나이">
          <input value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" placeholder="만 나이"
            style={{ width: "100%", height: 52, borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 16, fontWeight: 700, padding: "0 16px", outline: "none", fontFamily: "inherit" }} />
        </Sec>

        <Sec title="MBTI" hint="라이딩 성향 뱃지에 쓰여유">
          <div style={{ textAlign: "center", fontSize: 34, fontWeight: 900, letterSpacing: 3, color: C.goInk, marginBottom: 14 }}>{mbti.join("")}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {MBTI_AXES.map((pair, i) => (
              <div key={i} style={{ display: "flex", gap: 8 }}>
                {pair.map((letter) => {
                  const on = mbti[i] === letter;
                  return (
                    <button key={letter} onClick={() => setMbti((m) => m.map((x, xi) => (xi === i ? letter : x)))}
                      style={{ flex: 1, height: 48, borderRadius: 12, border: `1px solid ${on ? C.go : C.line}`, background: on ? C.goDim : C.surface, color: on ? C.go : C.muted, fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit" }}>{letter}</button>
                  );
                })}
              </div>
            ))}
          </div>
        </Sec>
      </div>
      <SubmitBar valid={name.trim().length > 0} label="저장하기" hint="이름을 입력해주슈"
        onSubmit={() => { setUser((u) => ({ ...u, name: name.trim(), photo, mbti: mbti.join(""), age: Number(age) || u.age })); toast("프로필이 저장됐슈~"); onBack(); }} />
    </div>
  );
}

/* ── 결제수단 ── */
const PAY_OPTIONS = [
  { brand: "신용/체크카드", sub: "**** 4471", icon: "💳", color: "#3A2F5B", fg: "#fff" },
  { brand: "카카오페이", sub: "간편결제", icon: "K", color: "#FEE500", fg: "#191600" },
  { brand: "네이버페이", sub: "간편결제", icon: "N", color: "#03C75A", fg: "#fff" },
  { brand: "토스", sub: "간편결제", icon: "T", color: "#1769FF", fg: "#fff" }
];
function PaymentScreen({ user, setUser, onBack, toast }) {
  const [adding, setAdding] = useState(false);
  const pays = user.payments || [];
  const add = (opt) => {
    if (pays.some((p) => p.brand === opt.brand)) { toast("이미 등록된 결제수단이에유"); return; }
    setUser((u) => ({ ...u, payments: [...(u.payments || []), { id: "pay" + Date.now(), ...opt, default: (u.payments || []).length === 0 }] }));
    setAdding(false); toast(opt.brand + " 등록됐슈");
  };
  const setDefault = (id) => setUser((u) => ({ ...u, payments: u.payments.map((p) => ({ ...p, default: p.id === id })) }));
  const del = (id) => setUser((u) => { const rest = u.payments.filter((p) => p.id !== id); if (rest.length && !rest.some((p) => p.default)) rest[0].default = true; return { ...u, payments: rest }; });

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="결제수단" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        {pays.length === 0 && <div style={{ textAlign: "center", padding: "40px 0", color: C.muted }}><div style={{ fontSize: 42 }}><Gi e="💳" size={42} /></div><div style={{ fontWeight: 700, marginTop: 10 }}>등록된 결제수단이 없어유</div></div>}
        {pays.map((p) => (
          <div key={p.id} className="card" style={{ padding: 14, marginBottom: 10, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: p.color, color: p.fg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 900 }}>{p.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}>{p.brand}{p.default && <span className="tag" style={{ background: C.goDim, color: C.goInk }}>기본</span>}</div>
              <div className="tiny muted">{p.sub}</div>
            </div>
            {!p.default && <button onClick={() => setDefault(p.id)} className="tiny" style={{ background: "none", border: "none", color: C.goInk, fontWeight: 700, cursor: "pointer" }}>기본설정</button>}
            <button onClick={() => del(p.id)} className="tiny" style={{ background: "none", border: "none", color: C.muted, fontWeight: 700, cursor: "pointer" }}>삭제</button>
          </div>
        ))}

        {adding ? (
          <div className="card rise" style={{ padding: 14, marginTop: 4 }}>
            <div style={{ fontWeight: 800, marginBottom: 12 }}>결제수단 선택</div>
            {PAY_OPTIONS.map((o) => (
              <button key={o.brand} onClick={() => add(o)} style={{ width: "100%", background: "none", border: "none", display: "flex", alignItems: "center", gap: 12, padding: "10px 4px", cursor: "pointer", color: C.text, fontFamily: "inherit" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: o.color, color: o.fg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 900 }}>{o.icon}</div>
                <span style={{ flex: 1, textAlign: "left", fontWeight: 700 }}>{o.brand}</span><span className="muted">＋</span>
              </button>
            ))}
            <div className="tiny muted" style={{ marginTop: 8, textAlign: "center" }}>실제 등록은 각 결제사 인증을 거쳐유 (데모)</div>
          </div>
        ) : (
          <button className="btn ghost" onClick={() => setAdding(true)} style={{ width: "100%", height: 52, marginTop: 4, color: C.goInk }}>＋ 결제수단 추가</button>
        )}
      </div>
    </div>
  );
}

/* ── 안심 귀가 연락처 ── */
const RELATIONS = ["가족", "친구", "직장", "기타"];
function GuardiansScreen({ user, setUser, onBack, toast }) {
  const [name, setName] = useState("");
  const [rel, setRel] = useState("가족");
  const [phone, setPhone] = useState("");
  const gs = user.guardians || [];
  const add = () => {
    if (gs.length >= 3) { toast("최대 3명까지 등록할 수 있어유"); return; }
    setUser((u) => ({ ...u, guardians: [...(u.guardians || []), { id: "g" + Date.now(), name: name.trim(), rel, phone }] }));
    setName(""); setPhone(""); setRel("가족"); toast("안심 연락처가 등록됐슈");
  };
  const del = (id) => setUser((u) => ({ ...u, guardians: u.guardians.filter((g) => g.id !== id) }));
  const valid = name.trim() && phone.replace(/\D/g, "").length >= 10;

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="안심 귀가 연락처" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        <div className="card" style={{ padding: 14, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}><Gi e="🛟" size={20} /></span>
          <span className="tiny muted" style={{ fontWeight: 600, lineHeight: 1.5 }}>음주 초과 등으로 주행이 불가할 때, 등록한 연락처로 "안전하게 가슈~" 안심 메시지를 보낼 수 있어유.</span>
        </div>

        <Sec title="등록된 연락처" hint={`${gs.length}/3`}>
          {gs.length === 0 ? <div className="tiny muted" style={{ padding: "8px 2px" }}>아직 등록된 연락처가 없어유.</div> : gs.map((g) => (
            <div key={g.id} className="card" style={{ padding: 14, marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 99, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}><Gi e="👤" size={18} /></div>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>{g.name} <span className="tag" style={{ background: C.surface2, color: C.muted }}>{g.rel}</span></div><div className="tiny muted mono">{g.phone}</div></div>
              <button onClick={() => del(g.id)} className="tiny" style={{ background: "none", border: "none", color: C.muted, fontWeight: 700, cursor: "pointer" }}>삭제</button>
            </div>
          ))}
        </Sec>

        {gs.length < 3 && (
          <Sec title="새 연락처 추가">
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 12))} placeholder="이름 (예: 엄마)"
              style={{ width: "100%", height: 50, borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 15, fontWeight: 700, padding: "0 16px", outline: "none", fontFamily: "inherit", marginBottom: 10 }} />
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              {RELATIONS.map((r) => (
                <button key={r} onClick={() => setRel(r)} style={{ flex: 1, height: 42, borderRadius: 12, border: `1px solid ${rel === r ? C.go : C.line}`, background: rel === r ? C.goDim : C.surface, color: rel === r ? C.go : C.muted, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>{r}</button>
              ))}
            </div>
            <input value={phone} onChange={(e) => setPhone(fmtKR(e.target.value))} inputMode="numeric" placeholder="010-0000-0000"
              style={{ width: "100%", height: 50, borderRadius: 14, background: C.surface, border: `1px solid ${C.line}`, color: C.text, fontSize: 15, fontWeight: 700, padding: "0 16px", outline: "none", fontFamily: "inherit" }} />
            <button className="btn go" disabled={!valid} onClick={add} style={{ width: "100%", height: 50, marginTop: 12 }}>연락처 추가</button>
          </Sec>
        )}
      </div>
    </div>
  );
}

/* ── 운전면허 등록 ── */
const LICENSE_TYPES = ["1종 보통", "2종 보통", "2종 원동기", "기타"];
function LicenseScreen({ user, setUser, onBack, toast }) {
  const lic = user.license || { registered: false };
  const [type, setType] = useState("2종 원동기");
  const [num, setNum] = useState("");
  const [photos, setPhotos] = useState([]);
  const valid = photos.length > 0;
  const onLicensePhoto = (e) => { const f = e.target.files && e.target.files[0]; if (f) setPhotos([{ id: Date.now(), url: URL.createObjectURL(f) }]); e.target.value = ""; };

  if (lic.registered) {
    return (
      <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
        <ReportHeader title="운전면허 등록" onBack={onBack} />
        <div className="scroll pad" style={{ paddingTop: 12 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 30 }}><Gi e="🪪" size={30} /></span>
              <span className="tag" style={{ background: C.goDim, color: C.goInk }}>✓ 인증 완료</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="tiny muted" style={{ fontWeight: 700 }}>면허 종류</div><div style={{ fontWeight: 800, fontSize: 16 }}>{lic.type}</div>
              <div className="tiny muted" style={{ fontWeight: 700, marginTop: 12 }}>면허 번호</div><div className="mono" style={{ fontWeight: 800, fontSize: 16 }}>{lic.masked}</div>
            </div>
          </div>
          <div className="tiny muted" style={{ margin: "14px 2px", lineHeight: 1.6 }}>전동킥보드는 원동기장치자전거 면허 이상이 있어야 이용할 수 있어유. 등록된 면허는 안전하게 암호화돼 보관돼유.</div>
          <button className="btn ghost" onClick={() => { setUser((u) => ({ ...u, license: { registered: false } })); toast("면허 등록이 해제됐슈"); }} style={{ width: "100%", height: 50, color: C.red }}>면허 등록 해제</button>
        </div>
      </div>
    );
  }

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="운전면허 등록" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 100 }}>
        <div className="card" style={{ padding: 14, marginTop: 12, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 20 }}><Gi e="ℹ️" size={20} /></span><span className="tiny muted" style={{ fontWeight: 600, lineHeight: 1.5 }}>전동킥보드 이용은 만 16세 이상 + 원동기 면허 이상이 필요해유.</span>
        </div>
        <Sec title="면허증 촬영" hint="(필수)">
          {photos.length === 0 ? (
            <>
              <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, height: 190, borderRadius: 16, border: `1.5px dashed ${C.line}`, background: C.surface, cursor: "pointer", color: C.muted }}>
                <span style={{ fontSize: 42 }}><Gi e="📷" size={42} /></span>
                <span style={{ fontWeight: 800, color: C.text }}>면허증을 촬영해주슈</span>
                <span className="tiny">앞면 전체가 잘 보이게 찍어주슈</span>
                <input type="file" accept="image/*" capture="environment" onChange={onLicensePhoto} style={{ display: "none" }} />
              </label>
              <button onClick={() => setPhotos([{ id: Date.now(), demo: true }])} style={{ background: "none", border: "none", color: C.goInk, fontSize: 12.5, fontWeight: 700, marginTop: 10, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>데모: 예시 면허증으로 등록</button>
            </>
          ) : (
            <>
              <div style={{ position: "relative", width: "100%", height: 190, borderRadius: 16, overflow: "hidden", border: `1px solid ${C.line}` }}>
                {photos[0].demo
                  ? <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#2b3a44,#1c2530)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 46 }}><Gi e="🪪" size={46} /></div>
                  : <img src={photos[0].url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                <div style={{ position: "absolute", top: 10, left: 10 }}><span className="tag" style={{ background: "rgba(186,220,87,.9)", color: "#1A1A22" }}>✓ 인식 완료</span></div>
              </div>
              <button onClick={() => setPhotos([])} style={{ background: "none", border: "none", color: C.muted, fontSize: 12.5, fontWeight: 700, marginTop: 10, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>다시 촬영</button>

              <div className="card" style={{ marginTop: 14, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontWeight: 800 }}>인식 결과</span><span className="tag" style={{ background: C.goDim, color: C.goInk }}>자동 인식</span>
                </div>
                <div className="tiny muted" style={{ fontWeight: 700, marginBottom: 8 }}>면허 종류 (확인·수정)</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {LICENSE_TYPES.map((t) => {
                    const on = type === t;
                    return <button key={t} onClick={() => setType(t)} style={{ height: 44, borderRadius: 12, border: `1px solid ${on ? C.go : C.line}`, background: on ? C.goDim : C.surface2, color: on ? C.go : C.text, fontWeight: 700, fontSize: 13.5, cursor: "pointer", fontFamily: "inherit" }}>{t}</button>;
                  })}
                </div>
                <div className="tiny muted" style={{ fontWeight: 700, margin: "14px 0 4px" }}>면허 번호</div>
                <div className="mono" style={{ fontWeight: 800, fontSize: 16 }}>2*-**-******-**</div>
              </div>
            </>
          )}
        </Sec>
      </div>
      <SubmitBar valid={valid} label="면허 등록하기" hint="면허증을 촬영해주슈"
        onSubmit={() => {
          setUser((u) => ({ ...u, license: { registered: true, type, masked: "2*-**-******-**" } }));
          toast("면허가 등록됐슈! 이제 탈 수 있어유~"); onBack();
        }} />
    </div>
  );
}

/* ── 주행 기록 ── */
const RIDES = [
  { date: "2026.07.02", area: "궁동 → 충남대 정문", min: 12, km: 2.4, fare: 2660 },
  { date: "2026.06.30", area: "월평역 → 갤러리아", min: 23, km: 4.1, fare: 4640 },
  { date: "2026.06.28", area: "유성온천역 → 봉명동", min: 8, km: 1.5, fare: 1940 },
  { date: "2026.06.25", area: "카이스트 → 어은동", min: 15, km: 3.0, fare: 3200 },
  { date: "2026.06.21", area: "시청역 → 둔산동", min: 19, km: 3.6, fare: 3920 }
];
function RidesScreen({ onBack, goMile }) {
  const [sel, setSel] = useState(null);
  const totalKm = RIDES.reduce((a, r) => a + r.km, 0).toFixed(1);

  if (sel !== null) {
    const r = RIDES[sel];
    const base = 500, rideFee = r.fare - base, avg = (r.km / (r.min / 60)).toFixed(1);
    return (
      <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
        <ReportHeader title="주행 상세" onBack={() => setSel(null)} />
        <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
          <div className="tiny muted mono">{r.date}</div>
          <div style={{ fontSize: 20, fontWeight: 900, margin: "4px 0 14px" }}><Gi e="🛴" size={16} /> {r.area}</div>

          <div className="card" style={{ padding: 0, overflow: "hidden", height: 150, position: "relative" }}>
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
              <rect width="100" height="40" fill="#E8F0E6" />
              {[10, 20, 30].map((y) => <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="#FFFFFF" strokeWidth="1.5" />)}
              <path d="M12,30 C30,26 40,14 58,12 S86,10 90,8" fill="none" stroke={C.go} strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="12" cy="30" r="2.2" fill="#BADC57" />
              <circle cx="90" cy="8" r="2.2" fill={C.go} />
            </svg>
            <div style={{ position: "absolute", left: 12, bottom: 10 }}><span className="tag" style={{ background: "rgba(0,0,0,.5)", color: "#fff" }}>출발</span></div>
            <div style={{ position: "absolute", right: 12, top: 10 }}><span className="tag" style={{ background: "rgba(186,220,87,.9)", color: "#1A1A22" }}>도착</span></div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            {[["주행 시간", r.min + "분"], ["이동 거리", r.km + "km"], ["평균 속도", avg + "km/h"]].map(([k, v]) => (
              <div key={k} className="card" style={{ flex: 1, padding: "12px 4px", textAlign: "center" }}><div className="tiny muted" style={{ fontWeight: 700 }}>{k}</div><div className="mono" style={{ fontSize: 16, fontWeight: 800, marginTop: 3 }}>{v}</div></div>
            ))}
          </div>

          <div style={{ fontSize: 14, fontWeight: 900, margin: "18px 0 8px" }}>요금 내역</div>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span className="muted" style={{ fontSize: 13 }}>기본 잠금해제</span><span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{won(base)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span className="muted" style={{ fontSize: 13 }}>주행 요금 ({r.min}분)</span><span className="mono" style={{ fontWeight: 700, fontSize: 13 }}>{won(rideFee)}</span></div>
            <div style={{ height: 1, background: C.line, margin: "8px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}><span style={{ fontSize: 14, fontWeight: 800 }}>결제 금액</span><span className="mono" style={{ fontWeight: 900, fontSize: 16 }}>{won(r.fare)}</span></div>
          </div>

          <div style={{ fontSize: 14, fontWeight: 900, margin: "18px 0 8px" }}>안전 검증</div>
          <div className="card" style={{ padding: 16 }}>
            {[["헬멧 착용", "정상"], ["음주 검증", "통과"], ["이탈 경고", "0회"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}><span className="muted" style={{ fontSize: 13.5 }}>{k}</span><span style={{ fontWeight: 800, fontSize: 13.5, color: C.goInk }}>✓ {v}</span></div>
            ))}
          </div>

          <button onClick={goMile} className="card" style={{ width: "100%", marginTop: 14, padding: 16, display: "flex", alignItems: "center", gap: 12, cursor: "pointer", border: `1px solid ${C.go}`, background: C.goDim }}>
            <span style={{ fontSize: 24 }}><Gi e="🏅" size={24} /></span>
            <div style={{ flex: 1, textAlign: "left" }}><div style={{ fontWeight: 800, color: C.goInk }}>클린 포인트 +50P 적립</div><div className="tiny" style={{ color: C.goInk, opacity: .8 }}>마일리지에서 등급·챌린지 보기</div></div>
            <span style={{ color: C.goInk, fontSize: 20 }}>›</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="주행 기록" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        <div style={{ borderRadius: 18, padding: 18, background: "linear-gradient(135deg,#7FA828,#BADC57)", color: "#1A1A22", display: "flex", justifyContent: "space-around", textAlign: "center" }}>
          {[["총 주행", RIDES.length + "회"], ["총 거리", totalKm + "km"], ["적립 포인트", RIDES.length * 50 + "P"]].map(([k, v]) => (
            <div key={k}><div className="mono" style={{ fontSize: 22, fontWeight: 900 }}>{v}</div><div style={{ fontSize: 11, opacity: .9 }}>{k}</div></div>
          ))}
        </div>
        <div style={{ fontSize: 15, fontWeight: 900, margin: "18px 0 10px" }}>최근 주행 <span className="tiny muted" style={{ fontWeight: 600 }}>· 눌러서 상세보기</span></div>
        {RIDES.map((r, i) => (
          <div key={i} onClick={() => setSel(i)} className="card" style={{ padding: 16, marginBottom: 10, cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="tiny muted mono">{r.date}</span>
              <span className="tag" style={{ background: C.goDim, color: C.goInk }}>+50P</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: 15, margin: "6px 0 10px", display: "flex", alignItems: "center" }}><span style={{ flex: 1 }}><Gi e="🛴" size={16} /> {r.area}</span><span className="muted" style={{ fontSize: 18 }}>›</span></div>
            <div style={{ display: "flex", gap: 16 }}>
              <span className="tiny muted">시간 <b className="mono" style={{ color: C.text }}>{r.min}분</b></span>
              <span className="tiny muted">거리 <b className="mono" style={{ color: C.text }}>{r.km}km</b></span>
              <span className="tiny muted">요금 <b className="mono" style={{ color: C.text }}>{won(r.fare)}</b></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 설정 ── */
const LANGS = ["한국어", "English", "中文", "日本語"];
const LEGAL_DOCS = {
  terms: {
    title: "이용약관", body: [
      "제1조 (목적) 본 약관은 가슈(이하 '회사')가 제공하는 전동킥보드 공유 서비스의 이용 조건, 절차, 회원과 회사의 권리·의무를 규정하는 것을 목적으로 합니다.",
      "제2조 (이용 자격) 서비스는 만 16세 이상이며 원동기장치자전거 면허 이상을 보유한 회원만 이용할 수 있습니다. 회원은 면허 및 본인 정보를 사실대로 등록해야 합니다.",
      "제3조 (안전 의무) 회원은 주행 전 헬멧 착용 및 음주 측정을 완료해야 하며, 음주 상태·2인 탑승·인도 주행 등 법령을 위반하는 이용은 금지됩니다.",
      "제4조 (요금 및 결제) 이용 요금은 기본 잠금해제 요금과 주행 시간에 따른 분당 요금으로 산정되며, 등록된 결제수단으로 자동 청구됩니다.",
      "제5조 (반납 및 주차) 회원은 반납 금지구역을 제외한 통행에 방해되지 않는 장소에 기기를 주차하고 주차 인증을 완료해야 합니다.",
      "제6조 (책임) 회원의 법령 위반 또는 부주의로 발생한 사고·손해에 대한 책임은 회원에게 있으며, 회사는 관련 법령에 따라 필요한 조치를 취할 수 있습니다.",
      "본 약관은 데모용 예시 문구이며 실제 서비스 약관과 다릅니다."
    ]
  },
  privacy: {
    title: "개인정보 처리방침", body: [
      "1. 수집 항목 — 회사는 서비스 제공을 위해 휴대폰 번호, 이름, 나이, 운전면허 정보, 결제 정보, 위치 정보, 주행 기록, 안심 귀가 연락처를 수집합니다.",
      "2. 이용 목적 — 회원 식별 및 자격 확인, 기기 대여·반납 처리, 요금 결제, 안전 검증(헬멧·음주), 이탈 감지 및 안심 귀가 지원, 서비스 개선에 이용됩니다.",
      "3. 위치 정보 — 주변 기기 표시, 주행 경로 기록, 반납 구역 확인, 주행 중 이탈 감지를 위해 이용되며 회원은 설정에서 위치 서비스를 끌 수 있습니다.",
      "4. 보관 및 파기 — 수집한 정보는 이용 목적 달성 또는 관련 법령이 정한 보관 기간 경과 시 지체 없이 파기합니다.",
      "5. 제3자 제공 — 회원의 동의 없이 개인정보를 외부에 제공하지 않으며, 법령에 근거한 경우에 한해 제공될 수 있습니다.",
      "6. 회원의 권리 — 회원은 언제든 자신의 정보 열람·정정·삭제 및 처리 정지를 요청할 수 있습니다.",
      "본 방침은 데모용 예시 문구이며 실제 처리방침과 다릅니다."
    ]
  }
};
function SettingsScreen({ onBack, onLogout, toast }) {
  const [tg, setTg] = useState({ push: true, voice: true, vibe: true, loc: true, mkt: false });
  const [lang, setLang] = useState("한국어");
  const [langOpen, setLangOpen] = useState(false);
  const [doc, setDoc] = useState(null);
  const flip = (k) => setTg((s) => ({ ...s, [k]: !s[k] }));
  const TOGGLES = [["push", "푸시 알림"], ["voice", "주행 중 음성 안내"], ["vibe", "이탈 경고 진동"], ["loc", "위치 서비스"], ["mkt", "마케팅 정보 수신"]];

  if (doc) {
    const d = LEGAL_DOCS[doc];
    return (
      <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
        <ReportHeader title={d.title} onBack={() => setDoc(null)} />
        <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
          {d.body.map((p, i) => (
            <p key={i} style={{ fontSize: 13.5, lineHeight: 1.8, color: i === d.body.length - 1 ? C.muted : C.text, marginBottom: 14, fontStyle: i === d.body.length - 1 ? "italic" : "normal" }}>{p}</p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <ReportHeader title="설정" onBack={onBack} />
      <div className="scroll pad" style={{ paddingBottom: 24, paddingTop: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 900, color: C.muted, margin: "6px 2px 8px" }}>알림 · 안전</div>
        <div className="card" style={{ overflow: "hidden" }}>
          {TOGGLES.map(([k, l], i) => (
            <div key={k} style={{ display: "flex", alignItems: "center", padding: "14px 16px", borderTop: i ? `1px solid ${C.line}` : "none" }}>
              <span style={{ flex: 1, fontWeight: 700 }}>{l}</span>
              <button className={"toggle" + (tg[k] ? " on" : "")} onClick={() => flip(k)} style={tg[k] ? { background: C.go } : {}}><span className="k" /></button>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 13, fontWeight: 900, color: C.muted, margin: "18px 2px 8px" }}>일반</div>
        <div className="card" style={{ overflow: "hidden" }}>
          <div onClick={() => setLangOpen(!langOpen)} style={{ display: "flex", alignItems: "center", padding: 16, cursor: "pointer" }}>
            <span style={{ flex: 1, fontWeight: 700 }}>언어</span>
            <span className="tiny" style={{ color: C.goInk, fontWeight: 700 }}>{lang}</span>
            <span className="muted" style={{ fontSize: 14, marginLeft: 8, transform: langOpen ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
          </div>
          {langOpen && (
            <div className="rise" style={{ borderTop: `1px solid ${C.line}`, background: "#F2F4EF" }}>
              {LANGS.map((lg) => (
                <div key={lg} onClick={() => { setLang(lg); setLangOpen(false); toast(lg + "(으)로 바꿨슈"); }}
                  style={{ display: "flex", alignItems: "center", padding: "13px 16px 13px 24px", cursor: "pointer" }}>
                  <span style={{ flex: 1, fontWeight: 600, color: lang === lg ? C.go : C.text }}>{lg}</span>
                  {lang === lg && <span style={{ color: C.goInk }}>✓</span>}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", padding: 16, borderTop: `1px solid ${C.line}` }}>
            <span style={{ flex: 1, fontWeight: 700 }}>앱 버전</span><span className="tiny muted">v1.0.0</span>
          </div>
          <div onClick={() => setDoc("terms")} style={{ display: "flex", alignItems: "center", padding: 16, borderTop: `1px solid ${C.line}`, cursor: "pointer" }}>
            <span style={{ flex: 1, fontWeight: 700 }}>이용약관</span><span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span>
          </div>
          <div onClick={() => setDoc("privacy")} style={{ display: "flex", alignItems: "center", padding: 16, borderTop: `1px solid ${C.line}`, cursor: "pointer" }}>
            <span style={{ flex: 1, fontWeight: 700 }}>개인정보 처리방침</span><span className="muted" style={{ display: "flex" }}><Icon name="chevron" size={16} /></span>
          </div>
        </div>

        <button className="btn ghost" onClick={onLogout} style={{ width: "100%", height: 50, marginTop: 18, color: C.muted }}>로그아웃</button>
        <button onClick={() => toast("회원 탈퇴는 고객센터로 문의해주슈")} style={{ width: "100%", height: 44, marginTop: 6, background: "none", border: "none", color: C.red, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>회원 탈퇴</button>
      </div>
    </div>
  );
}

/* ── 알림 ── */
const NOTIFS = [
  { id: "n1", icon: "🎁", title: "제휴 쿠폰이 도착했어유", body: "궁동 대학가 카페 15% 할인 쿠폰을 받아보슈.", time: "방금", unread: true, go: "wallet" },
  { id: "n2", icon: "🛠️", title: "고장신고 처리 완료", body: "GS-7788 브레이크 신고가 처리 완료됐어유.", time: "1시간 전", unread: true, go: "support" },
  { id: "n3", icon: "🏅", title: "골드 등급 달성!", body: "클린 포인트를 모아 요금 15% 할인 중이에유. 챌린지도 확인하슈.", time: "어제", unread: true, go: "mile" },
  { id: "n4", icon: "🅿️", title: "주차 보너스 지급", body: "환승역 권장 구역 반납으로 +300 크레딧이 적립됐어유.", time: "어제", unread: false, go: "wallet" },
  { id: "n5", icon: "🛡️", title: "PM 보험 가입 안내", body: "주행 중 사고 보장, 지금 가입하고 안심하고 타슈.", time: "2일 전", unread: false, go: "insurance" },
  { id: "n6", icon: "📢", title: "안전 이용 안내", body: "헬멧 착용·3초 음주 검증 후 안전하게 이용해주슈.", time: "3일 전", unread: false, go: "guide" }
];
function NotificationsScreen({ notifications, onBack, onOpen, onReadAll }) {
  const hasUnread = notifications.some((n) => n.unread);
  return (
    <div className="ov" style={{ background: C.ink, display: "flex", flexDirection: "column" }}>
      <div className="pad" style={{ display: "flex", alignItems: "center", paddingTop: 8, position: "relative", height: 44 }}>
        <button className="btn ghost" onClick={onBack} style={{ width: 38, height: 38, borderRadius: 12, fontSize: 18, padding: 0 }}><Icon name="back" size={18} /></button>
        <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontWeight: 800, fontSize: 16, pointerEvents: "none" }}>알림</div>
        {hasUnread && <button onClick={onReadAll} style={{ position: "absolute", right: 18, background: "none", border: "none", color: C.goInk, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>모두 읽음</button>}
      </div>
      <div className="scroll" style={{ paddingBottom: 24 }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: C.muted }}><div style={{ fontSize: 44, marginBottom: 12 }}><Gi e="🔔" size={44} /></div><div style={{ fontWeight: 700 }}>새로운 알림이 없어유</div></div>
        ) : notifications.map((n) => (
          <button key={n.id} onClick={() => onOpen(n)} style={{ width: "100%", display: "flex", gap: 12, alignItems: "flex-start", padding: "16px 18px", background: n.unread ? "rgba(186,220,87,.06)" : "none", border: "none", borderBottom: `1px solid ${C.line}`, cursor: "pointer", textAlign: "left", fontFamily: "inherit", color: C.text }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: C.surface2, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Gi e={n.icon} size={22} /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {n.unread && <span style={{ width: 7, height: 7, borderRadius: 99, background: C.go, flexShrink: 0 }} />}
                <span style={{ fontWeight: 800, fontSize: 14.5 }}>{n.title}</span>
              </div>
              <div className="muted" style={{ fontSize: 13, lineHeight: 1.5, marginTop: 3 }}>{n.body}</div>
              <div className="tiny muted" style={{ marginTop: 5 }}>{n.time} · 눌러서 바로가기 ›</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── ROOT ── */
export default function App() {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState("map");
  const [overlay, setOverlay] = useState(null);
  const [sel, setSel] = useState(SCOOTERS[0]);
  const [user, setUser] = useState({
    name: "유성라이더", credit: 4850, cleanPoints: 1240, grade: "골드 클린 라이더",
    mbti: "ENFP", photo: "🙋", age: 24,
    payments: [{ id: "pay0", brand: "네이버페이", sub: "간편결제", icon: "N", color: "#03C75A", fg: "#fff", default: true }],
    guardians: [{ id: "g0", name: "엄마", rel: "가족", phone: "010-1234-5678" }, { id: "g1", name: "베프 지훈", rel: "친구", phone: "010-9876-5432" }],
    license: { registered: true, type: "2종 원동기", masked: "12-**-******-11" }
  });
  const [profileView, setProfileView] = useState("edit");
  const [challenges, setChallenges] = useState(CHALLENGES);
  const [badges, setBadges] = useState(BADGES);
  const [wallet, setWallet] = useState({
    tx: [
      { id: "t1", dir: "in", label: "부정주차 신고 리워드", amount: 300, date: "2026.07.02" },
      { id: "t2", dir: "out", label: "주행 요금 · 궁동→충남대", amount: 2660, date: "2026.07.02" },
      { id: "t3", dir: "in", label: "환승역 주차 보너스", amount: 300, date: "2026.06.30" },
      { id: "t4", dir: "in", label: "크레딧 충전", amount: 10000, date: "2026.06.28" },
      { id: "t5", dir: "out", label: "주행 요금 · 월평역→갤러리아", amount: 4640, date: "2026.06.30" }
    ],
    coupons: [
      { id: "cp1", title: "신규회원 웰컴 쿠폰", off: "₩2,000", code: "WELCOME2000", exp: "2026.08.02", status: "AVAILABLE" },
      { id: "cp2", title: "첫 주행 할인", off: "50%", code: "FIRST50", exp: "2026.07.20", status: "USED" }
    ],
    passes: []
  });
  const addTx = (dir, label, amount) => setWallet((w) => ({ ...w, tx: [{ id: "t" + Date.now(), dir, label, amount, date: "2026.07.03" }, ...w.tx] }));
  const chargeCredit = (amt) => { setUser((u) => ({ ...u, credit: u.credit + amt })); addTx("in", "크레딧 충전", amt); };
  const buyPass = (pass, meta = {}) => setWallet((w) => {
    if (w.passes.some((p) => p.id === pass.id)) return w;
    const expiresAt = pass.kind === "1일권" ? "2026.07.04" : pass.kind === "주말" ? "2026.07.31" : "2026.08.02";
    return { ...w, passes: [{ ...pass, purchasedAt: "2026.07.03", expiresAt, autoRenew: pass.kind === "구독", status: "ACTIVE", payId: meta.payId }, ...w.passes] };
  });
  const cancelPass = (id) => setWallet((w) => ({ ...w, passes: w.passes.map((p) => (p.id === id ? { ...p, autoRenew: false, status: "CANCELED" } : p)) }));
  const resumePass = (id) => setWallet((w) => ({ ...w, passes: w.passes.map((p) => (p.id === id ? { ...p, autoRenew: true, status: "ACTIVE" } : p)) }));
  const addCoupon = (c) => setWallet((w) => (w.coupons.some((x) => x.code === c.code) ? w : { ...w, coupons: [{ ...c, status: "AVAILABLE" }, ...w.coupons] }));
  const useCoupon = (id) => setWallet((w) => ({ ...w, coupons: w.coupons.map((c) => (c.id === id ? { ...c, status: "USED" } : c)) }));
  const claimCoupon = (p) => addCoupon({ id: "cp" + Date.now(), title: p.merchant + " " + p.title, off: p.off, code: p.code, exp: p.exp });
  const [notifications, setNotifications] = useState(NOTIFS);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const openNotif = (n) => {
    setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
    if (["wallet", "mile", "map", "my"].includes(n.go)) { setOverlay(null); setTab(n.go); }
    else { setOverlay(n.go); }
  };
  const readAllNotifs = () => setNotifications((prev) => prev.map((x) => ({ ...x, unread: false })));
  const [ride, setRide] = useState({ sec: 0 });
  const [reports, setReports] = useState([
    { id: "R-480021", category: "device", device: "GS-7788", title: "브레이크", status: "처리완료", date: "2026.06.28" },
    { id: "P-471120", category: "parking", device: "GS-2093", title: "보도 통행 방해", status: "처리중", date: "2026.06.30" }
  ]);
  const [toastMsg, setToastMsg] = useState(null);
  const toast = (m) => { setToastMsg(m); setTimeout(() => setToastMsg(null), 2600); };
  const addReport = (r) => {
    const entry = { id: (r.category === "parking" ? "P-" : "R-") + String(Date.now()).slice(-6), date: "2026.07.03", status: "접수됨", ...r };
    setReports((p) => [entry, ...p]);
    if (r.category === "parking" && r.reward) setUser((u) => ({ ...u, credit: u.credit + r.reward }));
  };

  const login = () => { setAuthed(true); setTab("map"); setSel(SCOOTERS[0]); setOverlay(null); toast("환영해유! 안전하게 타슈~"); };
  const logout = () => { setOverlay(null); setSel(SCOOTERS[0]); setTab("map"); setAuthed(false); };

  const TABS = [["map", "map", "지도"], ["mile", "chart", "마일리지"], ["home", "home", "홈"], ["wallet", "wallet", "지갑"], ["my", "user", "MY"]];

  let body;
  if (tab === "map") body = <MapScreen sel={sel} setSel={setSel} onRent={(s) => { setSel(s); setOverlay("safety"); }} open={setOverlay} unread={unreadCount} />;
  else if (tab === "mile") body = <MileScreen user={user} setUser={setUser} challenges={challenges} setChallenges={setChallenges} badges={badges} setBadges={setBadges} goWallet={() => setTab("wallet")} claimCoupon={claimCoupon} toast={toast} />;
  else if (tab === "home") body = <HomeScreen user={user} setTab={setTab} toast={toast} open={setOverlay} />;
  else if (tab === "wallet") body = <WalletScreen user={user} wallet={wallet} chargeCredit={chargeCredit} buyPass={buyPass} cancelPass={cancelPass} resumePass={resumePass} addCoupon={addCoupon} useCoupon={useCoupon} toast={toast} />;
  else body = <MyScreen user={user} openProfile={(v) => { setProfileView(v); setOverlay("profile"); }} openSupport={() => setOverlay("support")} />;

  return (
    <div className="gx">
      <style>{CSS}</style>
      <div className="phone">
        <div className="notch" />
        <StatusBar />
        {!authed ? (
          <div className="stage" style={{ bottom: 0 }}>
            <LoginScreen onLogin={login} />
            {toastMsg && <div className="toast" style={{ bottom: 18 }}>{toastMsg}</div>}
          </div>
        ) : (
          <>
            <div className="stage">
              {body}
              {overlay === "safety" && (
                <SafetyFlow scooter={sel} onCancel={() => setOverlay(null)}
                  onUnlock={() => { setRide({ sec: 0 }); setOverlay("ride"); }}
                  onSafeReturn={() => { setOverlay(null); setSel(null); toast("안심 귀가 요청을 보냈어유 🙏 조심히 가슈~"); }} />
              )}
              {overlay === "ride" && <RidingScreen onReturn={() => setOverlay("return")} />}
              {overlay === "support" && <SupportScreen onBack={() => setOverlay(null)} toast={toast} reports={reports} addReport={addReport} />}
              {overlay === "guide" && <GuideScreen onBack={() => setOverlay(null)} />}
              {overlay === "kbinfo" && <KbInfoScreen onBack={() => setOverlay(null)} open={setOverlay} />}
              {overlay === "courses" && <CoursesScreen onBack={() => setOverlay(null)} />}
              {overlay === "insurance" && <InsuranceScreen onBack={() => setOverlay(null)} toast={toast} />}
              {overlay === "notifications" && <NotificationsScreen notifications={notifications} onBack={() => setOverlay(null)} onOpen={openNotif} onReadAll={readAllNotifs} />}
              {overlay === "faultreport" && (
                <FaultReportScreen onBack={() => setOverlay(null)}
                  onDone={(s) => { addReport(s); setOverlay(null); setTab("home"); toast("고장신고가 접수됐슈. 확인 후 연락드릴게유 🛠️"); }} toast={toast} />
              )}
              {overlay === "profile" && (
                profileView === "edit" ? <ProfileEditScreen user={user} setUser={setUser} onBack={() => setOverlay(null)} toast={toast} />
                  : profileView === "payment" ? <PaymentScreen user={user} setUser={setUser} onBack={() => setOverlay(null)} toast={toast} />
                    : profileView === "guardians" ? <GuardiansScreen user={user} setUser={setUser} onBack={() => setOverlay(null)} toast={toast} />
                      : profileView === "license" ? <LicenseScreen user={user} setUser={setUser} onBack={() => setOverlay(null)} toast={toast} />
                        : profileView === "rides" ? <RidesScreen onBack={() => setOverlay(null)} goMile={() => { setOverlay(null); setTab("mile"); }} />
                          : <SettingsScreen onBack={() => setOverlay(null)} onLogout={logout} toast={toast} />
              )}
              {overlay === "return" && (
                <ReturnScreen ride={ride} onCancel={() => setOverlay("ride")}
                  onDone={() => { setUser((u) => ({ ...u, credit: u.credit + 300, cleanPoints: u.cleanPoints + 50 })); setOverlay(null); setSel(null); setTab("mile"); toast("반납 완료! +50 클린 포인트 적립됐슈"); }} />
              )}
              {toastMsg && <div className="toast" style={{ bottom: overlay ? 26 : 18 }}>{toastMsg}</div>}
            </div>
            {!overlay && (
              <div className="nav">
                {TABS.map(([k, ic, l]) => k === "home"
                  ? <button key={k} className="fab" onClick={() => setTab("home")}><span><Icon name="home" size={24} /></span></button>
                  : <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}><span className="ic-wrap"><Icon name={ic} size={22} /></span><span>{l}</span></button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
