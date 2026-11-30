import { act, fireEvent, render, screen } from "@testing-library/react";
import { Link } from "../controls/Link";
import { ControlContext } from "../lib/use-control-context";

const makeEditor = (href = "") => {
  const calls: string[] = [];
  const chain: any = {
    focus: () => chain,
    extendMarkRange: () => chain,
    unsetLink: () => (calls.push("unset"), chain),
    setLink: ({ href }: { href: string }) => (calls.push(`set:${href}`), chain),
    run: () => true,
  };
  return {
    calls,
    editor: { getAttributes: () => ({ href }), chain: () => chain } as any,
  };
};

const setup = (prompt: string | null, options: any = undefined) => {
  const { editor, calls } = makeEditor();
  jest.spyOn(window, "prompt").mockReturnValue(prompt);
  render(
    <ControlContext.Provider
      value={{
        editor,
        editorState: { canLink: true } as any,
        inline: false,
        readOnly: false,
        options,
      }}
    >
      <Link />
    </ControlContext.Provider>
  );
  return calls;
};

describe("RichTextMenu.Link", () => {
  afterEach(() => jest.restoreAllMocks());

  it("sets a valid link", async () => {
    const calls = setup(" https://example.com ");
    await act(async () => {
      fireEvent.click(screen.getByTitle("Link"));
    });
    expect(calls).toEqual(["set:https://example.com"]);
  });

  it("refuses a javascript: link", async () => {
    const calls = setup("javascript:alert(1)");
    await act(async () => {
      fireEvent.click(screen.getByTitle("Link"));
    });
    expect(calls).toEqual([]);
  });

  it("removes the link on an empty value", async () => {
    const calls = setup("");
    await act(async () => {
      fireEvent.click(screen.getByTitle("Link"));
    });
    expect(calls).toEqual(["unset"]);
  });

  it("does nothing when the prompt is cancelled", async () => {
    const calls = setup(null);
    await act(async () => {
      fireEvent.click(screen.getByTitle("Link"));
    });
    expect(calls).toEqual([]);
  });

  it("renders nothing when opted out with link: false", async () => {
    setup("https://example.com", { link: false });
    expect(screen.queryByTitle("Link")).toBeNull();
  });
});
