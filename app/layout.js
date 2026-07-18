import "./globals.css";
import VisitorBadge from "./VisitorBadge";

export const metadata = {
  title: "PilotPrep — CUT-E and ADAPT Pilot Aptitude Test Practice",
  description:
    "Practice for pilot aptitude tests used by Air India Cadet and IndiGo Cadet Pilot Program. Free CUT-E (Aon) and ADAPT (Symbiotics) style modules — relative bearing, moving dots, reaction rate, tube flight, multitasking, co-ordination, and more.",
  keywords: [
    "pilot aptitude test",
    "cut-e practice",
    "ADAPT test practice",
    "IndiGo cadet",
    "Air India cadet",
    "pilot exam India",
    "aptitude test for pilots",
  ],
  openGraph: {
    title: "PilotPrep — Practice for CUT-E and ADAPT pilot tests",
    description:
      "Free timed practice for Air India Cadet (CUT-E) and IndiGo Cadet (ADAPT) pilot aptitude tests.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <VisitorBadge />
      </body>
    </html>
  );
}
