export const metadata = {
  title: "About PilotPrep — Free pilot aptitude test practice",
  description: "PilotPrep offers free timed practice for CUT-E and ADAPT style pilot aptitude tests used in India and internationally.",
};

const wrap = { maxWidth: 760, margin: "0 auto", padding: "40px 20px 80px", fontFamily: "'Poppins', sans-serif", color: "#20242B" };
const h1 = { fontSize: 32, fontWeight: 700, margin: "0 0 12px" };
const p = { fontSize: 16, lineHeight: 1.7, color: "#4A4F58" };
const h2 = { fontSize: 22, fontWeight: 700, margin: "32px 0 10px" };

export default function AboutPage() {
  return (
    <div style={wrap}>
      <a href="/" style={{ fontSize: 14, color: "#5C6470" }}>← Back to PilotPrep</a>
      <h1 style={h1}>About PilotPrep</h1>
      <p style={p}>
        PilotPrep is built for aviation aspirants in India preparing for the Air India Cadet, IndiGo Cadet
        and international cadet pilot selections. Every module is built to the mechanics of the actual
        assessment — the same instruments, the same timing, the same pressure.
      </p>
      <h2 style={h2}>Free forever, no signup</h2>
      <p style={p}>
        The core practice modules are free and always will be. Your best scores are saved on your device.
        No account required.
      </p>
      <h2 style={h2}>Disclaimer</h2>
      <p style={p}>
        Independent practice material inspired by publicly described test formats. Not affiliated with,
        endorsed by, or containing content from Aon plc, cut-e, Symbiotics, CAE, Air India, IndiGo or any
        other airline or assessment provider.
      </p>
    </div>
  );
}
