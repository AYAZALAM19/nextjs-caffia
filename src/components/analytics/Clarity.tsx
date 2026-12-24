import Script from "next/script";

// Microsoft Clarity (session recordings and heatmaps). Loads only when NEXT_PUBLIC_CLARITY_ID is
// set for the environment. It is read when the site is built, so redeploy after changing it.
// Project ids are short letters and digits; anything else is ignored rather than put in a script.
export function clarityScript(id: string | undefined) {
  if (!id || !/^[a-z0-9]{3,32}$/i.test(id)) return null;
  // The snippet checks the address itself: a production build served from localhost (`next start`)
  // or any other host is not a customer. Our own browsers set localStorage caffia_internal=1.
  return `(function(c,l,a,r,i,t,y){
  var h=location.hostname;
  if(h!=="caffia.in"&&h!=="www.caffia.in")return;
  try{if(localStorage.getItem("caffia_internal")==="1")return;}catch(e){}
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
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
