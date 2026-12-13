import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Faq from "@/components/Faq";

const items = [
  { q: "Can I make cold coffee?", a: "Yes, with cold milk and ice." },
  { q: "Does it contain sugar?", a: "" }, // answer still TODO, must not be shown
];

const render = (props: object) => renderToStaticMarkup(createElement(Faq, props as any));

describe("Faq component", () => {
  it("renders an h2 title and each question as details > summary > h3", () => {
    const html = render({ title: "Coffee FAQs", items });
    expect(html).toContain("<h2");
    expect(html).toContain("Coffee FAQs");
    expect(html).toMatch(/<details[^>]*><summary[^>]*><h3[^>]*>Can I make cold coffee\?<\/h3><\/summary><p[^>]*>Yes, with cold milk and ice\.<\/p><\/details>/);
  });

  it("hides questions that have no answer yet, in the page and in the JSON-LD", () => {
    const html = render({ title: "FAQs", items });
    expect(html).not.toContain("Does it contain sugar?");
  });

  it("builds FAQPage JSON-LD whose text matches the visible text exactly", () => {
    const html = render({ title: "FAQs", items });
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1].replace(/\\u003c/g, "<"));
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity).toHaveLength(1);
    expect(ld.mainEntity[0].name).toBe("Can I make cold coffee?");
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe("Yes, with cold milk and ice.");
  });

  it("renders nothing when no question has an answer", () => {
    expect(render({ title: "FAQs", items: [{ q: "Q?", a: "" }] })).toBe("");
    expect(render({ title: "FAQs", items: undefined })).toBe("");
  });
});
