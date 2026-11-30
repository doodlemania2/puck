import "../../../lib/__tests__/helpers/resize-observer-stub";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AutoField } from "../index";

jest.mock("../styles.module.css");

describe("ArrayField add button", () => {
  it("has an accessible name", () => {
    render(
      <AutoField
        field={{
          type: "array",
          arrayFields: { title: { type: "text" } },
        }}
        value={[]}
        onChange={() => {}}
      />
    );

    expect(
      screen.getByRole("button", { name: "Add item" })
    ).toBeInTheDocument();
  });
});
