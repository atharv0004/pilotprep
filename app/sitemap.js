export default function sitemap() {
  const base = "https://YOUR-DOMAIN.com"; // change to your real domain after deploy
  const now = new Date().toISOString();
  return [
    { url: `${base}/`, lastModified: now, priority: 1.0 },
    { url: `${base}/cut-e`, lastModified: now, priority: 0.9 },
    { url: `${base}/adapt`, lastModified: now, priority: 0.9 },
    { url: `${base}/about`, lastModified: now, priority: 0.5 },
  ];
}
