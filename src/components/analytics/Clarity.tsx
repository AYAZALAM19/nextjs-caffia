import Script from "next/script";

// Microsoft Clarity (session recordings and heatmaps). Loads only when NEXT_PUBLIC_CLARITY_ID is
// set for the environment. It is read when the site is built, so redeploy after changing it.
// Project ids are short letters and digits; anything else is ignored rather than put in a script.
export function clarityScript(id: string | undefined) {
  if (!id || !/^[a-z0-9]{3,32}$/i.test(id)) return null;
  return `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", ${JSON.stringify(id)});`;
}

export default function Clarity() {
  // Record real visitors only: not `npm run dev` on localhost, not Vercel preview deployments.
  if (process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview") return null;
  const script = clarityScript(process.env.NEXT_PUBLIC_CLARITY_ID);
  if (!script) return null;
  return (
    <Script id="ms-clarity-init" strategy="afterInteractive">
      {script}
    </Script>
  );
}
