// Marks our own team's visits so GA4 can filter them out. ?internal=1 turns it on for this browser,
// ?internal=0 turns it off.
//
// This must run before GA's `config` call so the first page_view is marked too. A plain inline script
// runs while the HTML is parsed; the GA scripts only run after the page is interactive. gtag is kept
// local: a global one would make events look ready to send before GA is configured.
export const internalTrafficScript = `(function(){
  var param = new URLSearchParams(location.search).get("internal");
  var internal = param === "1";
  try {
    if (param === "1") localStorage.setItem("caffia_internal", "1");
    if (param === "0") localStorage.removeItem("caffia_internal");
    internal = localStorage.getItem("caffia_internal") === "1";
  } catch (e) {}
  if (!internal) return;
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  gtag("set", { traffic_type: "internal" });
})();`;

export default function InternalTraffic() {
  return <script dangerouslySetInnerHTML={{ __html: internalTrafficScript }} />;
}
