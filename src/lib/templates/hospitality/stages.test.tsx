import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DEMO_SAMPLE_GUIDE } from "@/lib/stays/demo";
import { parsePageContent, TemplateView } from "@/lib/templates/registry";

const page = parsePageContent("hospitality", DEMO_SAMPLE_GUIDE.content);
if (!page) throw new Error("sample guide does not parse");

const render = (journeyStage?: "before" | "during") =>
  renderToStaticMarkup(
    <TemplateView name="Casa" page={page} journey={<p>stay</p>} journeyStage={journeyStage} />,
  );

describe("guide sections on a personal stay link", () => {
  it("tags every section with its stages and opens on the stay's stage", () => {
    const html = render("during");
    expect(html).toContain('data-journey-stage="during"');
    expect(html).toMatch(/data-stages="[a-z ]+"/);
    expect(html).toContain("Ver toda la guía");
  });

  it("leaves the public guide untouched", () => {
    const html = renderToStaticMarkup(<TemplateView name="Casa" page={page} />);
    expect(html).not.toContain("data-stages");
    expect(html).not.toContain("data-journey-stage");
    expect(html).not.toContain("Ver toda la guía");
  });

  it("shows every section after the stay", () => {
    const html = render(undefined);
    expect(html).not.toContain("data-stages");
  });
});
