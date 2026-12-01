import { Editor } from "@tiptap/core";
import { generateHTML, generateJSON } from "@tiptap/html";
import { PuckRichText } from "../extension";
import { isSafeUri } from "../lib/sanitize-uri";

const make = (content: string, options: any = {}) =>
  new Editor({ extensions: [PuckRichText.configure(options)], content });

describe("isSafeUri", () => {
  it.each([
    "http://example.com",
    "https://example.com/a?b=1#c",
    "HTTPS://EXAMPLE.COM",
    "mailto:a@b.co",
    "tel:+15551234",
    "/relative/path",
    "./a",
    "../a",
    "#anchor",
    "?q=1",
    "page.html",
  ])("allows %s", (uri) => expect(isSafeUri(uri)).toBe(true));

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    " javascript:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "\u0001javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "",
    undefined,
    null,
  ])("rejects %p", (uri) => expect(isSafeUri(uri as any)).toBe(false));
});

describe("richtext link", () => {
  it("sets an https link in the editor", () => {
    const editor = make("<p>hello</p>");
    editor.commands.selectAll();
    editor.commands.setLink({ href: "https://example.com" });
    expect(editor.getHTML()).toContain('href="https://example.com"');
  });

  it("rejects a javascript: link set through the editor", () => {
    const editor = make("<p>hello</p>");
    editor.commands.selectAll();
    expect(editor.commands.setLink({ href: "javascript:alert(1)" })).toBe(
      false
    );
    expect(editor.getHTML()).not.toMatch(/javascript:/i);
    expect(editor.getHTML()).not.toContain("<a");
  });

  it("drops javascript: links from stored content", () => {
    const editor = make('<p><a href="javascript:alert(1)">x</a> ok</p>');
    expect(editor.getHTML()).not.toMatch(/javascript:/i);
    expect(editor.getHTML()).toContain("ok");
  });

  it("drops javascript: links on the render path", () => {
    const extensions = [PuckRichText.configure({})];
    const json = generateJSON(
      '<p><a href="java&#9;script:alert(1)">x</a><a href="/ok">y</a></p>',
      extensions
    );
    const html = generateHTML(json, extensions);
    expect(html).not.toMatch(/script:/i);
    expect(html).toContain('href="/ok"');
  });

  it("does not let a custom isAllowedUri widen the allowed URLs", () => {
    const editor = make('<p><a href="javascript:alert(1)">x</a></p>', {
      link: { isAllowedUri: () => true },
    });
    expect(editor.getHTML()).not.toMatch(/javascript:/i);
  });

  it("can be opted out with link: false", () => {
    const editor = make('<p><a href="https://example.com">x</a></p>', {
      link: false,
    });
    expect(editor.getHTML()).not.toContain("<a");
    expect(editor.commands.setLink).toBeUndefined();
  });
});
