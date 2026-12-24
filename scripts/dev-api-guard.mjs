// `next dev` must only talk to a backend on this computer. A real server address in dev mode is how
// test orders and test edits end up in the live database, so the app refuses to start instead.
// The address itself is not printed.
export function checkDevApiUrl(url, isDev) {
  if (!isDev) return;
  if (!url) {
    throw new Error("NEXT_PUBLIC_API_URL is not set. Put the local backend address in .env.local (see .env.example) and start again.");
  }
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    throw new Error("NEXT_PUBLIC_API_URL is not a valid address. Fix it in .env.local and start again.");
  }
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not a local backend. Dev mode only runs against a backend on this computer, so nothing here can touch real data. Set it to the local backend in .env.local and start again."
    );
  }
}
