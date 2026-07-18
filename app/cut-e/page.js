export const metadata = {
  title: "CUT-E Pilot Aptitude Test Practice — Free Online | PilotPrep",
  description:
    "Practice CUT-E (Aon) pilot aptitude tests used by Air India Cadet and international cadet programs. Free timed modules: Relative Bearing, Moving Dots, Reaction Rate, Maths, Synonyms and more.",
};

const wrap = { maxWidth: 820, margin: "0 auto", padding: "40px 20px 80px", fontFamily: "'Poppins', sans-serif", color: "#20242B" };
const h1 = { fontSize: 32, fontWeight: 700, margin: "0 0 12px" };
const p = { fontSize: 16, lineHeight: 1.7, color: "#4A4F58" };
const h2 = { fontSize: 22, fontWeight: 700, margin: "36px 0 12px" };
const card = { background: "#fff", border: "1px solid #E4E7EC", borderRadius: 12, padding: "16px 20px", marginBottom: 10 };
const cta = { display: "inline-block", background: "#F7B500", color: "#3A2E00", fontWeight: 700, padding: "14px 32px", borderRadius: 10, marginTop: 20, letterSpacing: 1 };

export default function CutePage() {
  return (
    <div style={wrap}>
      <a href="/" style={{ fontSize: 14, color: "#5C6470" }}>← Back to PilotPrep</a>
      <h1 style={h1}>CUT-E Pilot Aptitude Test — Free Practice</h1>
      <p style={p}>
        CUT-E (now Aon Assessment Solutions) publishes the pilot aptitude battery used by many carriers, including
        the Air India Cadet selection and several international cadet programs. The battery tests spatial orientation,
        monitoring ability, reaction speed, impulse control, applied numeracy and verbal reasoning — all under strict time pressure.
      </p>
      <p style={p}>
        PilotPrep gives you free timed practice for each module, built to the exact mechanics candidates report from the real assessment.
        No signup. Your best scores are saved on your device.
      </p>
      <a href="/" style={cta}>▶ Start practising</a>

      <h2 style={h2}>Modules available</h2>
      {[
        ["Relative Bearing Indicator", "GYRO and RBI dials. Identify the aircraft's zone relative to a station and its flying direction. 4 minutes."],
        ["Moving Dots", "Count fast-moving dots inside a circular display. Difficulty adapts to your accuracy. 4 minutes."],
        ["Reaction Rate", "Two shapes appear side by side. Press EQUAL only when they match — impulse control matters. 3 minutes."],
        ["Tube Flight", "Steer through a 3D tunnel of spinning obstacles while managing your speed. 3 minutes."],
        ["Maths & Quant", "Applied numeracy: speed-distance-time, fuel, percentages, ratios, series, arrival-time arithmetic. 4 minutes."],
        ["English Synonyms", "Pick the closest synonym. 100-word bank including aviation vocabulary. 3 minutes."],
        ["Rotated Figure", "Find the true rotation of a figure; mirror images are traps. 2 minutes."],
        ["Missing Number", "Open-answer equations, no options to lean on. 2 minutes."],
      ].map(([n, d]) => (
        <div key={n} style={card}>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>{n}</div>
          <div style={{ fontSize: 14, color: "#5C6470", lineHeight: 1.6 }}>{d}</div>
        </div>
      ))}

      <h2 style={h2}>How to prepare</h2>
      <p style={p}>
        The CUT-E battery is not primarily a knowledge test — it measures processing speed, spatial reasoning and
        the ability to work accurately under time pressure. The best preparation is repeated timed practice on the exact
        module formats. Take one module a day, review your errors, and track your score trend across weeks.
      </p>
      <p style={p}>
        Independent practice material inspired by publicly described test formats. Not affiliated with, endorsed by,
        or containing content from Aon plc, cut-e, Air India or any airline.
      </p>
    </div>
  );
}
