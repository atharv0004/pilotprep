"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { loadBest, upsertBest } from "../lib/storage";

/* ==================================================================
   PILOT PREP — unified dashboard (pilotest-style)
   Home → choose exam (CUT-E / ADAPT IndiGo Cadet) → test list →
   play. Integrates: Relative Bearing Indicator, Co-Ordination Test,
   Multitasking. Remaining battery modules listed as coming soon.
   ================================================================== */

const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const n360 = (d) => ((d % 360) + 360) % 360;
const FONT = "'Poppins', 'Segoe UI', sans-serif";

const Fonts = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
    * { box-sizing: border-box; }
    button { cursor: pointer; font-family: inherit; }
    button:focus-visible { outline: 3px solid #2E6FD8; outline-offset: 2px; }
  `}</style>
);

/* ================================================================
   DASHBOARD (pilotest-style shell)
   ================================================================ */

const D = {
  bg: "#F6F7F9", card: "#FFFFFF", ink: "#20242B", sub: "#5C6470", line: "#E4E7EC",
  blue: "#2E6FD8", blueSoft: "#E8F0FC", navy: "#16395C",
  yellow: "#F7B500", yellowSoft: "#FFF3D1",
  purple: "#A83DBF", purpleSoft: "#F5E3F9",
  teal: "#0F8A6E", tealSoft: "#DFF3EE",
  gray: "#98A0AB",
};

const EXAMS = [
  {
    id: "cute",
    name: "CUT-E (Aon)",
    tag: "Used by Air India Cadet and many international programs",
    color: D.yellow, soft: D.yellowSoft,
    blurb: "The Aon (cut-e) pilot battery: spatial orientation, monitoring, reaction, multitasking and applied numeracy.",
    tests: [
      { id: "rbi", name: "Relative Bearing Indicator", sub: "GYRO + RBI · zones and flying direction", minutes: 4, ready: true },
      { id: "dots", name: "Moving Dots", sub: "Count fast-moving dots · adaptive difficulty", minutes: 4, ready: true },
      { id: "rt", name: "Reaction Rate", sub: "Impulse control · press only when shapes match", minutes: 3, ready: true },
      { id: "quant", name: "Maths & Quant", sub: "Air India cut-e style applied numeracy", minutes: 4, ready: true },
      { id: "syn", name: "English Synonyms", sub: "Pick the closest synonym, against the clock", minutes: 3, ready: true },
      { id: "spr", name: "Rotated Figure", sub: "Rotations vs mirror traps (spr style)", minutes: 2, ready: true },
      { id: "eql", name: "Missing Number", sub: "Open-answer numeracy (eql style)", minutes: 2, ready: true },
      { id: "navq", name: "Driver's Seat", sub: "Sense of direction (nav style)", minutes: 2, ready: true },
      { id: "tube", name: "Tube Flight", sub: "3D tunnel · spinning obstacles · speed control", minutes: 3, ready: true },
    ],
  },
  {
    id: "adapt",
    name: "ADAPT — IndiGo Cadet",
    tag: "Symbiotics ADAPT, used in the IndiGo Cadet Pilot Program",
    color: D.blue, soft: D.blueSoft,
    blurb: "The ADAPT assessment day: psychomotor co-ordination, multitask management, cognitive and numerical tests.",
    tests: [
      { id: "coord", name: "Co-Ordination Test", sub: "Ball on crosshair · joystick or keyboard", minutes: 4, ready: true },
      { id: "multi", name: "Multitasking", sub: "Math + patterns + obstacle dodging", minutes: 2, ready: true },
      { id: "tube", name: "Tube Flight", sub: "3D tunnel · spinning obstacles · speed control", minutes: 3, ready: true },
      { id: "rbi", name: "Relative Bearing Indicator", sub: "Shared instrument-reading module", minutes: 4, ready: true },
      { id: "fast", name: "FAST Simulator Prep", sub: "Fixed-base sim briefing pack", minutes: 10, ready: true },
    ],
  },
];

function Chip({ children, color, soft }) {
  return (
    <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 12, color, background: soft, borderRadius: 20, padding: "5px 12px" }}>{children}</span>
  );
}

function TopNav({ onHome, crumb }) {
  return (
    <div style={{ background: D.card, borderBottom: `1px solid ${D.line}`, padding: "0 22px", height: 60, display: "flex", alignItems: "center", gap: 18 }}>
      <button onClick={onHome} style={{ display: "flex", alignItems: "center", gap: 9, background: "transparent", border: "none", padding: 0 }}>
        <svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill={D.navy} /><polygon points="15,6 20,22 15,18 10,22" fill="#fff" /></svg>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: D.ink }}>PilotPrep</span>
      </button>
      {crumb && <span style={{ fontFamily: FONT, fontSize: 14, color: D.sub }}>› {crumb}</span>}
      <span style={{ marginLeft: "auto", fontFamily: FONT, fontSize: 13, color: D.sub }}>Demo build · no account needed</span>
    </div>
  );
}

function Home({ onPickExam }) {
  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "36px 20px 70px" }}>
      <h1 style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: D.ink, margin: "0 0 6px" }}>
        Train for the real selection day
      </h1>
      <p style={{ fontFamily: FONT, fontSize: 16, color: D.sub, maxWidth: 640, lineHeight: 1.7, margin: "0 0 30px" }}>
        Pick your target exam. Every module is built to the mechanics of the actual assessment —
        the same instruments, the same timing, the same pressure.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
        {EXAMS.map((ex) => (
          <button key={ex.id} onClick={() => onPickExam(ex.id)}
            style={{ textAlign: "left", background: D.card, border: `1px solid ${D.line}`, borderTop: `5px solid ${ex.color}`, borderRadius: 14, padding: "24px 26px", boxShadow: "0 1px 4px rgba(16,24,40,.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 21, color: D.ink }}>{ex.name}</span>
              <Chip color={ex.color === D.yellow ? "#7A5A00" : "#12408A"} soft={ex.soft}>
                {ex.tests.filter((t) => t.ready).length} playable
              </Chip>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 13.5, color: ex.color === D.yellow ? "#8A6A10" : D.blue, fontWeight: 600, marginBottom: 8 }}>{ex.tag}</div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: D.sub, lineHeight: 1.65 }}>{ex.blurb}</div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, color: D.ink, marginTop: 16 }}>Open test list →</div>
          </button>
        ))}
      </div>
      <p style={{ fontFamily: FONT, fontSize: 12, color: D.gray, marginTop: 34, lineHeight: 1.6 }}>
        Independent practice material inspired by publicly described test formats. Not affiliated with Aon plc / cut-e,
        Symbiotics Ltd, IndiGo, Air India, CAE, or any airline or assessment provider.
      </p>
    </div>
  );
}

function ExamPage({ examId, best, onPlay, onHome }) {
  const ex = EXAMS.find((e) => e.id === examId);
  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "30px 20px 70px" }}>
      <button onClick={onHome} style={{ fontFamily: FONT, fontSize: 14, color: D.sub, background: "transparent", border: "none", padding: 0, marginBottom: 14 }}>← All exams</button>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
        <h1 style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: D.ink, margin: 0 }}>{ex.name}</h1>
        <Chip color={ex.color === D.yellow ? "#7A5A00" : "#12408A"} soft={ex.soft}>{ex.tag}</Chip>
      </div>
      <p style={{ fontFamily: FONT, fontSize: 15, color: D.sub, maxWidth: 640, lineHeight: 1.7, margin: "0 0 26px" }}>{ex.blurb}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {ex.tests.map((t) => (
          <div key={t.id} style={{ background: D.card, border: `1px solid ${D.line}`, borderRadius: 12, padding: "18px 20px", opacity: t.ready ? 1 : 0.62 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 17, color: D.ink }}>{t.name}</span>
              <span style={{ fontFamily: FONT, fontSize: 12.5, color: D.gray }}>{t.minutes} min</span>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 13.5, color: D.sub, margin: "6px 0 12px", minHeight: 20 }}>{t.sub}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: FONT, fontSize: 12.5, color: best[t.id] != null ? D.teal : D.gray, fontWeight: 600 }}>
                {best[t.id] != null ? `Best: ${best[t.id]}` : t.ready ? "Not attempted" : "Coming soon"}
              </span>
              {t.ready ? (
                <button onClick={() => onPlay(t.id)}
                  style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, background: D.navy, color: "#fff", border: "none", borderRadius: 8, padding: "9px 22px" }}>
                  ▶ Play
                </button>
              ) : (
                <span style={{ fontFamily: FONT, fontSize: 13, color: D.gray, border: `1px solid ${D.line}`, borderRadius: 8, padding: "8px 16px" }}>Locked</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   GAME 1 — RELATIVE BEARING INDICATOR (yellow theme)
   ================================================================ */

const RB = {
  page: "#D8D8D8", cardBg: "#BFBFBF", cardEdge: "#7E7E7E", dialBox: "#141414",
  dial: "#2E2E2E", dialEdge: "#9A9A9A", ink: "#1F1F1F", sub: "#5F6368",
  orange: "#F08A1D", yellow: "#E8E337", white: "#F2F2F2",
  warm: "#FFF6E0", warmDeep: "#FFEFC2", accent: "#F7B500", yellowSoft: "#FFE9A8",
  green: "#2E9E5B", red: "#D64545", line: "#DDD8CC", card: "#FFFFFF",
};

const JET_PATH = "M0,-28 C1.6,-21 2.2,-16 2.2,-10 L6,-4 L27,7 L27,12 L7,8.5 L6,17 L14,23 L14,27 L2,23 L0,27 L-2,23 L-14,27 L-14,23 L-6,17 L-7,8.5 L-27,12 L-27,7 L-6,-4 L-2.2,-10 C-2.2,-16 -1.6,-21 0,-28 Z";

function RbBezel({ size }) {
  const r = size / 2;
  return <>{[0, 90, 180, 270].map((d) => (
    <g key={d} transform={`rotate(${d} ${r} ${r})`}><polygon points={`${r},10 ${r - 6},2 ${r + 6},2`} fill={RB.orange} /></g>
  ))}</>;
}
function RbLabels({ size, rotation = 0 }) {
  const r = size / 2;
  const labels = ["N","3","6","E","12","15","S","21","24","W","30","33"];
  return (
    <g transform={`rotate(${rotation} ${r} ${r})`}>
      {labels.map((lab, i) => (
        <g key={i} transform={`rotate(${i * 30} ${r} ${r})`}>
          <line x1={r} y1={14} x2={r} y2={22} stroke={RB.white} strokeWidth="2" />
          <text x={r} y={38} fill={RB.white} fontSize="14" fontWeight="600" fontFamily={FONT} textAnchor="middle">{lab}</text>
        </g>
      ))}
      {Array.from({ length: 36 }, (_, i) => i * 10).filter((d) => d % 30 !== 0).map((d) => (
        <g key={d} transform={`rotate(${d} ${r} ${r})`}><line x1={r} y1={14} x2={r} y2={19} stroke="#AFAFAF" strokeWidth="1.2" /></g>
      ))}
    </g>
  );
}
function RbGyro({ heading, size = 180 }) {
  const r = size / 2;
  return (
    <div style={{ background: RB.dialBox, padding: 8, borderRadius: 4 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`gyro heading ${heading}`}>
        <circle cx={r} cy={r} r={r - 2} fill={RB.dialEdge} />
        <circle cx={r} cy={r} r={r - 8} fill={RB.dial} />
        <RbLabels size={size} rotation={-heading} />
        <RbBezel size={size} />
        <g transform={`translate(${r} ${r}) scale(1.25)`}>
          <path d={JET_PATH} fill="none" stroke={RB.orange} strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}
function RbDial({ bearing, size = 180 }) {
  const r = size / 2;
  return (
    <div style={{ background: RB.dialBox, padding: 8, borderRadius: 4 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`bearing ${bearing}`}>
        <circle cx={r} cy={r} r={r - 2} fill={RB.dialEdge} />
        <circle cx={r} cy={r} r={r - 8} fill={RB.dial} />
        <RbLabels size={size} />
        <RbBezel size={size} />
        <g transform={`rotate(${bearing} ${r} ${r})`}>
          <g fill="none" stroke={RB.yellow} strokeWidth="3" strokeLinejoin="round">
            <line x1={r} y1={r + 40} x2={r} y2={r - 32} />
            <path d={`M${r},${r - 54} L${r - 11},${r - 30} L${r},${r - 38} L${r + 11},${r - 30} Z`} />
          </g>
        </g>
      </svg>
    </div>
  );
}
function RbJet({ rotation, size = 78, ring }) {
  return (
    <svg width={size} height={size} viewBox="-34 -34 68 68">
      {ring && <circle cx="0" cy="0" r="31" fill="none" stroke={ring} strokeWidth="3" />}
      <g transform={`rotate(${rotation})`}><path d={JET_PATH} fill={RB.ink} /></g>
    </svg>
  );
}

const RB_ZONE = (ang) => Math.round(n360(ang) / 45) % 8 + 1;
const RB_GRID = [8, 1, 2, 7, null, 3, 6, 5, 4];
function rbGenQ() {
  const heading = rnd(0, 7) * 45;
  const bearing = rnd(0, 7) * 45;
  const zone = RB_ZONE(bearing + 180);
  const wrong = new Set();
  while (wrong.size < 3) { const w = rnd(0, 7) * 45; if (w !== heading) wrong.add(w); }
  return { heading, bearing, zone, jets: shuffle([heading, ...wrong]) };
}

function RbInstructions({ onStart, best }) {
  const steps = [
    ["Aircraft heading", "The GYRO card rotates so your heading sits at the top marker; the orange outline always points up."],
    ["Target station", "The RBI card is fixed north-up. Its yellow arrow points at the bearing FROM your aircraft TO the station."],
    ["Zone", "The station is the symbol at the centre of the zone layout. Your aircraft sits opposite the arrow: bearing + 180° gives its zone (1–8, clockwise from north)."],
    ["Two selections", "Pick the zone number AND the jet silhouette matching your flying direction. The answer submits when both are chosen."],
  ];
  const tips = [
    "Read the GYRO first — heading is whatever sits at the top of the card.",
    "The RBI arrow already includes north: just reverse it (+180°) for your zone.",
    "Jets can point in all eight directions — check diagonals carefully.",
    "Speed matters! Answer quickly but accurately. Correct answers highlight in green.",
  ];
  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "26px 20px 60px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: `linear-gradient(90deg, ${RB.warmDeep}, ${RB.warm})`, borderRadius: 16, padding: "24px 28px" }}>
        <div style={{ width: 66, height: 66, borderRadius: 16, background: RB.yellowSoft, display: "grid", placeItems: "center" }}>
          <svg width="34" height="34" viewBox="0 0 38 38"><circle cx="19" cy="19" r="17" fill={RB.accent} /><polygon points="19,8 24,24 19,20 14,24" fill="#fff" /></svg>
        </div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: RB.ink }}>Relative Bearing Indicator</div>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, color: RB.accent }}>Spatial Orientation &amp; Navigation Test</div>
        </div>
      </div>
      <h3 style={{ fontFamily: FONT, color: RB.ink, fontSize: 17, margin: "26px 0 10px" }}>How It Works</h3>
      {steps.map(([t, d], i) => (
        <div key={i} style={{ display: "flex", gap: 14, marginBottom: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: 9, background: RB.accent, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{i + 1}</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, color: RB.ink }}>{t}</div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: RB.sub, lineHeight: 1.6 }}>{d}</div>
          </div>
        </div>
      ))}
      <h3 style={{ fontFamily: FONT, color: RB.ink, fontSize: 17, margin: "22px 0 10px" }}>Tips</h3>
      {tips.map((t, i) => (
        <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius: 7, background: RB.accent, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{i + 1}</div>
          <div style={{ fontFamily: FONT, fontSize: 14, color: RB.sub, lineHeight: 1.65 }}>{t}</div>
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: RB.warm, border: `1px solid ${RB.warmDeep}`, borderRadius: 12, padding: "14px 18px", margin: "22px 0" }}>
        <span style={{ fontSize: 17 }}>⏱</span>
        <span style={{ fontFamily: FONT, fontSize: 14.5, color: RB.ink }}>
          Duration: 4 minutes | Answer as many questions correctly as possible!{best != null ? ` Best so far: ${best} correct.` : ""}
        </span>
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: RB.accent, color: "#3A2E00", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
        <div style={{ fontFamily: FONT, fontSize: 12, color: RB.sub, marginTop: 10 }}>Press ESC during the game to exit.</div>
      </div>
    </div>
  );
}

function RbGame({ onExit, onDone }) {
  const DURATION = 240;
  const [qNum, setQNum] = useState(1);
  const [qz, setQz] = useState(rbGenQ);
  const [selJ, setSelJ] = useState(null);
  const [selZ, setSelZ] = useState(null);
  const [fb, setFb] = useState(null);
  const stats = useRef({ ok: 0, bad: 0 });
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const doneRef = useRef(false);
  const lockRef = useRef(false);

  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) {
        if (!doneRef.current) { doneRef.current = true; onDone({ ok: stats.current.ok, bad: stats.current.bad }); }
        return;
      }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  useEffect(() => {
    const kd = (e) => { if (e.key === "Escape") { doneRef.current = true; onExit(); } };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);

  const evaluate = useCallback((jet, zone) => {
    if (jet == null || zone == null || lockRef.current) return;
    lockRef.current = true;
    const ok = jet === qz.heading && zone === qz.zone;
    if (ok) stats.current.ok++; else stats.current.bad++;
    setFb(ok ? "ok" : "bad");
    setTimeout(() => {
      if (doneRef.current) return;
      setFb(null); setSelJ(null); setSelZ(null);
      setQz(rbGenQ()); setQNum((n) => n + 1); lockRef.current = false;
    }, ok ? 450 : 1300);
  }, [qz]);

  const pickJet = (h) => { if (lockRef.current) return; setSelJ(h); evaluate(h, selZ); };
  const pickZone = (z) => { if (lockRef.current) return; setSelZ(z); evaluate(selJ, z); };

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");
  const fbColor = fb === "ok" ? RB.green : fb === "bad" ? RB.red : null;

  return (
    <div style={{ minHeight: "100vh", background: RB.page, paddingBottom: 40 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 18px" }}>
        <button onClick={() => { doneRef.current = true; onExit(); }}
          style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, background: "#333", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px" }}>
          ← Exit (ESC)
        </button>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 16, color: RB.ink }}>
          Question: {qNum} &nbsp;·&nbsp; Time: <span style={{ color: timeLeft < 30 ? RB.red : RB.ink }}>{mm}:{ss}</span>
        </div>
        <div style={{ width: 110 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ background: RB.cardBg, border: `2px solid ${RB.cardEdge}`, borderRadius: 12, padding: "14px 20px 8px", boxShadow: fbColor ? `0 0 0 4px ${fbColor}` : "0 3px 10px rgba(0,0,0,.25)", transition: "box-shadow .15s" }}>
          <div style={{ display: "flex", gap: 22 }}>
            <div style={{ textAlign: "center" }}>
              <RbGyro heading={qz.heading} />
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, color: "#4A4A4A", marginTop: 5 }}>GYRO</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <RbDial bearing={qz.bearing} />
              <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, color: "#4A4A4A", marginTop: 5 }}>RBI</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "stretch", marginTop: 28, flexWrap: "wrap" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 118px)", gridTemplateRows: "repeat(3, 108px)", placeItems: "center" }}>
          {RB_GRID.map((z, i) =>
            z === null ? (
              <svg key={i} width="68" height="68" viewBox="0 0 76 76" aria-label="station">
                <circle cx="38" cy="38" r="34" fill="none" stroke={RB.ink} strokeWidth="3.5" />
                <circle cx="38" cy="38" r="22" fill="none" stroke={RB.ink} strokeWidth="3" />
                <circle cx="38" cy="38" r="11" fill="none" stroke={RB.ink} strokeWidth="2.5" />
                <circle cx="38" cy="38" r="4" fill={RB.ink} />
              </svg>
            ) : (() => {
              let col = null;
              if (fb) {
                if (z === qz.zone) col = RB.green;
                else if (z === selZ) col = RB.red;
              } else if (selZ === z) col = RB.orange;
              return (
                <button key={i} onClick={() => pickZone(z)} aria-label={`zone ${z}`}
                  style={{
                    fontFamily: FONT, fontWeight: col === RB.green ? 700 : 500, fontSize: 46, lineHeight: 1,
                    color: col || RB.ink, background: "transparent", border: "none",
                    borderBottom: col ? `4px solid ${col}` : "4px solid transparent",
                    borderRadius: 0, padding: "4px 12px",
                  }}>{z}</button>
              );
            })()
          )}
        </div>
        <div style={{ width: 2, background: "#3A3A3A", margin: "10px 36px", alignSelf: "stretch" }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 140px)", gridTemplateRows: "repeat(2, 140px)", placeItems: "center", alignSelf: "center" }}>
          {qz.jets.map((h) => {
            let ring = null;
            if (fb) {
              if (h === qz.heading) ring = RB.green;
              else if (h === selJ) ring = RB.red;
            } else if (selJ === h) ring = RB.orange;
            return (
              <button key={h} onClick={() => pickJet(h)} aria-label={`aircraft heading ${h}`}
                style={{ background: "transparent", border: "none", padding: 0 }}>
                <RbJet rotation={h} ring={ring} />
              </button>
            );
          })}
        </div>
      </div>
      <div style={{ fontFamily: FONT, fontSize: 13, color: "#555", textAlign: "center", marginTop: 22 }}>
        Select the zone (left) and the flying direction (right) · correct {stats.current.ok} / wrong {stats.current.bad}
      </div>
    </div>
  );
}

function RbApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.ok); setScreen("results"); }, [onBest]);
  const total = res ? res.ok + res.bad : 0;
  return (
    <div style={{ minHeight: "100vh", background: "#F4F4F2" }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${RB.line}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: RB.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: RB.ink }}>Relative Bearing Indicator</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <RbInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <RbGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: RB.accent, textTransform: "uppercase" }}>Test complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: RB.ink, margin: "8px 0 2px" }}>{res.ok}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: RB.sub, marginBottom: 20 }}>correct answers in 4 minutes · {res.bad} wrong · {total ? Math.round((res.ok / total) * 100) : 0}% accuracy</div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: RB.accent, color: "#3A2E00", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: RB.ink, border: `1.5px solid ${RB.line}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 2 — CO-ORDINATION TEST (blue theme)
   ================================================================ */

const CO = {
  cream: "#FCFCF2", ink: "#2B2B2B", sub: "#5F6368",
  blue: "#3B9AE1", blueSoft: "#D6EAF8", iceA: "#D9E6F2", iceB: "#E7EBEF",
  black: "#000", ringDark: "#232B3F", plateEdge: "#4A6690",
  ball: "#E8503A", steel: "#7E97B8", line: "#E3E0D4",
};

const CO_PHASES = [
  { key: "p1", label: "PRACTICE 1", duration: 20, scored: false, startLabel: "Start Practice 1" },
  { key: "p2", label: "PRACTICE 2", duration: 20, scored: false, startLabel: "Start Practice 2" },
  { key: "main", label: "ASSESSMENT", duration: 180, scored: true, startLabel: "Start Assessment" },
];

function CoInstructions({ onStart, best }) {
  const controls = [
    ["🎮", "Joystick", "Use your joystick axes to tilt the plate with fine control."],
    ["⌨️", "Arrow Keys / WASD", "Keyboard fallback is supported when no joystick is detected."],
    ["⌨️", "ESC Key", "Exit the game and return to the instructions."],
  ];
  const tips = [
    "Use small, smooth corrections instead of large movements.",
    "Recover early when the ball starts drifting away from the center.",
    "Use the two practice runs to feel the plate's momentum before the scored run.",
  ];
  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "26px 20px 60px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: `linear-gradient(90deg, ${CO.iceA}, ${CO.iceB})`, borderRadius: 16, padding: "24px 28px" }}>
        <div style={{ width: 66, height: 66, borderRadius: 16, background: CO.blueSoft, display: "grid", placeItems: "center" }}>
          <svg width="34" height="34" viewBox="0 0 36 36" stroke={CO.blue} strokeWidth="3" strokeLinecap="round">
            <line x1="6" y1="10" x2="30" y2="10" /><circle cx="14" cy="10" r="3.5" fill={CO.blue} />
            <line x1="6" y1="18" x2="30" y2="18" /><circle cx="24" cy="18" r="3.5" fill={CO.blue} />
            <line x1="6" y1="26" x2="30" y2="26" /><circle cx="11" cy="26" r="3.5" fill={CO.blue} />
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: CO.ink }}>Co-Ordination Test</div>
          <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, color: CO.blue }}>Psychomotor Control Assessment</div>
        </div>
      </div>
      <h3 style={{ fontFamily: FONT, color: CO.ink, fontSize: 17, margin: "26px 0 8px" }}>About This Test</h3>
      <p style={{ fontFamily: FONT, color: CO.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
        Keep the ball as close to the center of the crosshair as possible while the plate responds to your joystick
        or keyboard input. The session includes two practice runs followed by the scored assessment.
      </p>
      <h3 style={{ fontFamily: FONT, color: CO.ink, fontSize: 17, margin: "24px 0 12px" }}>Controls</h3>
      {controls.map(([icon, t, d], i) => (
        <div key={i} style={{ display: "flex", gap: 14, marginBottom: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: CO.blueSoft, display: "grid", placeItems: "center", fontSize: 18, flexShrink: 0 }}>{icon}</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, color: CO.ink }}>{t}</div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: CO.sub, lineHeight: 1.6 }}>{d}</div>
          </div>
        </div>
      ))}
      <h3 style={{ fontFamily: FONT, color: CO.ink, fontSize: 17, margin: "22px 0 10px" }}>Tips</h3>
      {tips.map((t, i) => (
        <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius: 7, background: CO.blue, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{i + 1}</div>
          <div style={{ fontFamily: FONT, fontSize: 14, color: CO.sub, lineHeight: 1.65 }}>{t}</div>
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: CO.blueSoft, border: `1px solid ${CO.iceA}`, borderRadius: 12, padding: "14px 18px", margin: "22px 0" }}>
        <span style={{ fontSize: 17 }}>⏱</span>
        <span style={{ fontFamily: FONT, fontSize: 14.5, color: CO.ink }}>
          Format: 2 × 20-second practice runs, then a 3-minute scored assessment.{best != null ? ` Best score: ${best}.` : ""}
        </span>
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: CO.blue, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;BEGIN SESSION
        </button>
      </div>
    </div>
  );
}

