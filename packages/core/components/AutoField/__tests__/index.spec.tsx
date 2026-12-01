class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

import { fireEvent, render } from "@testing-library/react";
import "@testing-library/jest-dom";
import { useState } from "react";
import { AutoField } from "../index";

describe("AutoField id prop", () => {
  it("applies a provided id to the input element", () => {
    const { container } = render(
      <AutoField
        id="my-custom-id"
        field={{ type: "text" }}
        value="Custom ID test"
        onChange={jest.fn()}
      />
    );

    const input = container.querySelector<HTMLInputElement>(
      'input[id="my-custom-id"]'
    );
    expect(input).not.toBeNull();
    expect(input!.value).toBe("Custom ID test");
  });

  it("generates an id when none is provided", () => {
    const { container } = render(
      <AutoField field={{ type: "text" }} value="x" onChange={jest.fn()} />
    );

    expect(container.querySelector("input")!.id).toBeTruthy();
  });

  it.each(["settings.title", "items[0].title"])(
    "still renders the value when the id is %s",
    (id) => {
      const { container } = render(
        <AutoField
          id={id}
          field={{ type: "text" }}
          value="Hello world"
          onChange={jest.fn()}
        />
      );

      const input = container.querySelector<HTMLInputElement>("input")!;
      expect(input.id).toBe(id);
      expect(input.value).toBe("Hello world");
    }
  );

  it("lets focus events bubble to parent elements", () => {
    const onParentFocus = jest.fn();

    const { container } = render(
      <div onFocus={onParentFocus}>
        <AutoField
          id="bubbling-test"
          field={{ type: "text" }}
          value="Focus me"
          onChange={jest.fn()}
        />
      </div>
    );

    fireEvent.focus(container.querySelector("input")!);
    expect(onParentFocus).toHaveBeenCalledTimes(1);
  });

  it("reflects controlled value updates while focused", () => {
    const Controlled = () => {
      const [value, setValue] = useState("abc");
      return (
        <AutoField
          id="controlled-field"
          field={{ type: "text" }}
          value={value}
          onChange={(v) => setValue((v || "").toUpperCase())}
        />
      );
    };

    const { container } = render(<Controlled />);
    const input = container.querySelector<HTMLInputElement>("input")!;

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "hello" } });

    expect(input.value).toBe("HELLO");
  });
});
