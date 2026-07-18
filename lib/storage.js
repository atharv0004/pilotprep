"use client";

/* ------- best-score persistence (per-device, no login needed) ------- */

const BEST_KEY = "pilotprep_best_v1";

export function loadBest() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveBest(scores) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(scores));
  } catch {
    /* quota or disabled — ignore */
  }
}

export function upsertBest(id, score) {
  const cur = loadBest();
  const next = { ...cur, [id]: cur[id] == null ? score : Math.max(cur[id], score) };
  saveBest(next);
  return next;
}

/* ------- visitor counter -------
   Uses countapi.mywebcount.com style free service (countapi.xyz).
   The FIRST hit on a namespace/key auto-creates it, so no signup needed.
   Change NAMESPACE to something unique BEFORE deploy so your counter
   isn't shared with anyone else who forks this file.               */

const NAMESPACE = "pilotprep_atharv_v1"; // <-- change me before deploy
const KEY = "total_visits";

const SESSION_FLAG = "pilotprep_counted_v1";

export async function bumpVisitor() {
  if (typeof window === "undefined") return null;
  try {
    /* only count once per browser session */
    const already = window.sessionStorage.getItem(SESSION_FLAG);
    const url = already
      ? `https://api.countapi.xyz/get/${NAMESPACE}/${KEY}`
      : `https://api.countapi.xyz/hit/${NAMESPACE}/${KEY}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!already) window.sessionStorage.setItem(SESSION_FLAG, "1");
    return typeof data.value === "number" ? data.value : null;
  } catch {
    return null;
  }
}