function CoPreRun({ phaseIdx, joystick, onStart, onExit }) {
  const p = CO_PHASES[phaseIdx];
  return (
    <div style={{ minHeight: "80vh", background: "radial-gradient(circle at 50% 55%, #C9CDD4 0%, #B7BCC4 55%, #A9AEB7 100%)", position: "relative" }}>
      <button onClick={onExit}
        style={{ position: "absolute", top: 18, left: 18, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: "#333", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px" }}>
        ← Exit (ESC)
      </button>
      <div style={{ display: "grid", placeItems: "center", minHeight: "80vh", padding: 20 }}>
        <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 8px 30px rgba(0,0,0,.25)", padding: "34px 40px", maxWidth: 680 }}>
          <h2 style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: "#2C3E50", textAlign: "center", margin: "0 0 20px" }}>Co-Ordination Assessment</h2>
          {[
            ["Objective:", "Keep the ball as close to the center of the crosshairs as possible."],
            ["Controls:", "Use your joystick to tilt the plate. If no joystick is connected, use the Arrow Keys or WASD."],
            ["Format:", "Two 20-second practice runs followed immediately by the 3-minute official assessment."],
            ["Exit:", "Press ESC at any time to return to the instructions."],
          ].map(([b, t], i) => (
            <p key={i} style={{ fontFamily: FONT, fontSize: 15, color: "#3A3F44", lineHeight: 1.65, margin: "0 0 12px" }}>
              <strong>{b}</strong> {t}
            </p>
          ))}
          <div style={{ textAlign: "center", marginTop: 22 }}>
            <button onClick={onStart}
              style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, background: CO.blue, color: "#fff", border: "none", borderRadius: 8, padding: "13px 32px" }}>
              {p.startLabel}
            </button>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 16, left: 22, fontFamily: FONT, fontWeight: 600, fontSize: 14, color: "rgba(255,255,255,.75)" }}>
        {joystick ? `Joystick Detected: ${joystick}. Press ESC to exit.` : "No Joystick Detected. Using Keyboard (Arrows/WASD). Press ESC to exit."}
      </div>
    </div>
  );
}

