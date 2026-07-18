"use client";
import { useEffect, useState } from "react";
import { bumpVisitor } from "../lib/storage";

export default function VisitorBadge() {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let cancelled = false;
    bumpVisitor().then((n) => { if (!cancelled) setCount(n); });
    return () => { cancelled = true; };
  }, []);

  if (count == null) return null;
  return (
    <div style={{
      position: "fixed", bottom: 12, right: 12, zIndex: 50,
      background: "rgba(22, 57, 92, 0.92)", color: "#fff",
      fontFamily: "'Poppins', sans-serif", fontSize: 12, fontWeight: 600,
      padding: "8px 14px", borderRadius: 20, letterSpacing: 0.5,
      boxShadow: "0 2px 8px rgba(0,0,0,.15)",
    }}>
      👁 {count.toLocaleString()} visits
    </div>
  );
}
