export const metadata = {
  title: "ADAPT Test Practice — IndiGo Cadet Pilot Program | PilotPrep",
  description:
    "Free practice for the Symbiotics ADAPT assessment used in the IndiGo Cadet Pilot Program. Co-Ordination, Multitasking, Tube Flight, Relative Bearing and FAST simulator briefing.",
};

const wrap = { maxWidth: 820, margin: "0 auto", padding: "40px 20px 80px", fontFamily: "'Poppins', sans-serif", color: "#20242B" };
const h1 = { fontSize: 32, fontWeight: 700, margin: "0 0 12px" };
const p = { fontSize: 16, lineHeight: 1.7, color: "#4A4F58" };
const h2 = { fontSize: 22, fontWeight: 700, margin: "36px 0 12px" };
const card = { background: "#fff", border: "1px solid #E4E7EC", borderRadius: 12, padding: "16px 20px", marginBottom: 10 };
const cta = { display: "inline-block", background: "#2E6FD8", color: "#fff", fontWeight: 700, padding: "14px 32px", borderRadius: 10, marginTop: 20, letterSpacing: 1 };

export default function AdaptPage() {
  return (
    <div style={wrap}>
      <a href="/" style={{ fontSize: 14, color: "#5C6470" }}>← Back to PilotPrep</a>
      <h1 style={h1}>ADAPT — IndiGo Cadet Pilot Test Practice</h1>
      <p style={p}>
        The IndiGo Cadet Pilot Program selection uses the Symbiotics ADAPT computer-based assessment battery,
        administered through CAE. Candidates face psychomotor co-ordination, multitasking, cognitive and
        numerical modules, followed by a group exercise, HR interview and a fixed-base simulator (FAST) assessment.
      </p>
      <p style={p}>
        PilotPrep gives you free timed practice for every core ADAPT module, plus a briefing pack for the sim day.
        Your best scores are saved on your device.
      </p>
      <a href="/" style={cta}>▶ Start practising</a>

      <h2 style={h2}>Modules available</h2>
      {[
        ["Co-Ordination Test", "Keep a ball on a crosshair while a plate tilts. Two 20-second practice runs, then a 3-minute scored assessment. Joystick or keyboard."],
        ["Multitasking", "Verify math equations, spot duplicate icons, and dodge oncoming obstacles — all at once. 2 minutes."],
        ["Tube Flight", "3D tunnel with spinning obstacles. Manage speed while threading each gate. 3 minutes."],
        ["Relative Bearing Indicator", "Instrument reading — GYRO and RBI dials, zones and flying direction. 4 minutes."],
        ["FAST Simulator Briefing", "What to expect on sim day, instrument scan technique, rate-one turn arithmetic and assessment-day advice."],
      ].map(([n, d]) => (
        <div key={n} style={card}>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>{n}</div>
          <div style={{ fontSize: 14, color: "#5C6470", lineHeight: 1.6 }}>{d}</div>
        </div>
      ))}

      <h2 style={h2}>The IndiGo Cadet stages</h2>
      <p style={p}>
        The selection typically runs as: ADAPT computer battery → group discussion or exercise → HR interview → simulator
        assessment. The ADAPT modules are non-negotiable gatekeepers — you must clear the aptitude cut-off to progress.
        Simulator performance is judged on learning speed and discipline, not perfection.
      </p>
      <p style={p}>
        Independent practice material inspired by publicly described test formats. Not affiliated with Symbiotics,
        CAE, IndiGo or any airline.
      </p>
    </div>
  );
}