function CoRun({ phaseIdx, onFinish, onExit, setJoyName }) {
  const p = CO_PHASES[phaseIdx];
  const canvasRef = useRef(null);
  const keys = useRef({});
  const doneRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState(p.duration);
  const [joy, setJoy] = useState(null);
  const stats = useRef({ distSum: 0, frames: 0, inCenter: 0 });

  useEffect(() => {
    const kd = (e) => {
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
      if (e.key === "Escape") { doneRef.current = true; onExit(); }
    };
    const ku = (e) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, [onExit]);

  useEffect(() => {
    const cv = canvasRef.current, ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
    const R_PLATE = Math.min(W, H) * 0.34, R_RING = R_PLATE * 1.32, CENTER_R = R_PLATE * 0.22;
    const s = { x: R_PLATE * 0.3, y: -R_PLATE * 0.35, vx: 0, vy: 0, dx: 0, dy: 0 };
    const endAt = performance.now() + p.duration * 1000;
    let raf, lastDist = 0;
    const loop = (t) => {
      if (doneRef.current) return;
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) {
        doneRef.current = true;
        const st = stats.current;
        const avgDist = st.frames ? st.distSum / st.frames : 0;
        onFinish({
          scored: p.scored,
          score: Math.max(0, Math.round((1 - avgDist / R_PLATE) * 100)),
          centerPct: st.frames ? Math.round((st.inCenter / st.frames) * 100) : 0,
        });
        return;
      }
      setTimeLeft(rem);
      let tx = 0, ty = 0, joyName = null;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && [...pads].find((g) => g && g.connected);
      if (pad) {
        joyName = pad.id.slice(0, 28);
        const dz = (v) => (Math.abs(v) < 0.12 ? 0 : v);
        tx = dz(pad.axes[0] || 0); ty = dz(pad.axes[1] || 0);
      } else {
        const k = keys.current;
        if (k["arrowleft"] || k["a"]) tx -= 1;
        if (k["arrowright"] || k["d"]) tx += 1;
        if (k["arrowup"] || k["w"]) ty -= 1;
        if (k["arrowdown"] || k["s"]) ty += 1;
      }
      setJoy((j) => (j === joyName ? j : joyName));
      setJoyName(joyName);
      if (t - lastDist > 900) { s.dx = (Math.random() - 0.5) * 0.28; s.dy = (Math.random() - 0.5) * 0.28; lastDist = t; }
      const th = 0.38;
      s.vx += tx * th + s.dx; s.vy += ty * th + s.dy;
      s.vx *= 0.965; s.vy *= 0.965;
      s.x += s.vx; s.y += s.vy;
      const d = Math.hypot(s.x, s.y);
      if (d > R_PLATE - 16) {
        const nx = s.x / d, ny = s.y / d, dot = s.vx * nx + s.vy * ny;
        s.vx -= 1.6 * dot * nx; s.vy -= 1.6 * dot * ny;
        s.x = nx * (R_PLATE - 17); s.y = ny * (R_PLATE - 17);
      }
      stats.current.frames++;
      stats.current.distSum += Math.min(d, R_PLATE);
      if (d < CENTER_R) stats.current.inCenter++;
      ctx.fillStyle = CO.black; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = CO.ringDark;
      ctx.beginPath(); ctx.arc(cx, cy, R_RING, 0, Math.PI * 2); ctx.fill();
      const px = cx + tx * 7, py = cy + ty * 7;
      const grad = ctx.createRadialGradient(px - R_PLATE * 0.3, py - R_PLATE * 0.3, R_PLATE * 0.2, px, py, R_PLATE);
      grad.addColorStop(0, "#6584B3"); grad.addColorStop(1, CO.plateEdge);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(px, py, R_PLATE, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 9; ctx.lineCap = "round";
      const xr = 16;
      ctx.beginPath();
      ctx.moveTo(cx - xr, cy - xr); ctx.lineTo(cx + xr, cy + xr);
      ctx.moveTo(cx + xr, cy - xr); ctx.lineTo(cx - xr, cy + xr);
      ctx.stroke();
      const bx = cx + s.x, by = cy + s.y, br = 20;
      ctx.fillStyle = "rgba(0,0,0,.30)";
      ctx.beginPath(); ctx.ellipse(bx + 7, by + 9, br * 0.95, br * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      const bg = ctx.createRadialGradient(bx - 7, by - 8, 3, bx, by, br);
      bg.addColorStop(0, "#FF8A6E"); bg.addColorStop(0.55, CO.ball); bg.addColorStop(1, "#B93520");
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.75)";
      ctx.beginPath(); ctx.ellipse(bx - 7, by - 9, 5.5, 3.6, -0.6, 0, Math.PI * 2); ctx.fill();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");

  return (
    <div style={{ minHeight: "100vh", background: CO.black, position: "relative", overflow: "hidden" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 16, left: 16, zIndex: 2, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: "#2A2A2A", color: "#fff", border: "1px solid #4A4A4A", borderRadius: 10, padding: "9px 16px" }}>
        ← Exit (ESC)
      </button>
      <div style={{ position: "absolute", top: 20, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 28, color: CO.steel, pointerEvents: "none" }}>
        {p.label} | Time: {mm}:{ss}
      </div>
      <canvas ref={canvasRef} width={1100} height={700} style={{ width: "100%", height: "88vh", display: "block", objectFit: "contain" }} />
      <div style={{ position: "absolute", bottom: 14, left: 22, fontFamily: FONT, fontWeight: 600, fontSize: 14, color: "rgba(255,255,255,.85)" }}>
        {joy ? `Joystick Detected: ${joy}. Press ESC to exit.` : "No Joystick Detected. Using Keyboard (Arrows/WASD). Press ESC to exit."}
      </div>
    </div>
  );
}

function CoApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [practice, setPractice] = useState([]);
  const [res, setRes] = useState(null);
  const [joyName, setJoyName] = useState(null);

  const startSession = () => { setPhaseIdx(0); setPractice([]); setScreen("pre"); };
  const backToInstructions = useCallback(() => setScreen("instructions"), []);

  const handleFinish = useCallback((r) => {
    if (r.scored) { setRes(r); onBest(r.score); setScreen("results"); }
    else { setPractice((p) => [...p, r]); setPhaseIdx((i) => i + 1); setScreen("pre"); }
  }, [onBest]);

  return (
    <div style={{ minHeight: "100vh", background: CO.cream }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${CO.line}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: CO.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: CO.ink }}>Co-Ordination Test</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <CoInstructions onStart={startSession} best={best} />}
      {screen === "pre" && <CoPreRun phaseIdx={phaseIdx} joystick={joyName} onStart={() => setScreen("run")} onExit={backToInstructions} />}
      {screen === "run" && <CoRun phaseIdx={phaseIdx} onFinish={handleFinish} onExit={backToInstructions} setJoyName={setJoyName} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: CO.blue, textTransform: "uppercase" }}>Assessment complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: CO.ink, margin: "8px 0 2px" }}>{res.score}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: CO.sub, marginBottom: 8 }}>proximity score · {res.centerPct}% of time in the centre zone</div>
            {practice.length > 0 && (
              <div style={{ fontFamily: FONT, fontSize: 13, color: CO.sub, marginBottom: 20 }}>
                Practice runs (unscored): {practice.map((pr, i) => `P${i + 1} ${pr.score}`).join(" · ")}
              </div>
            )}
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={startSession} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: CO.blue, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ RUN AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: CO.ink, border: `1.5px solid ${CO.line}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 3 — MULTITASKING (purple theme)
   ================================================================ */

const MU = {
  cream: "#FBFBEF", card: "#FFFFFF", ink: "#2B2B2B", sub: "#5F6368",
  purple: "#A83DBF", purpleSoft: "#F3DDF7", purpleEdge: "#E5C7EC",
  heroA: "#E9C6EF", heroB: "#DCC8EC",
  navy: "#16395C", sky: "#D8EAF6", laneGray: "#8A8F94", green: "#2E9E5B", red: "#D64545",
};

const MU_LANES = 5;

function muGenMath() {
  const n = rnd(3, 4);
  const terms = Array.from({ length: n }, () => rnd(2, 15) * (Math.random() < 0.35 ? -1 : 1));
  const truth = terms.reduce((a, b) => a + b, 0);
  const correct = Math.random() < 0.5;
  const shown = correct ? truth : truth + pick([-3, -2, -1, 1, 2, 3]);
  const text = terms.map((t, i) => (i === 0 ? `${t}` : t >= 0 ? ` + ${t}` : ` - ${Math.abs(t)}`)).join("") + ` = ${shown}`;
  return { text, correct };
}
const MU_ICONS = [
  { k: "ring", color: "#B565C9" }, { k: "square", color: "#F2D24B" },
  { k: "arrow", color: "#E8783A" }, { k: "hex", color: "#D64545" },
  { k: "tri", color: "#54B4E8" }, { k: "gear", color: "#8A8F94" },
  { k: "star", color: "#7FBF4D" }, { k: "diamond", color: "#E86AA6" },
  { k: "plus", color: "#3FBFAE" }, { k: "moon", color: "#8F7BE8" },
];
function muGenPattern() {
  const dup = Math.random() < 0.5;
  const chosen = shuffle(MU_ICONS).slice(0, dup ? 6 : 7);
  let row = [...chosen];
  if (dup) row.push(pick(chosen));
  return { row: shuffle(row), dup };
}
function MuIcon({ k, color, size = 28 }) {
  const common = { width: size, height: size, viewBox: "0 0 30 30" };
  switch (k) {
    case "ring": return <svg {...common}><circle cx="15" cy="15" r="10" fill="none" stroke={color} strokeWidth="6" /></svg>;
    case "square": return <svg {...common}><rect x="5" y="5" width="20" height="20" rx="2" fill={color} /></svg>;
    case "arrow": return <svg {...common}><path d="M3,15 L18,15 M12,7 L20,15 L12,23" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case "hex": return <svg {...common}><polygon points="15,3 25,9 25,21 15,27 5,21 5,9" fill={color} /></svg>;
    case "tri": return <svg {...common}><polygon points="15,5 27,25 3,25" fill={color} /></svg>;
    case "gear": return <svg {...common}><circle cx="15" cy="15" r="7" fill={color} /><g stroke={color} strokeWidth="4">{[0,45,90,135].map(a=><line key={a} x1="15" y1="2" x2="15" y2="28" transform={`rotate(${a} 15 15)`} />)}</g><circle cx="15" cy="15" r="3.5" fill="#fff" /></svg>;
    case "star": return <svg {...common}><polygon points="15,2 18.7,10.8 28.3,11.5 21,17.7 23.2,27 15,22 6.8,27 9,17.7 1.7,11.5 11.3,10.8" fill={color} /></svg>;
    case "diamond": return <svg {...common}><polygon points="15,3 27,15 15,27 3,15" fill={color} /></svg>;
    case "plus": return <svg {...common}><path d="M15,4 L15,26 M4,15 L26,15" stroke={color} strokeWidth="7" strokeLinecap="round" /></svg>;
    default: return <svg {...common}><path d="M22,15 A9,9 0 1 1 12,5 A7.5,7.5 0 0 0 22,15 Z" fill={color} /></svg>;
  }
}
function MuPlane({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="-26 -26 52 52">
      <path d="M0,-24 C2,-18 2.4,-14 2.4,-8 L24,4 L24,9 L2.6,4 L2.4,12 L9,18 L9,22 L0,19 L-9,22 L-9,18 L-2.4,12 L-2.6,4 L-24,9 L-24,4 L-2.4,-8 C-2.4,-14 -2,-18 0,-24 Z" fill="#111" />
    </svg>
  );
}

function MuInstructions({ onStart, best }) {
  const controls = [
    ["✓ / ✗ Buttons", "Math: correct or incorrect"],
    ["1× / 2× Buttons", "Pattern: unique or duplicate"],
    ["← → Arrow Keys", "Move plane to dodge obstacles"],
    ["ESC", "Exit game"],
  ];
  const tips = [
    "Glance between all three tasks regularly.",
    "Prioritise the plane — it needs constant attention.",
    "Speed and accuracy both matter equally.",
  ];
  const card = { background: MU.card, border: `1.5px solid ${MU.purpleEdge}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 };
  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "0 20px 60px" }}>
      <div style={{ background: `linear-gradient(90deg, ${MU.heroA}, ${MU.heroB})`, borderRadius: "0 0 14px 14px", padding: "18px 26px 24px", textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: MU.ink }}>Multitasking</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: "#4A4A55" }}>Multi-Task Management Test</div>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: MU.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
        <p style={{ fontFamily: FONT, color: MU.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Manage three simultaneous tasks: verify math equations, check for duplicate patterns, and steer your plane
          to dodge oncoming obstacles. Every dodge flashes green (+2); every collision flashes red (−5).
          You have 2 minutes.{best != null ? ` Best score: ${best}.` : ""}
        </p>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: MU.ink, fontSize: 17, margin: "0 0 12px" }}>Controls</h3>
        {controls.map(([b, d], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
            <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13.5, color: MU.purple, background: MU.purpleSoft, borderRadius: 8, padding: "6px 13px", whiteSpace: "nowrap" }}>{b}</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: MU.ink }}>{d}</span>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: MU.ink, fontSize: 17, margin: "0 0 10px" }}>Tips</h3>
        {tips.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ color: MU.purple, fontSize: 17, lineHeight: 1 }}>•</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: MU.sub, lineHeight: 1.6 }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: MU.purple, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
      </div>
    </div>
  );
}

function MuGame({ onExit, onDone }) {
  const DURATION = 120;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const addScore = (n) => { scoreRef.current = Math.max(0, scoreRef.current + n); setScore(scoreRef.current); };
  const [math, setMath] = useState(muGenMath);
  const [pat, setPat] = useState(muGenPattern);
  const [mathFb, setMathFb] = useState(null);
  const [patFb, setPatFb] = useState(null);
  const [planeLane, setPlaneLane] = useState(2);
  const planeRef = useRef(2);
  useEffect(() => { planeRef.current = planeLane; }, [planeLane]);
  const [obs, setObs] = useState([]);
  const obsRef = useRef([]);
  const [skyFb, setSkyFb] = useState(null);
  const skyFbTimer = useRef(null);
  const flashSky = (kind) => {
    setSkyFb(kind);
    clearTimeout(skyFbTimer.current);
    skyFbTimer.current = setTimeout(() => setSkyFb(null), 260);
  };
  const stats = useRef({ mathOK: 0, mathBad: 0, patOK: 0, patBad: 0, dodged: 0, hits: 0 });
  const doneRef = useRef(false);

  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) {
        if (!doneRef.current) {
          doneRef.current = true;
          const s = stats.current;
          onDone({ score: scoreRef.current, mathOK: s.mathOK, mathBad: s.mathBad, patOK: s.patOK, patBad: s.patBad, dodged: s.dodged, hits: s.hits });
        }
        return;
      }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  useEffect(() => {
    const EMOJIS = ["🌪️", "⚡", "☁️", "🛩️", "🎈"];
    let raf, id = 0, nextSpawn = performance.now() + 1200;
    const PLANE_TOP = 78, PLANE_BOT = 95;
    const loop = () => {
      if (doneRef.current) return;
      const now = performance.now();
      if (now >= nextSpawn) {
        obsRef.current.push({ id: id++, lane: rnd(0, MU_LANES - 1), y: -10, emoji: pick(EMOJIS), resolved: false });
        nextSpawn = now + rnd(1300, 2100);
      }
      for (const o of obsRef.current) {
        o.y += 0.55;
        if (!o.resolved && o.y >= PLANE_TOP && o.y <= PLANE_BOT && o.lane === planeRef.current) {
          o.resolved = true; o.hit = true;
          stats.current.hits++; addScore(-5); flashSky("bad");
        }
        if (!o.resolved && o.y > PLANE_BOT) {
          o.resolved = true;
          stats.current.dodged++; addScore(2); flashSky("ok");
        }
      }
      obsRef.current = obsRef.current.filter((o) => o.y < 108 && !o.hit);
      setObs([...obsRef.current]);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const kd = (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); setPlaneLane((l) => Math.max(0, l - 1)); }
      if (e.key === "ArrowRight") { e.preventDefault(); setPlaneLane((l) => Math.min(MU_LANES - 1, l + 1)); }
      if (e.key === "Escape") { doneRef.current = true; onExit(); }
    };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);

  const answerMath = (saysCorrect) => {
    const ok = saysCorrect === math.correct;
    if (ok) { stats.current.mathOK++; addScore(10); } else { stats.current.mathBad++; addScore(-5); }
    setMathFb(ok ? "ok" : "bad"); setTimeout(() => setMathFb(null), 220);
    setMath(muGenMath());
  };
  const answerPat = (saysDup) => {
    const ok = saysDup === pat.dup;
    if (ok) { stats.current.patOK++; addScore(10); } else { stats.current.patBad++; addScore(-5); }
    setPatFb(ok ? "ok" : "bad"); setTimeout(() => setPatFb(null), 220);
    setPat(muGenPattern());
  };

  const navyBtn = { fontFamily: FONT, fontWeight: 700, fontSize: 18, background: MU.navy, color: "#fff", border: "none", borderRadius: 6, padding: "11px 28px" };
  const panel = (fb) => ({ background: MU.card, border: `1.5px solid ${fb === "ok" ? MU.green : fb === "bad" ? MU.red : "#EAEADD"}`, borderRadius: 10, boxShadow: "0 1px 5px rgba(0,0,0,.06)", padding: "14px 18px", marginBottom: 12, transition: "border-color .12s" });
  const laneW = 100 / MU_LANES;

  return (
    <div style={{ minHeight: "100vh", background: MU.cream, padding: "14px 12px 40px" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, fontFamily: FONT, fontWeight: 700, fontSize: 16, color: MU.ink }}>
          <span>Time: {Math.ceil(timeLeft)}s</span>
          <span>Score: {score}</span>
          <button onClick={() => { doneRef.current = true; onExit(); }}
            style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13.5, background: MU.purple, color: "#fff", border: "none", borderRadius: 20, padding: "8px 16px" }}>
            ⇥ Exit (ESC)
          </button>
        </div>
        <div style={panel(mathFb)}>
          <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 600, fontSize: 24, color: MU.ink, textAlign: "center", letterSpacing: 2 }}>{math.text}</div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 12 }}>
            <button style={navyBtn} onClick={() => answerMath(true)} aria-label="equation correct">✓</button>
            <button style={navyBtn} onClick={() => answerMath(false)} aria-label="equation incorrect">✗</button>
          </div>
        </div>
        <div style={panel(patFb)}>
          <div style={{ display: "flex", gap: 13, justifyContent: "center", alignItems: "center", minHeight: 30 }}>
            {pat.row.map((ic, i) => <MuIcon key={i} k={ic.k} color={ic.color} />)}
          </div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 12 }}>
            <button style={navyBtn} onClick={() => answerPat(false)} aria-label="all icons unique">1X</button>
            <button style={navyBtn} onClick={() => answerPat(true)} aria-label="a duplicate exists">2X</button>
          </div>
        </div>
        <div style={{ background: MU.card, border: `2px solid ${skyFb === "ok" ? MU.green : skyFb === "bad" ? MU.red : "#EAEADD"}`, borderRadius: 10, boxShadow: skyFb ? `0 0 10px ${skyFb === "ok" ? "rgba(46,158,91,.5)" : "rgba(214,69,69,.5)"}` : "0 1px 5px rgba(0,0,0,.06)", padding: 10, transition: "border-color .1s, box-shadow .1s" }}>
          <div style={{ position: "relative", background: MU.sky, borderRadius: 6, height: 260, overflow: "hidden" }}>
            {skyFb && <div style={{ position: "absolute", inset: 0, background: skyFb === "ok" ? "rgba(46,158,91,.16)" : "rgba(214,69,69,.22)", pointerEvents: "none", zIndex: 2 }} />}
            {obs.map((o) => (
              <span key={o.id} style={{ position: "absolute", top: `${o.y}%`, left: `${o.lane * laneW + laneW / 2}%`, transform: "translateX(-50%)", fontSize: 28, zIndex: 1 }}>{o.emoji}</span>
            ))}
            <div style={{ position: "absolute", bottom: 8, zIndex: 1, left: `${planeLane * laneW + laneW / 2}%`, transform: "translateX(-50%)", transition: "left .15s ease-out" }}>
              <MuPlane />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {Array.from({ length: MU_LANES }, (_, i) => (
              <div key={i} style={{ flex: 1, height: 24, borderRadius: 4, background: i === planeLane ? MU.navy : MU.laneGray, transition: "background .15s" }} />
            ))}
          </div>
        </div>
        <div style={{ fontFamily: FONT, fontSize: 12, color: MU.sub, textAlign: "center", marginTop: 10 }}>
          ← → dodge obstacles · avoided +2 (green) · hit −5 (red) · math and pattern +10 / −5
        </div>
      </div>
    </div>
  );
}

function MuApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.score); setScreen("results"); }, [onBest]);
  return (
    <div style={{ minHeight: "100vh", background: MU.cream }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #EAEADD", padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: MU.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: MU.ink }}>Multitasking</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <MuInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <MuGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 620, margin: "50px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", border: `1.5px solid ${MU.purpleEdge}`, borderRadius: 16, padding: "36px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: MU.purple, textTransform: "uppercase" }}>Test complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: MU.ink, margin: "8px 0 2px" }}>{res.score}</div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: MU.sub, marginBottom: 20 }}>
              Math {res.mathOK}✓/{res.mathBad}✗ · Pattern {res.patOK}✓/{res.patBad}✗ · Obstacles {res.dodged} dodged, {res.hits} hit
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: MU.purple, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: MU.ink, border: `1.5px solid ${MU.purpleEdge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 4 — MOVING DOTS (teal theme, adaptive)
   ================================================================ */

const DT = {
  cream: "#FDFDF3", card: "#FFFFFF", ink: "#2B2B2B", sub: "#5F6368",
  teal: "#14A796", tealDark: "#0E7C70", tealSoft: "#DFF3F0",
  heroA: "#CDEBE6", heroB: "#E2F4F0", edge: "#CBE7E2",
  page: "#EFF1F3", circle: "#2B2B2B", green: "#2E9E5B", red: "#D64545",
};

function DtInstructions({ onStart, best }) {
  const tips = [
    "Track the dots systematically — scan in a circle.",
    "Some dots may stutter briefly — keep tracking.",
    "Difficulty increases as you get more correct.",
  ];
  const card = { background: DT.card, border: `1.5px solid ${DT.edge}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 };
  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "20px 20px 60px" }}>
      <div style={{ background: `linear-gradient(120deg, ${DT.heroA}, ${DT.heroB})`, borderRadius: 16, padding: "30px 26px", textAlign: "center", marginBottom: 24 }}>
        <svg width="52" height="44" viewBox="0 0 52 44" aria-hidden="true">
          <circle cx="16" cy="22" r="7" fill={DT.teal} />
          <circle cx="34" cy="12" r="10" fill={DT.teal} />
          <circle cx="33" cy="32" r="5" fill={DT.teal} />
        </svg>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: DT.ink, marginTop: 8 }}>Moving Dots</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: "#41625C" }}>Monitoring Ability Test</div>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: DT.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
        <p style={{ fontFamily: FONT, color: DT.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Watch white dots moving inside a circular display. Count them accurately and select the correct number.
          Difficulty adapts to your performance. You have 4 minutes.{best != null ? ` Best so far: ${best} correct.` : ""}
        </p>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: DT.ink, fontSize: 17, margin: "0 0 12px" }}>Controls</h3>
        {[["Number Buttons", "Click to submit your dot count"], ["ESC", "Exit game"]].map(([b, d], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
            <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13.5, color: DT.tealDark, background: DT.tealSoft, borderRadius: 8, padding: "6px 13px", whiteSpace: "nowrap" }}>{b}</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: DT.ink }}>{d}</span>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: DT.ink, fontSize: 17, margin: "0 0 10px" }}>Tips</h3>
        {tips.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ color: DT.teal, fontSize: 17, lineHeight: 1 }}>•</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: DT.sub, lineHeight: 1.6 }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: DT.teal, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
        <div style={{ fontFamily: FONT, fontSize: 12, color: DT.sub, marginTop: 10 }}>Press ESC during the game to exit.</div>
      </div>
    </div>
  );
}

function DtGame({ onExit, onDone }) {
  const DURATION = 240;
  const canvasRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [attempted, setAttempted] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [options, setOptions] = useState([]);
  const [fb, setFb] = useState(null);
  const level = useRef(0);            // adaptive: dots = 4 + level
  const answer = useRef(0);
  const dots = useRef([]);
  const doneRef = useRef(false);
  const statsRef = useRef({ ok: 0, tries: 0 });

  const newRound = useCallback(() => {
    const n = Math.min(4 + level.current, 12);
    answer.current = n;
    dots.current = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, d = Math.random() * 120;
      return {
        x: Math.cos(a) * d, y: Math.sin(a) * d,
        vx: (Math.random() - 0.5) * 5.6, vy: (Math.random() - 0.5) * 5.6,
        stutterAt: performance.now() + rnd(1500, 5000), frozenUntil: 0,
      };
    });
    const lo = Math.max(1, n - rnd(0, 4));
    setOptions(Array.from({ length: 5 }, (_, i) => lo + i));
  }, []);

  useEffect(() => { newRound(); }, [newRound]);

  useEffect(() => {
    const kd = (e) => { if (e.key === "Escape") { doneRef.current = true; onExit(); } };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);

  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    const cv = canvasRef.current, ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 8;
    let raf;
    const loop = () => {
      if (doneRef.current) return;
      const now = performance.now();
      const rem = (endAt - now) / 1000;
      if (rem <= 0) {
        doneRef.current = true;
        onDone({ ok: statsRef.current.ok, tries: statsRef.current.tries });
        return;
      }
      setTimeLeft(rem);
      for (const d of dots.current) {
        if (now > d.stutterAt && now > d.frozenUntil) {   // brief stutter
          d.frozenUntil = now + rnd(180, 320);
          d.stutterAt = now + rnd(2000, 6000);
        }
        if (now < d.frozenUntil) continue;
        d.x += d.vx; d.y += d.vy;
        const dist = Math.hypot(d.x, d.y);
        if (dist > R - 12) {
          const nx = d.x / dist, ny = d.y / dist;
          const dot = d.vx * nx + d.vy * ny;
          d.vx -= 2 * dot * nx; d.vy -= 2 * dot * ny;
          d.x = nx * (R - 13); d.y = ny * (R - 13);
        }
      }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = DT.circle;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      for (const d of dots.current) { ctx.beginPath(); ctx.arc(cx + d.x, cy + d.y, 10, 0, Math.PI * 2); ctx.fill(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const submit = (n) => {
    if (doneRef.current) return;
    statsRef.current.tries++;
    setAttempted((a) => a + 1);
    const ok = n === answer.current;
    if (ok) { statsRef.current.ok++; setCorrect((c) => c + 1); level.current = Math.min(level.current + 1, 8); }
    else level.current = Math.max(level.current - 1, 0);
    setFb(ok ? "ok" : "bad");
    setTimeout(() => setFb(null), 240);
    newRound();
  };

  const mm = Math.floor(timeLeft / 60);
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");

  return (
    <div style={{ minHeight: "100vh", background: DT.page, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 16, right: 16, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: DT.teal, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>
        ⇥ Exit (ESC)
      </button>
      <div style={{ maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
        <h2 style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: DT.ink, margin: "8px 0 14px" }}>Moving Dots Assessment</h2>
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", border: `2px solid ${fb === "ok" ? DT.green : fb === "bad" ? DT.red : "#D9DDE1"}`, borderRadius: 8, padding: "12px 20px", fontFamily: FONT, fontWeight: 600, fontSize: 16, color: DT.ink, transition: "border-color .12s" }}>
          <span>Time: {mm}:{ss}</span>
          <span>Score: {correct} / {attempted}</span>
        </div>
        <canvas ref={canvasRef} width={420} height={420} style={{ maxWidth: "100%", marginTop: 18 }} />
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 6, flexWrap: "wrap" }}>
          {options.map((n) => (
            <button key={n} onClick={() => submit(n)}
              style={{ fontFamily: FONT, fontWeight: 600, fontSize: 19, minWidth: 64, padding: "12px 0", background: "#F2F4F6", color: DT.ink, border: "1px solid #D9DDE1", borderRadius: 8 }}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DtApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.ok); setScreen("results"); }, [onBest]);
  return (
    <div style={{ minHeight: "100vh", background: DT.cream }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${DT.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: DT.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: DT.ink }}>Moving Dots</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <DtInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <DtGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: DT.teal, textTransform: "uppercase" }}>Test complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: DT.ink, margin: "8px 0 2px" }}>{res.ok}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: DT.sub, marginBottom: 20 }}>
              correct in 4 minutes · {res.tries} attempted · {res.tries ? Math.round((res.ok / res.tries) * 100) : 0}% accuracy
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: DT.teal, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: DT.ink, border: `1.5px solid ${DT.edge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 5 — REACTION RATE (orange theme, go/no-go)
   ================================================================ */

const RR = {
  cream: "#FDFDF3", card: "#FFFFFF", ink: "#2B2B2B", sub: "#5F6368",
  orange: "#F59B0A", orangeSoft: "#FDEBD0", heroA: "#FBDDB4", heroB: "#FCE9DC",
  edge: "#F5D9A8", box: "#E8E8E8", boxEdge: "#D2D2D2",
  green: "#2E9E5B", red: "#D64545",
};

const RR_SHAPES = ["circle", "square", "triangle", "hexagon", "star", "diamond", "plus", "pentagon"];
const RR_COLORS = ["#222222", "#222222", "#222222", "#38538A", "#7A3D8A", "#2E7D52"]; // mostly black, sometimes colored — color is a distractor

function RrShape({ shape, color, size = 90 }) {
  const common = { width: size, height: size, viewBox: "0 0 100 100" };
  switch (shape) {
    case "circle": return <svg {...common}><circle cx="50" cy="50" r="34" fill={color} /></svg>;
    case "square": return <svg {...common}><rect x="20" y="20" width="60" height="60" fill={color} /></svg>;
    case "triangle": return <svg {...common}><polygon points="50,14 88,84 12,84" fill={color} /></svg>;
    case "hexagon": return <svg {...common}><polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill={color} /></svg>;
    case "star": return <svg {...common}><polygon points="50,8 61,38 94,39 68,60 76,92 50,73 24,92 32,60 6,39 39,38" fill={color} /></svg>;
    case "diamond": return <svg {...common}><polygon points="50,10 90,50 50,90 10,50" fill={color} /></svg>;
    case "plus": return <svg {...common}><path d="M50,12 L50,88 M12,50 L88,50" stroke={color} strokeWidth="24" strokeLinecap="round" /></svg>;
    default: return <svg {...common}><polygon points="50,8 90,40 74,88 26,88 10,40" fill={color} /></svg>;
  }
}

function rrGenPair() {
  const a = pick(RR_SHAPES);
  const same = Math.random() < 0.4;
  let b = a;
  if (!same) { do { b = pick(RR_SHAPES); } while (b === a); }
  return { a, b, ca: pick(RR_COLORS), cb: pick(RR_COLORS), same, at: performance.now(), answered: false };
}

function RrInstructions({ onStart, best }) {
  const tips = [
    "Focus on shape type, not color.",
    "Stay calm — hasty clicks on mismatches reduce your score.",
    "This test also measures impulse control.",
  ];
  const card = { background: RR.card, border: `1.5px solid ${RR.edge}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 };
  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "20px 20px 60px" }}>
      <div style={{ background: `linear-gradient(120deg, ${RR.heroA}, ${RR.heroB})`, borderRadius: 16, padding: "26px", textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: RR.ink }}>Reaction Rate</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: "#6B5A3E" }}>Impulse Control &amp; Processing Speed Test</div>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: RR.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
        <p style={{ fontFamily: FONT, color: RR.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Two shapes appear side by side. Press SPACEBAR or click EQUAL only when BOTH shapes are identical.
          React quickly and accurately — you have 3 minutes.{best != null ? ` Best score: ${best}.` : ""}
        </p>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: RR.ink, fontSize: 17, margin: "0 0 12px" }}>Controls</h3>
        {[["Spacebar / Click", "Mark shapes as EQUAL"], ["ESC", "Exit game"]].map(([b, d], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
            <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13.5, color: RR.orange, background: RR.orangeSoft, borderRadius: 8, padding: "6px 13px", whiteSpace: "nowrap" }}>{b}</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: RR.ink }}>{d}</span>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: RR.ink, fontSize: 17, margin: "0 0 10px" }}>Tips</h3>
        {tips.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ color: RR.orange, fontSize: 17, lineHeight: 1 }}>•</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: RR.sub, lineHeight: 1.6 }}>{t}</span>
          </div>
        ))}
      </div>
      <button onClick={onStart}
        style={{ display: "block", width: "100%", fontFamily: FONT, fontWeight: 700, fontSize: 17, letterSpacing: 3, background: RR.orange, color: "#fff", border: "none", borderRadius: 12, padding: "16px 0" }}>
        START GAME
      </button>
      <div style={{ fontFamily: FONT, fontSize: 12, color: RR.sub, marginTop: 10, textAlign: "center" }}>Press ESC during the game to exit.</div>
    </div>
  );
}

