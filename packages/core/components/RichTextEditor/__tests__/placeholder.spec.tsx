import { Editor } from "@tiptap/core";
import { PuckRichText } from "../extension";
import { Placeholder } from "../lib/placeholder";

const make = (
  content: string,
  placeholder = "Write something",
  editable = true
) => {
  const element = document.createElement("div");
  document.body.appendChild(element);

  return new Editor({
    element,
    editable,
    extensions: [
      PuckRichText.configure({}),
      Placeholder.configure({ placeholder }),
    ],
    content,
  });
};

describe("richtext placeholder", () => {
  it("decorates the empty first block with the placeholder", () => {
    const editor = make("");
    const p = editor.view.dom.querySelector("p");
    expect(p?.getAttribute("data-placeholder")).toBe("Write something");
    expect(p?.classList.contains("is-editor-empty")).toBe(true);
  });

  it("does not change the stored content", () => {
    expect(make("").getHTML()).toBe("<p></p>");
  });

  it("hides the placeholder once there is content", () => {
    const editor = make("<p>hi</p>");
    expect(editor.view.dom.querySelector("[data-placeholder]")).toBeNull();
  });

  it("shows it again when the content is cleared", () => {
    const editor = make("<p>hi</p>");
    editor.commands.clearContent();
    expect(
      editor.view.dom.querySelector("p")?.getAttribute("data-placeholder")
    ).toBe("Write something");
  });

  it("renders nothing when no placeholder is set", () => {
    const editor = make("", "");
    expect(editor.view.dom.querySelector("[data-placeholder]")).toBeNull();
  });

  it("is hidden when the editor is read-only", () => {
    const editor = make("", "Write something", false);
    expect(editor.view.dom.querySelector("[data-placeholder]")).toBeNull();
  });
});
