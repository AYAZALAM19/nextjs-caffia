// Checks that every sitemap URL and every internal link found on those pages answers 200
// (a redirect or a 404 is reported, because internal links should point at the final URL).
//
//   node scripts/check-links.mjs                      # against http://localhost:3000
//   node scripts/check-links.mjs https://caffia.in    # against the live site
//
// The sitemap lists https://caffia.in/... URLs; they are re-pointed at the base you pass, so the
// same check works on localhost. Exits with code 1 when anything fails.

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const SKIP = [/^\/_next\//, /^\/api\//, /^\/(profile|checkout|thank-you)(\/|$)/, /\.[a-z0-9]{2,5}$/i];
const CONCURRENCY = 6;

const status = async (url) => {
  try {
    const res = await fetch(url, { redirect: "manual", headers: { "user-agent": "caffia-link-check" } });
    const body = res.status === 200 && /text\/html|xml/.test(res.headers.get("content-type") ?? "") ? await res.text() : "";
    return { code: res.status, to: res.headers.get("location"), body };
  } catch (error) {
    return { code: 0, to: String(error.cause?.code ?? error.message), body: "" };
  }
};

const pool = async (items, work) => {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await work(queue.shift());
    })
  );
};

const sitemap = await status(`${base}/sitemap.xml`);
if (sitemap.code !== 200) {
  console.error(`Could not read ${base}/sitemap.xml (${sitemap.code} ${sitemap.to ?? ""})`);
  process.exit(1);
}
const sitemapPaths = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

if (sitemapPaths.length === 0) {
  console.error("The sitemap has no URLs, so nothing was checked.");
  process.exit(1);
}

const failures = [];
const checked = new Map(); // path -> result
const links = new Map(); // path -> pages that link to it

const check = async (path, from) => {
  if (!checked.has(path)) {
    const res = await status(base + path);
    checked.set(path, res);
    if (res.code !== 200) failures.push({ path, code: res.code, to: res.to, from: [] });
    return res;
  }
  return checked.get(path);
};

await pool(sitemapPaths, async (path) => {
  const res = await check(path, "sitemap");
  for (const m of res.body.matchAll(/<a\b[^>]*?\shref="(\/[^"#?]*)/g)) {
    const target = m[1].replace(/\/$/, "") || "/";
    if (SKIP.some((re) => re.test(target))) continue;
    if (!links.has(target)) links.set(target, new Set());
    links.get(target).add(path);
  }
});

await pool([...links.keys()], async (path) => {
  await check(path);
});

for (const f of failures) f.from = [...(links.get(f.path) ?? (sitemapPaths.includes(f.path) ? ["sitemap.xml"] : []))].slice(0, 4);

const total = checked.size;
if (failures.length === 0) {
  console.log(`OK: ${total} URLs (${sitemapPaths.length} from the sitemap) all returned 200.`);
} else {
  console.error(`${failures.length} of ${total} URLs did not return 200:\n`);
  for (const f of failures) {
    console.error(`  ${f.code || "ERR"}  ${f.path}${f.to ? `  ->  ${f.to}` : ""}\n        linked from: ${f.from.join(", ") || "-"}`);
  }
  process.exit(1);
}
