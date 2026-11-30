import "../../../lib/__tests__/helpers/resize-observer-stub";
import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ExternalInput } from "../index";

jest.mock("../styles.module.css");

const field = {
  type: "external" as const,
  fetchList: async () => [{ title: "One" }],
  getItemSummary: (item: any) => item.title,
};

describe("ExternalInput detach button", () => {
  it("has an accessible name when a value is selected", async () => {
    await act(async () => {
      render(
        <ExternalInput
          id="x"
          field={field}
          value={{ title: "One" }}
          onChange={() => {}}
        />
      );
    });

    expect(
      screen.getByRole("button", { name: "Detach external item" })
    ).toBeInTheDocument();
  });

  it("is not rendered without a value", async () => {
    await act(async () => {
      render(
        <ExternalInput id="x" field={field} value={null} onChange={() => {}} />
      );
    });

    expect(
      screen.queryByRole("button", { name: "Detach external item" })
    ).not.toBeInTheDocument();
  });
});
