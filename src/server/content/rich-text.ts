import type { Prisma } from "@prisma/client";

export type StorySection = {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: { language?: string; content: string };
};

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Builds a TipTap-compatible JSON doc and a matching cached HTML render from
 * the same structured input, so the editor and the fast public read view
 * never drift out of sync.
 */
export function buildStory(sections: StorySection[]): { json: Prisma.InputJsonValue; html: string } {
  const content: Prisma.InputJsonValue[] = [];
  const html: string[] = [];

  for (const section of sections) {
    if (section.heading) {
      content.push({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: section.heading }] });
      html.push(`<h2>${escapeHtml(section.heading)}</h2>`);
    }
    for (const paragraph of section.paragraphs ?? []) {
      content.push({ type: "paragraph", content: [{ type: "text", text: paragraph }] });
      html.push(`<p>${escapeHtml(paragraph)}</p>`);
    }
    if (section.bullets?.length) {
      content.push({
        type: "bulletList",
        content: section.bullets.map((item) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: item }] }],
        })),
      });
      html.push(`<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`);
    }
    if (section.code) {
      content.push({
        type: "codeBlock",
        attrs: { language: section.code.language ?? null },
        content: [{ type: "text", text: section.code.content }],
      });
      html.push(`<pre><code>${escapeHtml(section.code.content)}</code></pre>`);
    }
  }

  return {
    json: { type: "doc", content },
    html: html.join("\n"),
  };
}

export function emptyDoc() {
  return { type: "doc", content: [{ type: "paragraph" }] };
}