function RrGame({ onExit, onDone }) {
  const DURATION = 180;
  const PAIR_MS = 1700;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [pair, setPair] = useState(rrGenPair);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState(null);
  const pairRef = useRef(pair);
  useEffect(() => { pairRef.current = pair; }, [pair]);
  const stats = useRef({ hits: 0, falseAlarms: 0, missed: 0, rts: [] });
  const scoreRef = useRef(0);
  const doneRef = useRef(false);

  const setScoreSafe = (n) => { scoreRef.current = Math.max(0, scoreRef.current + n); setScore(scoreRef.current); };

  const press = useCallback(() => {
    const p = pairRef.current;
    if (doneRef.current || p.answered) return;
    p.answered = true;
    if (p.same) {
      stats.current.hits++;
      stats.current.rts.push(Math.round(performance.now() - p.at));
      setScoreSafe(1); setFb("ok");
    } else {
      stats.current.falseAlarms++;
      setScoreSafe(-1); setFb("bad");
    }
    setTimeout(() => setFb(null), 220);
  }, []);

  useEffect(() => {
    const kd = (e) => {
      if (e.key === "Escape") { doneRef.current = true; onExit(); }
      if (e.key === " " || e.code === "Space") { e.preventDefault(); press(); }
    };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit, press]);

  /* pair auto-advance */
  useEffect(() => {
    const iv = setInterval(() => {
      if (doneRef.current) return;
      const p = pairRef.current;
      if (p.same && !p.answered) stats.current.missed++;
      setPair(rrGenPair());
    }, PAIR_MS);
    return () => clearInterval(iv);
  }, []);

  /* clock */
  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) {
        if (!doneRef.current) {
          doneRef.current = true;
          const s = stats.current;
          const avg = s.rts.length ? Math.round(s.rts.reduce((a, b) => a + b, 0) / s.rts.length) : 0;
          onDone({ score: scoreRef.current, hits: s.hits, falseAlarms: s.falseAlarms, missed: s.missed, avg });
        }
        return;
      }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");
  const boxStyle = {
    width: 240, height: 240, background: RR.box, border: `1px solid ${RR.boxEdge}`,
    borderRadius: 16, display: "grid", placeItems: "center",
  };

  return (
    <div style={{ minHeight: "100vh", background: RR.cream, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, right: 14, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: RR.orange, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>
        ⇥ Exit (ESC)
      </button>
      <div style={{ maxWidth: 640, margin: "40px auto 0", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff", border: `2px solid ${fb === "ok" ? RR.green : fb === "bad" ? RR.red : "#E4E4DC"}`, borderRadius: 8, padding: "13px 22px", fontFamily: FONT, fontWeight: 700, fontSize: 19, color: RR.ink, transition: "border-color .12s" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="none" stroke={RR.green} strokeWidth="1.6" /><line x1="10" y1="10" x2="10" y2="4.5" stroke={RR.green} strokeWidth="1.6" /><line x1="10" y1="10" x2="5.8" y2="10" stroke={RR.green} strokeWidth="1.6" /></svg>
            {mm}:{ss}
          </span>
          <span>Score:<span style={{ color: RR.green }}>{score}</span></span>
        </div>
        <div style={{ display: "flex", gap: 60, justifyContent: "center", marginTop: 40, flexWrap: "wrap" }}>
          <div style={boxStyle}><RrShape shape={pair.a} color={pair.ca} /></div>
          <div style={boxStyle}><RrShape shape={pair.b} color={pair.cb} /></div>
        </div>
        <button onClick={press}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, letterSpacing: 6, background: RR.box, color: RR.ink, border: `1px solid ${RR.boxEdge}`, borderRadius: 12, padding: "18px 90px", marginTop: 50, boxShadow: "0 3px 0 #C9C9C9" }}>
          EQUAL
        </button>
      </div>
    </div>
  );
}

function RrApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.score); setScreen("results"); }, [onBest]);
  return (
    <div style={{ minHeight: "100vh", background: RR.cream }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${RR.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: RR.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: RR.ink }}>Reaction Rate</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <RrInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <RrGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 620, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: RR.orange, textTransform: "uppercase" }}>Test complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: RR.ink, margin: "8px 0 2px" }}>{res.score}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: RR.sub, marginBottom: 20 }}>
              {res.hits} correct presses · {res.falseAlarms} impulse errors · {res.missed} missed matches · avg reaction {res.avg} ms
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: RR.orange, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: RR.ink, border: `1.5px solid ${RR.edge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 6 — TUBE FLIGHT (cyan theme · white wireframe 3D tunnel)
   Mouse steers with inertia through spinning obstacles; D/F manage
   speed toward a target; radar bottom-left; TIME + CLEARED HUD.
   ================================================================ */

const TF = {
  cream: "#FDFDF3", card: "#FFFFFF", ink: "#2B2B2B", sub: "#5F6368",
  cyan: "#2FB8CE", cyanSoft: "#D9F2F6", heroA: "#C8ECF2", heroB: "#E3F6F9",
  edge: "#C4E8EE", green: "#2E9E5B", red: "#D64545",
};

function TfInstructions({ onStart, best }) {
  const controls = [
    ["🖱️", "Mouse Movement", "Move your mouse to navigate through the tunnel. Position yourself in the gaps of spinning obstacles."],
    ["⌨️", "D Key", "Increase speed - press D to go faster through the tunnel."],
    ["⌨️", "F Key", "Decrease speed - press F to slow down for better control."],
    ["⌨️", "ESC Key", "Exit the game and return to the instructions screen."],
  ];
  const tips = [
    "Watch the spinning direction of obstacles to predict where gaps will be.",
    "Use the radar in the bottom-left to see your actual position versus target.",
    "Adjust speed based on obstacle density - slow down when obstacles are close together.",
    "The ship has inertia - plan your movements ahead of time.",
  ];
  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "20px 20px 60px" }}>
      <div style={{ background: `linear-gradient(120deg, ${TF.heroA}, ${TF.heroB})`, borderRadius: 16, padding: "26px", textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: TF.ink }}>Tube Flight</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: "#2E6B76" }}>Spatial Awareness &amp; Complex Control Test</div>
      </div>
      <h3 style={{ fontFamily: FONT, color: TF.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
      <p style={{ fontFamily: FONT, color: TF.sub, fontSize: 15, lineHeight: 1.7, margin: "0 0 24px" }}>
        Tube Flight tests your spatial awareness and complex control abilities. You will navigate through a 3D tunnel,
        avoiding spinning obstacles while managing your speed. This simulates the multitasking and spatial awareness
        required in aviation. Duration: 3 minutes.{best != null ? ` Best score: ${best}.` : ""}
      </p>
      <h3 style={{ fontFamily: FONT, color: TF.ink, fontSize: 17, margin: "0 0 12px" }}>Controls</h3>
      {controls.map(([icon, t, d], i) => (
        <div key={i} style={{ display: "flex", gap: 16, marginBottom: 14 }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: TF.cyanSoft, display: "grid", placeItems: "center", fontSize: 19, flexShrink: 0 }}>{icon}</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15.5, color: TF.ink }}>{t}</div>
            <div style={{ fontFamily: FONT, fontSize: 14, color: TF.sub, lineHeight: 1.6 }}>{d}</div>
          </div>
        </div>
      ))}
      <h3 style={{ fontFamily: FONT, color: TF.ink, fontSize: 17, margin: "22px 0 12px" }}>Tips</h3>
      {tips.map((t, i) => (
        <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
          <div style={{ width: 25, height: 25, borderRadius: 7, background: TF.cyan, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{i + 1}</div>
          <div style={{ fontFamily: FONT, fontSize: 14, color: TF.sub, lineHeight: 1.65 }}>{t}</div>
        </div>
      ))}
      <div style={{ textAlign: "center", marginTop: 26 }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: TF.cyan, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
      </div>
    </div>
  );
}

function tfNewObstacle(z, difficulty) {
  const roll = Math.random();
  const type = difficulty > 5 && roll < 0.3 ? "both" : roll < 0.6 ? "bar" : "wedges";
  return {
    z, type,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.8 + difficulty * 0.04),
    resolved: false,
  };
}

function TfGame({ onExit, onDone }) {
  const DURATION = 180;
  const canvasRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [cleared, setCleared] = useState(0);
  const [speedUi, setSpeedUi] = useState(500);
  const [target, setTarget] = useState(500);
  const [hitFb, setHitFb] = useState(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const cv = canvasRef.current, ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
    /* matched to the reference recording:
       two obstacles visible (current + small preview), uniform black
       strokes, ~4.5 s transit at speed 500, slow rotation (~20°/s) */
    const FOCAL = 380, R = 170, VK = 2.0;
    const SPACING = 2200, COUNT = 4, MAXZ = SPACING * COUNT;
    const THICK = 260; /* z-depth of the extruded slab */
    const mkObstacle = (z) => ({
      z,
      type: pick(["bar", "wedges"]),
      a: Math.random() * Math.PI * 2,
      va: (Math.random() < 0.5 ? -1 : 1) * (0.004 + Math.random() * 0.004),
    });
    const s0 = {
      camZ: 0, speed: 500, target: 500, nextTargetAt: performance.now() + 35000,
      px: 0, py: 0, vx: 0, vy: 0, mx: 0, my: 0,
      obstacles: Array.from({ length: COUNT }, (_, i) => mkObstacle((i + 1) * SPACING)),
      cleared: 0, hits: 0, adherent: 0, frames: 0, keys: {},
    };

    const onMouse = (e) => {
      const r = cv.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * W - cx;
      const ny = ((e.clientY - r.top) / r.height) * H - cy;
      const scale = R / (Math.min(W, H) * 0.42);
      s0.mx = Math.max(-R * 0.85, Math.min(R * 0.85, nx * scale));
      s0.my = Math.max(-R * 0.85, Math.min(R * 0.85, ny * scale));
    };
    cv.addEventListener("mousemove", onMouse);
    const kd = (e) => {
      s0.keys[e.key.toLowerCase()] = true;
      if (e.key === "Escape") { doneRef.current = true; onExit(); }
    };
    const ku = (e) => { s0.keys[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);

    const endAt = performance.now() + DURATION * 1000;
    let raf, fbTimer = null;
    const feedback = (kind) => {
      setHitFb(kind);
      clearTimeout(fbTimer);
      fbTimer = setTimeout(() => setHitFb(null), 300);
    };

    /* 3D extruded slab: front + back rectangles joined at the corners */
    const drawSlab = (o, dz) => {
      const rects = [];
      for (const depth of [dz, dz + THICK]) {
        const sc = FOCAL / (FOCAL + Math.max(depth, 20));
        const ox = cx - s0.px * sc, oy = cy - s0.py * sc;
        const L = R * 0.95 * sc * VK, Wd = R * 0.24 * sc * VK;
        const cs = Math.cos(o.a), sn = Math.sin(o.a);
        rects.push([[-L, -Wd], [L, -Wd], [L, Wd], [-L, Wd]].map(([x, y]) => [ox + x * cs - y * sn, oy + x * sn + y * cs]));
      }
      for (const rect of rects) {
        ctx.beginPath();
        rect.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.closePath();
        ctx.stroke();
      }
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.moveTo(rects[0][i][0], rects[0][i][1]);
        ctx.lineTo(rects[1][i][0], rects[1][i][1]);
      }
      ctx.stroke();
    };
    const drawWedges = (o, dz) => {
      const sc = FOCAL / (FOCAL + Math.max(dz, 20));
      const ox = cx - s0.px * sc, oy = cy - s0.py * sc;
      const wr = R * 0.5 * sc * VK;
      for (const off of [0, Math.PI]) {
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.arc(ox, oy, wr, o.a + off - Math.PI / 4, o.a + off + Math.PI / 4);
        ctx.closePath();
        ctx.stroke();
      }
    };
    const collide = (o) => {
      const { px, py } = s0;
      if (o.type === "bar" || o.type === "both") {
        const cs = Math.cos(-o.a), sn = Math.sin(-o.a);
        const u = px * cs - py * sn, v = px * sn + py * cs;
        if (Math.abs(u) < R * 0.95 && Math.abs(v) < R * 0.24) return true;
      }
      if (o.type === "wedges" || o.type === "both") {
        const r = Math.hypot(px, py);
        if (r < R * 0.5) {
          let ang = Math.atan2(py, px) - o.a;
          ang = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (ang > Math.PI * 1.75 || ang < Math.PI * 0.25 || (ang > Math.PI * 0.75 && ang < Math.PI * 1.25)) return true;
        }
      }
      return false;
    };

    const loop = (now) => {
      if (doneRef.current) return;
      const rem = (endAt - now) / 1000;
      if (rem <= 0) {
        doneRef.current = true;
        const adh = s0.frames ? Math.round((s0.adherent / s0.frames) * 100) : 0;
        onDone({
          cleared: s0.cleared, hits: s0.hits, adh,
          score: Math.max(0, s0.cleared * 10 - s0.hits * 10 + Math.round(adh / 2)),
        });
        return;
      }
      setTimeLeft(rem);

      if (s0.keys["d"]) s0.speed = Math.min(1000, s0.speed + 6);
      if (s0.keys["f"]) s0.speed = Math.max(100, s0.speed - 6);
      if (now >= s0.nextTargetAt) {
        s0.target = pick([400, 500, 600, 700].filter((t) => t !== s0.target));
        s0.nextTargetAt = now + 35000;
        setTarget(s0.target);
      }
      setSpeedUi(Math.round(s0.speed));
      s0.frames++;
      if (Math.abs(s0.speed - s0.target) <= 50) s0.adherent++;

      /* ship inertia toward the mouse */
      s0.vx += (s0.mx - s0.px) * 0.012;
      s0.vy += (s0.my - s0.py) * 0.012;
      s0.vx *= 0.90; s0.vy *= 0.90;
      s0.px += s0.vx; s0.py += s0.vy;

      /* forward motion: speed units per second → ~4.4 s transit at 500 */
      s0.camZ += s0.speed / 60;
      for (const o of s0.obstacles) {
        o.a += o.va;
        if (o.z - s0.camZ <= 0) {
          /* evaluate at the crossing, then recycle IMMEDIATELY so the
             next obstacle is already on screen — continuous conveyor */
          if (collide(o)) { s0.hits++; feedback("bad"); }
          else { s0.cleared++; setCleared(s0.cleared); feedback("ok"); }
          o.z += MAXZ;
          o.type = pick(["bar", "wedges"]);
          o.a = Math.random() * Math.PI * 2;
          o.va = (Math.random() < 0.5 ? -1 : 1) * (0.004 + Math.random() * 0.004);
        }
      }

      /* ---------- draw: uniform black wireframe on white ---------- */
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#111"; ctx.lineJoin = "round"; ctx.lineWidth = 2;

      /* exactly ONE obstacle on screen: the nearest upcoming gate.
         The moment it passes, the next appears small and grows. */
      const ahead = s0.obstacles
        .map((o) => ({ o, dz: o.z - s0.camZ }))
        .filter(({ dz }) => dz > 0)
        .sort((a, b) => a.dz - b.dz)
        .slice(0, 1);

      ahead.forEach(({ o, dz }, idx) => {
        const nearest = idx === ahead.length - 1;
        const sc = FOCAL / (FOCAL + Math.max(dz, 20));
        const ox = cx - s0.px * sc, oy = cy - s0.py * sc;
        const ringR = R * sc * VK;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ox, oy, ringR, 0, Math.PI * 2); ctx.stroke();
        /* wall lines radiate from the CURRENT ring rim, like the reference */
        if (nearest) {
          for (const a of [-Math.PI / 2, -2.618, -0.523, 2.618, 0.523]) {
            ctx.beginPath();
            ctx.moveTo(ox + Math.cos(a) * ringR, oy + Math.sin(a) * ringR);
            ctx.lineTo(ox + Math.cos(a) * Math.max(W, H) * 1.5, oy + Math.sin(a) * Math.max(W, H) * 1.5);
            ctx.stroke();
          }
        }
        if (o.type === "bar" || o.type === "both") drawSlab(o, dz);
        if (o.type === "wedges" || o.type === "both") drawWedges(o, dz);
      });

      /* small ship crosshair; blinks green/red at pass */
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#111";
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy);
      ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9);
      ctx.stroke();

      /* radar + speed HUD, exactly as the reference layout */
      const rx = 96, ry = H - 108, rr = 60;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#111";
      ctx.beginPath(); ctx.arc(rx + (s0.px / R) * rr * 0.85, ry + (s0.py / R) * rr * 0.85, 6, 0, Math.PI * 2); ctx.fill();
      ctx.font = `bold 13px ${"'Poppins', sans-serif"}`;
      ctx.fillText("SPEED", rx + 90, ry - 24);
      ctx.strokeRect(rx + 90, ry - 16, 140, 17);
      ctx.fillRect(rx + 90, ry - 16, 140 * (s0.speed / 1000), 17);
      ctx.font = `bold 22px ${"'Poppins', sans-serif"}`;
      ctx.fillText(String(Math.round(s0.speed)), rx + 240, ry - 1);
      ctx.font = `13px ${"'Poppins', sans-serif"}`;
      ctx.fillText(`Target: ${s0.target} (Use F/D)`, rx + 90, ry + 18);

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(fbTimer);
      cv.removeEventListener("mousemove", onMouse);
      window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku);
    };
  }, [onDone, onExit]);

  const mm = Math.floor(timeLeft / 60);
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");

  return (
    <div style={{ minHeight: "100vh", background: "#fff", position: "relative" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, left: 14, zIndex: 2, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: "#4A4A4A", color: "#fff", border: "none", borderRadius: 18, padding: "10px 18px" }}>
        ← Exit (ESC)
      </button>
      <div style={{ position: "absolute", top: 12, right: 18, zIndex: 2, textAlign: "right", fontFamily: FONT, fontWeight: 700, color: "#111", pointerEvents: "none" }}>
        <div style={{ fontSize: 26 }}>TIME: {mm}:{ss}</div>
        <div style={{ fontSize: 17 }}>CLEARED: {cleared}{hitFb === "bad" ? "  ✕" : hitFb === "ok" ? "  ✓" : ""}</div>
        <div style={{ fontSize: 13, color: Math.abs(speedUi - target) <= 50 ? TF.green : TF.red }}>SPD {speedUi} / TGT {target}</div>
      </div>
      <canvas ref={canvasRef} width={1200} height={680} style={{ width: "100%", height: "100vh", display: "block", objectFit: "cover", cursor: "crosshair" }} />
    </div>
  );
}

function TfApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.score); setScreen("results"); }, [onBest]);
  return (
    <div style={{ minHeight: "100vh", background: TF.cream }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${TF.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: TF.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: TF.ink }}>Tube Flight</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <TfInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <TfGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 620, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: TF.cyan, textTransform: "uppercase" }}>Flight complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: TF.ink, margin: "8px 0 2px" }}>{res.score}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: TF.sub, marginBottom: 20 }}>
              {res.cleared} obstacles cleared · {res.hits} collisions · speed on target {res.adh}% of the time
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: TF.cyan, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ FLY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: TF.ink, border: `1.5px solid ${TF.edge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 7 — MATHS & QUANT (indigo theme, Air India cut-e numeracy)
   ================================================================ */

const QT = {
  cream: "#FDFDF3", card: "#FFFFFF", ink: "#2B2B2B", sub: "#5F6368",
  accent: "#4A5FC1", soft: "#E2E7F8", heroA: "#D6DCF5", heroB: "#E9ECFA",
  edge: "#CBD3EF", green: "#2E9E5B", red: "#D64545",
};

const qtSeen = new Set(); /* question texts already served this session */
function genQuant() {
  for (let attempt = 0; attempt < 8; attempt++) {
    const q = genQuantOnce();
    if (!qtSeen.has(q.q)) {
      if (qtSeen.size > 400) qtSeen.clear();
      qtSeen.add(q.q);
      return q;
    }
  }
  return genQuantOnce(); /* pool momentarily saturated — allow a repeat */
}
function genQuantOnce() {
  const type = rnd(1, 10);
  let q, ans, unit = "";
  if (type === 1) { // average speed
    const s = pick([420, 480, 540, 600, 720]), t = pick([1.5, 2, 2.5, 3]);
    q = `An aircraft flies ${(s * t).toLocaleString()} km in ${t} hours. What is its average speed?`;
    ans = s; unit = " km/h";
  } else if (type === 2) { // fuel
    const b = pick([1800, 2100, 2400, 3000]), h = pick([1.5, 2, 2.5, 3.5]);
    q = `Fuel burn is ${b.toLocaleString()} kg per hour. How much fuel is needed for a ${h} hour flight?`;
    ans = b * h; unit = " kg";
  } else if (type === 3) { // percentage
    const n = pick([240, 360, 480, 640, 850, 1200]), p = pick([5, 8, 12, 15, 20, 25]);
    q = `What is ${p}% of ${n.toLocaleString()}?`;
    ans = (n * p) / 100;
  } else if (type === 4) { // percentage increase
    const n = pick([400, 800, 1200, 2500]), p = pick([10, 15, 20, 25]);
    q = `A ticket costs ₹${n.toLocaleString()}. After a ${p}% increase, what is the new price?`;
    ans = n + (n * p) / 100; unit = "";
    q = q; ans = Math.round(ans);
  } else if (type === 5) { // ratio share
    const a = pick([2, 3, 4]), b = a + pick([1, 2]);
    const total = (a + b) * pick([40, 60, 80, 90]);
    q = `Divide ${total.toLocaleString()} between two crews in the ratio ${a}:${b}. What is the LARGER share?`;
    ans = (total / (a + b)) * b;
  } else if (type === 6) { // average
    const base = rnd(10, 30), d = pick([4, 6, 8]);
    const nums = [base, base + d, base + 2 * d, base + 3 * d];
    q = `What is the average of ${nums.join(", ")}?`;
    ans = base + 1.5 * d;
  } else if (type === 7) { // work together
    const x = pick([6, 9, 12]);
    q = `Pilot A completes pre-flight checks in ${x} minutes, Pilot B in ${2 * x} minutes. Working together, how long do they take?`;
    ans = Math.round(((x * 2 * x) / (3 * x)) * 10) / 10; unit = " min";
  } else if (type === 8) { // number series
    const sets = [
      ["2, 6, 12, 20, ?", 30], ["3, 6, 11, 18, ?", 27], ["5, 10, 20, 40, ?", 80],
      ["1, 4, 9, 16, ?", 25], ["2, 5, 10, 17, ?", 26], ["8, 12, 17, 23, ?", 30],
    ];
    const s = pick(sets);
    q = `What comes next in the series: ${s[0]}`;
    ans = s[1];
  } else if (type === 9) { // simple interest
    const P = pick([4000, 5000, 8000]), r = pick([5, 6, 8]), t = pick([2, 3]);
    q = `Simple interest on ₹${P.toLocaleString()} at ${r}% per year for ${t} years?`;
    ans = (P * r * t) / 100;
  } else { // arrival time
    const dh = rnd(6, 18), dm = pick([0, 15, 30, 45]);
    const fh = rnd(1, 4), fm = pick([20, 35, 50]);
    let ah = dh + fh, am = dm + fm;
    if (am >= 60) { am -= 60; ah += 1; }
    ah = ah % 24;
    const fmt = (h, m) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    q = `A flight departs at ${fmt(dh, dm)} and takes ${fh} h ${fm} min. What is the arrival time?`;
    const wrongs = new Set();
    while (wrongs.size < 3) {
      const w = fmt((ah + pick([-1, 1, 0])) % 24, (am + pick([10, -10, 20, -20]) + 60) % 60);
      if (w !== fmt(ah, am)) wrongs.add(w);
    }
    return { q, ans: fmt(ah, am), opts: shuffle([fmt(ah, am), ...wrongs]), text: true };
  }
  const opts = new Set([ans]);
  while (opts.size < 4) {
    const f = pick([0.5, 0.75, 0.9, 1.1, 1.25, 1.5, 2]);
    const d = Math.round(ans * f * 10) / 10;
    if (d !== ans && d > 0) opts.add(d);
  }
  return { q, ans, unit, opts: shuffle([...opts]) };
}

function QtInstructions({ onStart, best }) {
  const tips = [
    "Speed–distance–time, fuel, percentages, ratios, series and time arithmetic — the cut-e numeracy mix.",
    "No calculator on the real test. Practise solving in your head.",
    "60 kt = 1 NM per minute; 10% first, then scale, for fast percentages.",
  ];
  const card = { background: QT.card, border: `1.5px solid ${QT.edge}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 };
  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "20px 20px 60px" }}>
      <div style={{ background: `linear-gradient(120deg, ${QT.heroA}, ${QT.heroB})`, borderRadius: 16, padding: "26px", textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: QT.ink }}>Maths &amp; Quant</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: "#3E4A8A" }}>Applied Numeracy Test · Air India cut-e style</div>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: QT.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
        <p style={{ fontFamily: FONT, color: QT.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          Timed applied-numeracy questions of the kind asked in the Air India Cadet cut-e assessment:
          speed–distance–time, fuel planning, percentages, ratios, averages, number series and time
          calculations. Answer as many as you can in 4 minutes.{best != null ? ` Best so far: ${best} correct.` : ""}
        </p>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: QT.ink, fontSize: 17, margin: "0 0 10px" }}>Tips</h3>
        {tips.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ color: QT.accent, fontSize: 17, lineHeight: 1 }}>•</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: QT.sub, lineHeight: 1.6 }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: QT.accent, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
        <div style={{ fontFamily: FONT, fontSize: 12, color: QT.sub, marginTop: 10 }}>Press ESC during the game to exit.</div>
      </div>
    </div>
  );
}

function QtGame({ onExit, onDone }) {
  const DURATION = 240;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [qz, setQz] = useState(genQuant);
  const [ok, setOk] = useState(0);
  const [tries, setTries] = useState(0);
  const [fb, setFb] = useState(null);
  const stats = useRef({ ok: 0, tries: 0 });
  const doneRef = useRef(false);

  useEffect(() => {
    const kd = (e) => { if (e.key === "Escape") { doneRef.current = true; onExit(); } };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);

  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) {
        if (!doneRef.current) { doneRef.current = true; onDone({ ok: stats.current.ok, tries: stats.current.tries }); }
        return;
      }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const answer = (v) => {
    if (doneRef.current) return;
    stats.current.tries++; setTries(stats.current.tries);
    const good = v === qz.ans;
    if (good) { stats.current.ok++; setOk(stats.current.ok); }
    setFb(good ? "ok" : "bad");
    setTimeout(() => setFb(null), 220);
    setQz(genQuant());
  };

  const mm = Math.floor(timeLeft / 60);
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");

  return (
    <div style={{ minHeight: "100vh", background: QT.cream, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, right: 14, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: QT.accent, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>
        ⇥ Exit (ESC)
      </button>
      <div style={{ maxWidth: 640, margin: "36px auto 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", border: `2px solid ${fb === "ok" ? QT.green : fb === "bad" ? QT.red : "#DEE2EE"}`, borderRadius: 8, padding: "12px 20px", fontFamily: FONT, fontWeight: 600, fontSize: 16, color: QT.ink, transition: "border-color .12s" }}>
          <span>Time: {mm}:{ss}</span>
          <span>Score: {ok} / {tries}</span>
        </div>
        <div style={{ background: "#fff", border: "1px solid #DEE2EE", borderRadius: 12, padding: "30px 26px", marginTop: 16 }}>
          <div style={{ fontFamily: FONT, fontSize: 19, color: QT.ink, lineHeight: 1.6, textAlign: "center", minHeight: 60 }}>{qz.q}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginTop: 22 }}>
            {qz.opts.map((o, i) => (
              <button key={i} onClick={() => answer(o)}
                style={{ fontFamily: FONT, fontWeight: 600, fontSize: 18, padding: "14px 8px", background: QT.soft, color: QT.ink, border: `1px solid ${QT.edge}`, borderRadius: 8 }}>
                {qz.text ? o : o.toLocaleString() + (qz.unit || "")}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function QtApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.ok); setScreen("results"); }, [onBest]);
  return (
    <div style={{ minHeight: "100vh", background: QT.cream }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${QT.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: QT.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: QT.ink }}>Maths &amp; Quant</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <QtInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <QtGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: QT.accent, textTransform: "uppercase" }}>Test complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: QT.ink, margin: "8px 0 2px" }}>{res.ok}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: QT.sub, marginBottom: 20 }}>
              correct in 4 minutes · {res.tries} attempted · {res.tries ? Math.round((res.ok / res.tries) * 100) : 0}% accuracy
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: QT.accent, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: QT.ink, border: `1.5px solid ${QT.edge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 8 — ENGLISH SYNONYMS (green theme, cut-e verbal)
   ================================================================ */

const SY = {
  cream: "#FDFDF3", card: "#FFFFFF", ink: "#2B2B2B", sub: "#5F6368",
  accent: "#2F9B63", soft: "#DFF2E7", heroA: "#CDEBD9", heroB: "#E4F5EB",
  edge: "#BFE4CE", green: "#2E9E5B", red: "#D64545",
};

/* Two pools: general vocabulary + aviation vocabulary (~30% of questions).
   Used-word sets live at module level, so words do NOT repeat across plays
   in a session — each new run serves fresh words until a pool is exhausted. */
const SYN_GENERAL = [
  ["ABUNDANT", "plentiful", "scarce", "moderate", "brief"],
  ["CANDID", "frank", "secretive", "polite", "clever"],
  ["OBSOLETE", "outdated", "modern", "broken", "rare"],
  ["DILIGENT", "hardworking", "careless", "talented", "slow"],
  ["VITAL", "essential", "optional", "minor", "typical"],
  ["SWIFT", "rapid", "steady", "silent", "careful"],
  ["COMMENCE", "begin", "finish", "delay", "continue"],
  ["ADVERSE", "unfavourable", "helpful", "neutral", "distant"],
  ["PRUDENT", "cautious", "reckless", "proud", "generous"],
  ["AUGMENT", "increase", "reduce", "replace", "measure"],
  ["CONCUR", "agree", "oppose", "gather", "compete"],
  ["ROBUST", "sturdy", "fragile", "flexible", "heavy"],
  ["FATIGUE", "tiredness", "strength", "illness", "boredom"],
  ["VIGILANT", "watchful", "sleepy", "nervous", "hostile"],
  ["ADEQUATE", "sufficient", "excessive", "lacking", "average"],
  ["TERMINATE", "end", "extend", "pause", "transfer"],
  ["PRECISE", "exact", "vague", "quick", "simple"],
  ["RECTIFY", "correct", "worsen", "inspect", "remove"],
  ["ENDEAVOUR", "attempt", "success", "duty", "refusal"],
  ["FEASIBLE", "possible", "impossible", "expensive", "urgent"],
  ["IMPERATIVE", "mandatory", "optional", "unusual", "royal"],
  ["LUCID", "clear", "confusing", "bright", "loud"],
  ["MITIGATE", "lessen", "worsen", "ignore", "record"],
  ["NOTIFY", "inform", "conceal", "request", "remind"],
  ["OBTAIN", "acquire", "lose", "borrow", "demand"],
  ["RESILIENT", "tough", "brittle", "gentle", "cheerful"],
  ["SCRUTINIZE", "examine", "overlook", "approve", "collect"],
  ["TRANQUIL", "calm", "stormy", "lonely", "cold"],
  ["VERIFY", "confirm", "deny", "guess", "question"],
  ["ARDUOUS", "difficult", "easy", "boring", "brief"],
  ["BENEVOLENT", "kind", "cruel", "wealthy", "famous"],
  ["CONCISE", "brief", "lengthy", "unclear", "formal"],
  ["DETER", "discourage", "encourage", "delay", "attract"],
  ["FLUCTUATE", "vary", "settle", "increase", "vanish"],
  ["GENUINE", "authentic", "fake", "valuable", "new"],
  ["HASTEN", "hurry", "delay", "prepare", "stumble"],
  ["AMPLE", "generous", "meagre", "narrow", "equal"],
  ["BREVITY", "shortness", "length", "honesty", "speed"],
  ["COMPETENT", "capable", "unskilled", "confident", "senior"],
  ["DEFER", "postpone", "advance", "refuse", "accept"],
  ["ELABORATE", "detailed", "plain", "false", "rapid"],
  ["FRAGILE", "delicate", "solid", "light", "sharp"],
  ["GRAVE", "serious", "trivial", "dark", "silent"],
  ["HINDER", "obstruct", "assist", "follow", "observe"],
  ["IMMINENT", "approaching", "distant", "doubtful", "finished"],
  ["JEOPARDY", "danger", "safety", "fortune", "delay"],
  ["KEEN", "eager", "reluctant", "dull", "quiet"],
  ["LENIENT", "merciful", "strict", "lazy", "gentle"],
  ["MEAGRE", "scanty", "abundant", "cheap", "thin"],
  ["NEGLIGENT", "careless", "attentive", "guilty", "slow"],
  ["OBSCURE", "unclear", "obvious", "dark", "distant"],
  ["PERSISTENT", "determined", "quitting", "annoying", "patient"],
  ["QUELL", "suppress", "provoke", "question", "gather"],
  ["REDUNDANT", "unnecessary", "essential", "repeated", "spare"],
  ["STRINGENT", "strict", "relaxed", "thin", "strong"],
  ["TEDIOUS", "boring", "exciting", "lengthy", "hard"],
  ["UNANIMOUS", "united", "divided", "loud", "official"],
  ["VIABLE", "workable", "hopeless", "visible", "legal"],
  ["WARY", "cautious", "careless", "tired", "angry"],
  ["YIELD", "surrender", "resist", "harvest", "measure"],
  ["ZEALOUS", "enthusiastic", "indifferent", "jealous", "careful"],
  ["ABATE", "subside", "intensify", "begin", "spread"],
  ["COHERENT", "logical", "confused", "sticky", "brief"],
  ["DISCREPANCY", "difference", "agreement", "mistake", "shortage"],
  ["ERRATIC", "unpredictable", "consistent", "wrong", "fast"],
  ["FORTIFY", "strengthen", "weaken", "build", "defend"],
  ["GRIEVOUS", "severe", "mild", "sad", "loud"],
  ["IMPARTIAL", "unbiased", "prejudiced", "incomplete", "cold"],
  ["METICULOUS", "thorough", "sloppy", "slow", "nervous"],
  ["PLAUSIBLE", "believable", "unlikely", "flexible", "praiseworthy"],
];
const SYN_AVIATION = [
  ["ALTITUDE", "height", "distance", "pressure", "angle"],
  ["VELOCITY", "speed", "weight", "direction", "force"],
  ["TURBULENCE", "disturbance", "smoothness", "noise", "pressure"],
  ["THRUST", "propulsion", "resistance", "weight", "balance"],
  ["DRAG", "resistance", "lift", "thrust", "spin"],
  ["DESCENT", "drop", "climb", "turn", "hover"],
  ["ASCEND", "climb", "descend", "hover", "drift"],
  ["DIVERT", "redirect", "continue", "cancel", "descend"],
  ["EMBARK", "board", "depart", "unload", "delay"],
  ["DISEMBARK", "alight", "board", "arrive", "transfer"],
  ["VISIBILITY", "clarity", "darkness", "distance", "altitude"],
  ["PROXIMITY", "nearness", "distance", "speed", "danger"],
  ["COLLISION", "crash", "landing", "approach", "overtake"],
  ["EVACUATE", "vacate", "occupy", "inspect", "secure"],
  ["PROPEL", "drive", "halt", "lift", "steer"],
  ["NAVIGATE", "steer", "drift", "measure", "signal"],
  ["BEACON", "signal", "shadow", "barrier", "route"],
  ["APPROACH", "advance", "retreat", "circle", "land"],
  ["CLEARANCE", "permission", "obstruction", "warning", "distance"],
  ["ITINERARY", "schedule", "ticket", "baggage", "crew"],
  ["LAYOVER", "stopover", "takeoff", "delay", "transfer"],
  ["GRADIENT", "slope", "surface", "speed", "length"],
  ["CEILING", "limit", "floor", "cloud", "height"],
  ["PAYLOAD", "cargo", "fuel", "crew", "engine"],
  ["VECTOR", "direction", "speed", "position", "signal"],
  ["SQUALL", "storm", "breeze", "fog", "drizzle"],
  ["OVERSHOOT", "exceed", "undershoot", "abort", "align"],
  ["ABORT", "cancel", "complete", "delay", "repeat"],
  ["RETRACT", "withdraw", "extend", "rotate", "lock"],
  ["JETTISON", "discard", "retain", "load", "secure"],
];
const synUsed = { gen: new Set(), avi: new Set() };
function genSyn() {
  const useAvi = Math.random() < 0.3;
  const bank = useAvi ? SYN_AVIATION : SYN_GENERAL;
  const used = useAvi ? synUsed.avi : synUsed.gen;
  if (used.size >= bank.length) used.clear();
  let idx;
  do { idx = rnd(0, bank.length - 1); } while (used.has(idx));
  used.add(idx);
  const [word, correct, ...ds] = bank[idx];
  return { word, correct, opts: shuffle([correct, ...ds]) };
}

function SyInstructions({ onStart, best }) {
  const tips = [
    "Choose the option CLOSEST in meaning to the given word.",
    "Eliminate obvious opposites first — one distractor is usually an antonym.",
    "Don't dwell: cut-e verbal tests reward pace with accuracy.",
  ];
  const card = { background: SY.card, border: `1.5px solid ${SY.edge}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 };
  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "20px 20px 60px" }}>
      <div style={{ background: `linear-gradient(120deg, ${SY.heroA}, ${SY.heroB})`, borderRadius: 16, padding: "26px", textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: SY.ink }}>English Synonyms</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: "#2E6B4A" }}>Verbal Ability Test · cut-e style</div>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: SY.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
        <p style={{ fontFamily: FONT, color: SY.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          A word appears in capitals. Pick the option closest in meaning from four choices.
          Wrong answers briefly show the correct synonym in green so every miss teaches you.
          You have 3 minutes.{best != null ? ` Best so far: ${best} correct.` : ""}
        </p>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: SY.ink, fontSize: 17, margin: "0 0 10px" }}>Tips</h3>
        {tips.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ color: SY.accent, fontSize: 17, lineHeight: 1 }}>•</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: SY.sub, lineHeight: 1.6 }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: SY.accent, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
        <div style={{ fontFamily: FONT, fontSize: 12, color: SY.sub, marginTop: 10 }}>Press ESC during the game to exit.</div>
      </div>
    </div>
  );
}

function SyGame({ onExit, onDone }) {
  const DURATION = 180;
  
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [qz, setQz] = useState(genSyn);
  const [ok, setOk] = useState(0);
  const [tries, setTries] = useState(0);
  const [reveal, setReveal] = useState(null); // { picked } while showing the answer
  const stats = useRef({ ok: 0, tries: 0 });
  const doneRef = useRef(false);
  const lockRef = useRef(false);

  useEffect(() => {
    const kd = (e) => { if (e.key === "Escape") { doneRef.current = true; onExit(); } };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);

  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) {
        if (!doneRef.current) { doneRef.current = true; onDone({ ok: stats.current.ok, tries: stats.current.tries }); }
        return;
      }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const answer = (v) => {
    if (doneRef.current || lockRef.current) return;
    lockRef.current = true;
    stats.current.tries++; setTries(stats.current.tries);
    const good = v === qz.correct;
    if (good) { stats.current.ok++; setOk(stats.current.ok); }
    setReveal({ picked: v });
    setTimeout(() => {
      if (doneRef.current) return;
      setReveal(null); setQz(genSyn()); lockRef.current = false;
    }, good ? 350 : 1000);
  };

  const mm = Math.floor(timeLeft / 60);
  const ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");

  return (
    <div style={{ minHeight: "100vh", background: SY.cream, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, right: 14, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: SY.accent, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>
        ⇥ Exit (ESC)
      </button>
      <div style={{ maxWidth: 560, margin: "36px auto 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", border: "2px solid #D5E8DC", borderRadius: 8, padding: "12px 20px", fontFamily: FONT, fontWeight: 600, fontSize: 16, color: SY.ink }}>
          <span>Time: {mm}:{ss}</span>
          <span>Score: {ok} / {tries}</span>
        </div>
        <div style={{ background: "#fff", border: "1px solid #D5E8DC", borderRadius: 12, padding: "34px 26px", marginTop: 16, textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontSize: 13, letterSpacing: 3, color: SY.sub, textTransform: "uppercase" }}>Closest in meaning to</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 4, color: SY.ink, margin: "10px 0 22px" }}>{qz.word}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {qz.opts.map((o, i) => {
              let bg = SY.soft, bd = SY.edge, col = SY.ink;
              if (reveal) {
                if (o === qz.correct) { bg = "#DFF6E8"; bd = SY.green; col = SY.green; }
                else if (o === reveal.picked) { bg = "#FCE4E4"; bd = SY.red; col = SY.red; }
              }
              return (
                <button key={i} onClick={() => answer(o)}
                  style={{ fontFamily: FONT, fontWeight: 600, fontSize: 17, padding: "14px 8px", background: bg, color: col, border: `2px solid ${bd}`, borderRadius: 8, transition: "all .12s" }}>
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function SyApp({ onExit, best, onBest }) {
  const [screen, setScreen] = useState("instructions");
  const [res, setRes] = useState(null);
  const handleDone = useCallback((r) => { setRes(r); onBest(r.ok); setScreen("results"); }, [onBest]);
  return (
    <div style={{ minHeight: "100vh", background: SY.cream }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${SY.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: SY.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: SY.ink }}>English Synonyms</span>
        <span style={{ width: 90 }} />
      </div>
      {screen === "instructions" && <SyInstructions onStart={() => setScreen("game")} best={best} />}
      {screen === "game" && <SyGame onExit={() => setScreen("instructions")} onDone={handleDone} />}
      {screen === "results" && res && (
        <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
          <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: SY.accent, textTransform: "uppercase" }}>Test complete</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: SY.ink, margin: "8px 0 2px" }}>{res.ok}</div>
            <div style={{ fontFamily: FONT, fontSize: 14.5, color: SY.sub, marginBottom: 20 }}>
              correct in 3 minutes · {res.tries} attempted · {res.tries ? Math.round((res.ok / res.tries) * 100) : 0}% accuracy
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => setScreen("game")} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: SY.accent, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
              <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: SY.ink, border: `1.5px solid ${SY.edge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================================================================
   GAME 9 — ROTATED FIGURE (rose theme, spr style)
   ================================================================ */

const SP = {
  cream: "#FDFDF3", ink: "#2B2B2B", sub: "#5F6368",
  accent: "#C2497D", soft: "#F9E1EC", heroA: "#F5CFDF", heroB: "#FBE9F1",
  edge: "#EFC3D6", green: "#2E9E5B", red: "#D64545", cell: "#C2497D",
};

const SPN = 4;
const spRot = (cells) => cells.map(([r, c]) => [c, SPN - 1 - r]);
const spMir = (cells) => cells.map(([r, c]) => [r, SPN - 1 - c]);
const spKey = (cells) => [...cells].map(([r, c]) => r * SPN + c).sort((a, b) => a - b).join(",");
function spPattern() {
  while (true) {
    const cells = [], used = new Set();
    let cur = [rnd(0, SPN - 1), rnd(0, SPN - 1)];
    cells.push(cur); used.add(cur[0] * SPN + cur[1]);
    let guard = 0;
    while (cells.length < 6 && guard++ < 200) {
      const [r, c] = pick(cells);
      const nb = pick([[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]);
      if (nb[0] >= 0 && nb[0] < SPN && nb[1] >= 0 && nb[1] < SPN && !used.has(nb[0] * SPN + nb[1])) {
        cells.push(nb); used.add(nb[0] * SPN + nb[1]);
      }
    }
    if (cells.length < 6) continue;
    const rots = [cells, spRot(cells), spRot(spRot(cells)), spRot(spRot(spRot(cells)))].map(spKey);
    const m = spMir(cells);
    const mirrors = [m, spRot(m), spRot(spRot(m)), spRot(spRot(spRot(m)))].map(spKey);
    if (mirrors.some((k) => rots.includes(k))) continue;
    if (new Set(rots).size < 4) continue;
    return cells;
  }
}
function spGenQ() {
  const base = spPattern();
  const correct = pick([spRot(base), spRot(spRot(base)), spRot(spRot(spRot(base)))]);
  const m = spMir(base);
  const wrongs = shuffle([m, spRot(m), spRot(spRot(m)), spRot(spRot(spRot(m)))]).slice(0, 3);
  return { base, opts: shuffle([{ cells: correct, ok: true }, ...wrongs.map((w) => ({ cells: w, ok: false }))]) };
}
function SpFig({ cells, size = 96, hl }) {
  const cs = size / SPN;
  const set = new Set(cells.map(([r, c]) => r * SPN + c));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect x="0" y="0" width={size} height={size} fill="#fff" stroke={SP.edge} rx="6" />
      {Array.from({ length: SPN * SPN }, (_, i) => {
        const r = Math.floor(i / SPN), c = i % SPN;
        return <rect key={i} x={c * cs + 2} y={r * cs + 2} width={cs - 4} height={cs - 4} rx="2"
          fill={set.has(i) ? (hl || SP.cell) : "transparent"} stroke="#EEE" strokeWidth="0.6" />;
      })}
    </svg>
  );
}
function SpGame({ onExit, onDone }) {
  const DURATION = 120;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [qz, setQz] = useState(spGenQ);
  const [reveal, setReveal] = useState(null);
  const [ok, setOk] = useState(0);
  const [tries, setTries] = useState(0);
  const stats = useRef({ ok: 0, tries: 0 });
  const doneRef = useRef(false);
  const lockRef = useRef(false);

  useEffect(() => {
    const kd = (e) => { if (e.key === "Escape") { doneRef.current = true; onExit(); } };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);
  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) { if (!doneRef.current) { doneRef.current = true; onDone({ ok: stats.current.ok, tries: stats.current.tries }); } return; }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const answer = (idx) => {
    if (doneRef.current || lockRef.current) return;
    lockRef.current = true;
    stats.current.tries++; setTries(stats.current.tries);
    const good = qz.opts[idx].ok;
    if (good) { stats.current.ok++; setOk(stats.current.ok); }
    setReveal(idx);
    setTimeout(() => { if (doneRef.current) return; setReveal(null); setQz(spGenQ()); lockRef.current = false; }, good ? 350 : 1000);
  };
  const mm = Math.floor(timeLeft / 60), ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");
  return (
    <div style={{ minHeight: "100vh", background: SP.cream, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, right: 14, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: SP.accent, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>⇥ Exit (ESC)</button>
      <div style={{ maxWidth: 560, margin: "36px auto 0", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", border: `2px solid ${SP.edge}`, borderRadius: 8, padding: "12px 20px", fontFamily: FONT, fontWeight: 600, fontSize: 16, color: SP.ink }}>
          <span>Time: {mm}:{ss}</span><span>Score: {ok} / {tries}</span>
        </div>
        <div style={{ background: "#fff", border: `1px solid ${SP.edge}`, borderRadius: 12, padding: "24px 20px", marginTop: 16 }}>
          <div style={{ fontFamily: FONT, fontSize: 14, color: SP.sub, marginBottom: 12 }}>Which option is this figure ROTATED? Mirror images are wrong.</div>
          <SpFig cells={qz.base} size={116} hl="#4A5FC1" />
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginTop: 18 }}>
            {qz.opts.map((o, i) => {
              let ring = "transparent";
              if (reveal != null) { if (o.ok) ring = SP.green; else if (i === reveal) ring = SP.red; }
              return (
                <button key={i} onClick={() => answer(i)}
                  style={{ background: "transparent", border: `3px solid ${ring}`, borderRadius: 10, padding: 3, transition: "border-color .12s" }}>
                  <SpFig cells={o.cells} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   GAME 10 — MISSING NUMBER (copper theme, eql style open answer)
   ================================================================ */

const EQ = {
  cream: "#FDFDF3", ink: "#2B2B2B", sub: "#5F6368",
  accent: "#B0672A", soft: "#F7E7D8", heroA: "#F2D9C2", heroB: "#FAEDE0",
  edge: "#EBD0B6", green: "#2E9E5B", red: "#D64545",
};
const eqSeen = new Set();
function eqGenOnce() {
  const form = rnd(1, 4);
  if (form === 1) { const a = rnd(12, 89), m = rnd(15, 96); return { text: `${a} + ? = ${a + m}`, ans: m }; }
  if (form === 2) { const a = rnd(30, 99), m = rnd(8, 28); return { text: `${a} − ? = ${a - m}`, ans: m }; }
  if (form === 3) { const a = rnd(3, 12), m = rnd(3, 12); return { text: `${a} × ? = ${a * m}`, ans: m }; }
  const m = rnd(3, 12), b = rnd(3, 12);
  return { text: `? ÷ ${b} = ${m}`, ans: m * b };
}
function eqGen() {
  for (let k = 0; k < 8; k++) {
    const q = eqGenOnce();
    if (!eqSeen.has(q.text)) { if (eqSeen.size > 400) eqSeen.clear(); eqSeen.add(q.text); return q; }
  }
  return eqGenOnce();
}
function EqGame({ onExit, onDone }) {
  const DURATION = 120;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [qz, setQz] = useState(eqGen);
  const [entry, setEntry] = useState("");
  const [fb, setFb] = useState(null);
  const [ok, setOk] = useState(0);
  const [tries, setTries] = useState(0);
  const stats = useRef({ ok: 0, tries: 0 });
  const doneRef = useRef(false);

  const submit = useCallback(() => {
    if (!entry || doneRef.current) return;
    stats.current.tries++; setTries(stats.current.tries);
    const good = parseInt(entry, 10) === qz.ans;
    if (good) { stats.current.ok++; setOk(stats.current.ok); }
    setFb(good ? "ok" : "bad");
    setTimeout(() => setFb(null), 220);
    setEntry(""); setQz(eqGen());
  }, [entry, qz]);

  useEffect(() => {
    const kd = (e) => {
      if (e.key === "Escape") { doneRef.current = true; onExit(); return; }
      if (/^[0-9]$/.test(e.key)) setEntry((x) => (x.length < 4 ? x + e.key : x));
      if (e.key === "Backspace") setEntry((x) => x.slice(0, -1));
      if (e.key === "Enter") submit();
    };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit, submit]);
  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) { if (!doneRef.current) { doneRef.current = true; onDone({ ok: stats.current.ok, tries: stats.current.tries }); } return; }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const keypad = ["7","8","9","4","5","6","1","2","3","C","0","⏎"];
  const mm = Math.floor(timeLeft / 60), ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");
  return (
    <div style={{ minHeight: "100vh", background: EQ.cream, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, right: 14, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: EQ.accent, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>⇥ Exit (ESC)</button>
      <div style={{ maxWidth: 480, margin: "36px auto 0", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", border: `2px solid ${fb === "ok" ? EQ.green : fb === "bad" ? EQ.red : EQ.edge}`, borderRadius: 8, padding: "12px 20px", fontFamily: FONT, fontWeight: 600, fontSize: 16, color: EQ.ink, transition: "border-color .12s" }}>
          <span>Time: {mm}:{ss}</span><span>Score: {ok} / {tries}</span>
        </div>
        <div style={{ background: "#fff", border: `1px solid ${EQ.edge}`, borderRadius: 12, padding: "26px 22px", marginTop: 16 }}>
          <div style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 32, color: EQ.ink, letterSpacing: 2 }}>{qz.text}</div>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 28, color: EQ.accent, background: EQ.soft, border: `1px solid ${EQ.edge}`, borderRadius: 8, width: 160, margin: "18px auto 14px", padding: "10px 0", minHeight: 52 }}>
            {entry || <span style={{ color: "#C9B49B" }}>_</span>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 64px)", gap: 8, justifyContent: "center" }}>
            {keypad.map((k) => (
              <button key={k}
                onClick={() => { if (k === "C") setEntry(""); else if (k === "⏎") submit(); else setEntry((x) => (x.length < 4 ? x + k : x)); }}
                style={{ fontFamily: FONT, fontWeight: 600, fontSize: 20, height: 52, background: k === "⏎" ? EQ.accent : "#F6F1EA", color: k === "⏎" ? "#fff" : k === "C" ? EQ.red : EQ.ink, border: `1px solid ${EQ.edge}`, borderRadius: 8 }}>{k}</button>
            ))}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 12, color: EQ.sub, marginTop: 12 }}>Open answer — no options. Keyboard digits and Enter work too.</div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   GAME 11 — DRIVER'S SEAT (terracotta theme, nav style)
   ================================================================ */

const NV = {
  cream: "#FDFDF3", ink: "#2B2B2B", sub: "#5F6368",
  accent: "#C0564A", soft: "#F9E3E0", heroA: "#F4D2CD", heroB: "#FBEAE7",
  edge: "#EFC9C3", green: "#2E9E5B", red: "#D64545",
};
const NV_DIRS = ["North", "East", "South", "West"];
function nvGenQ(roundIdx) {
  const startIdx = rnd(0, 3);
  const nTurns = Math.min(3 + Math.floor(roundIdx / 3), 6);
  const turns = Array.from({ length: nTurns }, () => pick(["left", "right", "straight"]));
  let d = startIdx;
  for (const t of turns) { if (t === "left") d = (d + 3) % 4; if (t === "right") d = (d + 1) % 4; }
  return { start: NV_DIRS[startIdx], turns, answer: NV_DIRS[d] };
}
function NvGame({ onExit, onDone }) {
  const DURATION = 120;
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [ri, setRi] = useState(0);
  const [qz, setQz] = useState(() => nvGenQ(0));
  const [reveal, setReveal] = useState(null);
  const [ok, setOk] = useState(0);
  const [tries, setTries] = useState(0);
  const stats = useRef({ ok: 0, tries: 0 });
  const doneRef = useRef(false);
  const lockRef = useRef(false);

  useEffect(() => {
    const kd = (e) => { if (e.key === "Escape") { doneRef.current = true; onExit(); } };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, [onExit]);
  useEffect(() => {
    const endAt = performance.now() + DURATION * 1000;
    let raf;
    const tick = () => {
      const rem = (endAt - performance.now()) / 1000;
      if (rem <= 0) { if (!doneRef.current) { doneRef.current = true; onDone({ ok: stats.current.ok, tries: stats.current.tries }); } return; }
      setTimeLeft(rem); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const answer = (d) => {
    if (doneRef.current || lockRef.current) return;
    lockRef.current = true;
    stats.current.tries++; setTries(stats.current.tries);
    const good = d === qz.answer;
    if (good) { stats.current.ok++; setOk(stats.current.ok); }
    setReveal(d);
    setTimeout(() => {
      if (doneRef.current) return;
      setReveal(null);
      const nr = ri + 1; setRi(nr); setQz(nvGenQ(nr)); lockRef.current = false;
    }, good ? 350 : 1000);
  };
  const mm = Math.floor(timeLeft / 60), ss = String(Math.floor(timeLeft % 60)).padStart(2, "0");
  return (
    <div style={{ minHeight: "100vh", background: NV.cream, position: "relative", padding: "16px 12px 50px" }}>
      <button onClick={() => { doneRef.current = true; onExit(); }}
        style={{ position: "absolute", top: 14, right: 14, fontFamily: FONT, fontWeight: 600, fontSize: 14, background: NV.accent, color: "#fff", border: "none", borderRadius: 20, padding: "10px 20px" }}>⇥ Exit (ESC)</button>
      <div style={{ maxWidth: 560, margin: "36px auto 0", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "space-between", background: "#fff", border: `2px solid ${NV.edge}`, borderRadius: 8, padding: "12px 20px", fontFamily: FONT, fontWeight: 600, fontSize: 16, color: NV.ink }}>
          <span>Time: {mm}:{ss}</span><span>Score: {ok} / {tries}</span>
        </div>
        <div style={{ background: "#fff", border: `1px solid ${NV.edge}`, borderRadius: 12, padding: "30px 24px", marginTop: 16 }}>
          <div style={{ fontFamily: FONT, fontSize: 17, color: NV.ink, lineHeight: 1.9 }}>
            A vehicle is driving <span style={{ color: "#4A5FC1", fontWeight: 600 }}>{qz.start}</span>.<br />
            From the driver's seat it turns:{" "}
            {qz.turns.map((t, i) => (
              <span key={i} style={{ color: t === "straight" ? NV.sub : NV.accent, fontWeight: 600 }}>
                {t}{i < qz.turns.length - 1 ? " → " : ""}
              </span>
            ))}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 14, color: NV.sub, margin: "14px 0 16px" }}>Which direction is it facing now?</div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {NV_DIRS.map((d) => {
              let bg = NV.soft, bd = NV.edge, col = NV.ink;
              if (reveal) {
                if (d === qz.answer) { bg = "#DFF6E8"; bd = NV.green; col = NV.green; }
                else if (d === reveal) { bg = "#FCE4E4"; bd = NV.red; col = NV.red; }
              }
              return (
                <button key={d} onClick={() => answer(d)}
                  style={{ fontFamily: FONT, fontWeight: 600, fontSize: 17, padding: "14px 26px", background: bg, color: col, border: `2px solid ${bd}`, borderRadius: 8, transition: "all .12s" }}>{d}</button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* generic Aevia-style shell reused by the three new games */
function SimpleInstructions({ T, title, subtitle, about, tips, onStart, best }) {
  const card = { background: "#fff", border: `1.5px solid ${T.edge}`, borderRadius: 14, padding: "20px 24px", marginBottom: 18 };
  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "20px 20px 60px" }}>
      <div style={{ background: `linear-gradient(120deg, ${T.heroA}, ${T.heroB})`, borderRadius: 16, padding: "26px", textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: T.ink }}>{title}</div>
        <div style={{ fontFamily: FONT, fontSize: 15, color: T.sub }}>{subtitle}</div>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: T.ink, fontSize: 17, margin: "0 0 8px" }}>About This Test</h3>
        <p style={{ fontFamily: FONT, color: T.sub, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
          {about}{best != null ? ` Best so far: ${best} correct.` : ""}
        </p>
      </div>
      <div style={card}>
        <h3 style={{ fontFamily: FONT, color: T.ink, fontSize: 17, margin: "0 0 10px" }}>Tips</h3>
        {tips.map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", marginBottom: 6 }}>
            <span style={{ color: T.accent, fontSize: 17, lineHeight: 1 }}>•</span>
            <span style={{ fontFamily: FONT, fontSize: 14, color: T.sub, lineHeight: 1.6 }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center" }}>
        <button onClick={onStart}
          style={{ fontFamily: FONT, fontWeight: 700, fontSize: 16, letterSpacing: 2, background: T.accent, color: "#fff", border: "none", borderRadius: 12, padding: "15px 42px" }}>
          ▶&nbsp;&nbsp;START GAME
        </button>
        <div style={{ fontFamily: FONT, fontSize: 12, color: T.sub, marginTop: 10 }}>Press ESC during the game to exit.</div>
      </div>
    </div>
  );
}

function SimpleResults({ T, res, minutes, onRetry, onExit }) {
  return (
    <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 16px" }}>
      <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 14px rgba(0,0,0,.08)", padding: "38px 30px", textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 13, letterSpacing: 3, color: T.accent, textTransform: "uppercase" }}>Test complete</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: T.ink, margin: "8px 0 2px" }}>{res.ok}</div>
        <div style={{ fontFamily: FONT, fontSize: 14.5, color: T.sub, marginBottom: 20 }}>
          correct in {minutes} minutes · {res.tries} attempted · {res.tries ? Math.round((res.ok / res.tries) * 100) : 0}% accuracy
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button onClick={onRetry} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 15, background: T.accent, color: "#fff", border: "none", borderRadius: 10, padding: "12px 28px" }}>▶ PLAY AGAIN</button>
          <button onClick={onExit} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, background: "#fff", color: T.ink, border: `1.5px solid ${T.edge}`, borderRadius: 10, padding: "12px 22px" }}>Dashboard</button>
        </div>
      </div>
    </div>
  );
}

function makeSimpleApp(T, title, subtitle, about, tips, GameComp, minutes) {
  return function SimpleApp({ onExit, best, onBest }) {
    const [screen, setScreen] = useState("instructions");
    const [res, setRes] = useState(null);
    const handleDone = useCallback((r) => { setRes(r); onBest(r.ok); setScreen("results"); }, [onBest]);
    return (
      <div style={{ minHeight: "100vh", background: T.cream }}>
        <div style={{ background: "#fff", borderBottom: `1px solid ${T.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: T.sub, background: "transparent", border: "none" }}>← Dashboard</button>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: T.ink }}>{title}</span>
          <span style={{ width: 90 }} />
        </div>
        {screen === "instructions" && <SimpleInstructions T={T} title={title} subtitle={subtitle} about={about} tips={tips} onStart={() => setScreen("game")} best={best} />}
        {screen === "game" && <GameComp onExit={() => setScreen("instructions")} onDone={handleDone} />}
        {screen === "results" && res && <SimpleResults T={T} res={res} minutes={minutes} onRetry={() => setScreen("game")} onExit={onExit} />}
      </div>
    );
  };
}

const SpApp = makeSimpleApp(SP, "Rotated Figure", "Spatial Reasoning Test · spr style",
  "A figure is shown on a grid. Exactly one option is the same figure rotated; the other three are mirror images. Mirrors feel right — that's the trap. Wrong picks reveal the correct rotation in green. You have 2 minutes.",
  ["Pick one distinctive corner of the figure and rotate just that in your head.",
   "If an option needs a flip to match, it's a mirror — wrong.",
   "This module punishes guessing; take the extra half-second."],
  SpGame, 2);

const EqApp = makeSimpleApp(EQ, "Missing Number", "Applied Numeracy · eql style open answer",
  "An equation appears with a missing value — no options to lean on. Type the number on the keypad and confirm. Addition, subtraction, multiplication and division. Questions do not repeat across plays in a session. You have 2 minutes.",
  ["Open answer means no elimination strategy — compute, don't guess.",
   "For ? ÷ b = m, the answer is m × b. Reverse the operation.",
   "Use your physical keyboard's digits and Enter for speed."],
  EqGame, 2);

const NvApp = makeSimpleApp(NV, "Driver's Seat", "Sense of Direction Test · nav style",
  "You're told a vehicle's starting direction and a sequence of turns as the driver experiences them. Name the final direction. Sequences grow from 3 to 6 turns as you progress. You have 2 minutes.",
  ["Don't visualize the map — BE the driver. Rotate yourself, not the world.",
   "Left = −90°, right = +90°, straight = no change. Chain them mentally.",
   "Wrong answers reveal the correct direction in green."],
  NvGame, 2);

/* ================================================================
   FAST SIMULATOR PREP (ADAPT) — briefing pack, not a scored game
   ================================================================ */

function FsApp({ onExit }) {
  const B = { ink: "#2B2B2B", sub: "#5F6368", blue: "#3B9AE1", soft: "#D6EAF8", edge: "#C7E2F4" };
  const sections = [
    ["What FAST assesses", "The ADAPT FAST (Fixed-base Aptitude Skills Test) is a simplified flight-simulator exercise. Assessors watch your basic handling, instrument scan, workload management and how quickly you learn corrections — not perfection. Nobody expects you to fly like a pilot yet."],
    ["The typical profile", "Expect a scripted sequence: a takeoff, a climb to an assigned altitude, holding straight-and-level flight, timed rate-one turns onto given headings, and a guided descent or simple approach. Instructions come step by step — listen, read back, execute."],
    ["Instrument scan", "Cycle your eyes continuously: attitude indicator → altimeter → heading → speed → back to attitude. Fixating on one instrument is the most common failure mode. The Co-Ordination and Tube Flight modules here train exactly this divided attention."],
    ["Control technique", "Small, smooth inputs beat large corrections. The sim has inertia: make a small change, wait, observe, adjust. Chasing the needles with big movements creates oscillations that assessors notice immediately."],
    ["Rate-one turns", "A rate-one turn is 3 degrees per second — a 90 degree heading change takes 30 seconds. Roll to roughly 15-20 degrees of bank, hold it, and start rolling out about 10 degrees before the target heading."],
    ["On the day", "Sleep well, arrive early, and treat every instruction as a checklist item: acknowledge, execute, confirm. If you make an error, correct it calmly and move on — recovery matters more than the mistake."],
  ];
  return (
    <div style={{ minHeight: "100vh", background: "#FCFCF2" }}>
      <div style={{ background: "#fff", borderBottom: `1px solid ${B.edge}`, padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={onExit} style={{ fontFamily: FONT, fontSize: 14, color: B.sub, background: "transparent", border: "none" }}>← Dashboard</button>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: B.ink }}>FAST Simulator Prep</span>
        <span style={{ width: 90 }} />
      </div>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "26px 20px 60px" }}>
        <div style={{ background: `linear-gradient(120deg, #D9E6F2, #E7EBEF)`, borderRadius: 16, padding: "24px 26px", marginBottom: 22 }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: B.ink }}>Fixed-Base Simulator Briefing Pack</div>
          <div style={{ fontFamily: FONT, fontSize: 14.5, color: B.sub, marginTop: 4 }}>The IndiGo Cadet assessment day ends with a sim exercise. Here's what to expect and how to prepare.</div>
        </div>
        {sections.map(([t, d], i) => (
          <div key={i} style={{ background: "#fff", border: `1.5px solid ${B.edge}`, borderRadius: 14, padding: "18px 22px", marginBottom: 14 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: B.blue, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT, fontWeight: 700, fontSize: 14 }}>{i + 1}</span>
              <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 16.5, color: B.ink }}>{t}</span>
            </div>
            <p style={{ fontFamily: FONT, fontSize: 14.5, color: B.sub, lineHeight: 1.7, margin: 0 }}>{d}</p>
          </div>
        ))}
        <div style={{ background: B.soft, border: `1px solid ${B.edge}`, borderRadius: 12, padding: "16px 20px", fontFamily: FONT, fontSize: 14.5, color: B.ink }}>
          Practise the transferable skills now: <strong>Co-Ordination Test</strong> for smooth control inputs, <strong>Tube Flight</strong> for spatial awareness with speed management, and <strong>Multitasking</strong> for divided attention.
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   MAIN APP — routing + best scores
   ================================================================ */

export default function App() {
  const [route, setRoute] = useState({ view: "home" }); // home | exam | game
  const [best, setBest] = useState({});
  useEffect(() => { setBest(loadBest()); }, []);
  const saveBest = (id) => (score) => {
    setBest((b) => {
      const next = { ...b, [id]: b[id] == null ? score : Math.max(b[id], score) };
      return next;
    });
    /* persist immediately, independent of state batching */
    upsertBest(id, score);
  };

  const backToExam = () => setRoute((r) => ({ view: "exam", examId: r.examId || "cute" }));

  return (
    <div style={{ minHeight: "100vh", background: D.bg }}>
      <Fonts />
      {route.view !== "game" && (
        <TopNav
          onHome={() => setRoute({ view: "home" })}
          crumb={route.view === "exam" ? EXAMS.find((e) => e.id === route.examId).name : null}
        />
      )}
      {route.view === "home" && <Home onPickExam={(id) => setRoute({ view: "exam", examId: id })} />}
      {route.view === "exam" && (
        <ExamPage
          examId={route.examId}
          best={best}
          onPlay={(gameId) => setRoute({ view: "game", examId: route.examId, gameId })}
          onHome={() => setRoute({ view: "home" })}
        />
      )}
      {route.view === "game" && route.gameId === "rbi" && (
        <RbApp onExit={backToExam} best={best.rbi} onBest={saveBest("rbi")} />
      )}
      {route.view === "game" && route.gameId === "coord" && (
        <CoApp onExit={backToExam} best={best.coord} onBest={saveBest("coord")} />
      )}
      {route.view === "game" && route.gameId === "multi" && (
        <MuApp onExit={backToExam} best={best.multi} onBest={saveBest("multi")} />
      )}
      {route.view === "game" && route.gameId === "dots" && (
        <DtApp onExit={backToExam} best={best.dots} onBest={saveBest("dots")} />
      )}
      {route.view === "game" && route.gameId === "rt" && (
        <RrApp onExit={backToExam} best={best.rt} onBest={saveBest("rt")} />
      )}
      {route.view === "game" && route.gameId === "tube" && (
        <TfApp onExit={backToExam} best={best.tube} onBest={saveBest("tube")} />
      )}
      {route.view === "game" && route.gameId === "quant" && (
        <QtApp onExit={backToExam} best={best.quant} onBest={saveBest("quant")} />
      )}
      {route.view === "game" && route.gameId === "syn" && (
        <SyApp onExit={backToExam} best={best.syn} onBest={saveBest("syn")} />
      )}
      {route.view === "game" && route.gameId === "spr" && (
        <SpApp onExit={backToExam} best={best.spr} onBest={saveBest("spr")} />
      )}
      {route.view === "game" && route.gameId === "eql" && (
        <EqApp onExit={backToExam} best={best.eql} onBest={saveBest("eql")} />
      )}
      {route.view === "game" && route.gameId === "navq" && (
        <NvApp onExit={backToExam} best={best.navq} onBest={saveBest("navq")} />
      )}
      {route.view === "game" && route.gameId === "fast" && (
        <FsApp onExit={backToExam} />
      )}
    </div>
  );
}
