import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ViewportControls } from "../index";

jest.mock("../styles.module.css");

describe("ViewportControls zoom select", () => {
  it("has an accessible name", () => {
    render(
      <ViewportControls
        autoZoom={1}
        zoom={1}
        onViewportChange={() => {}}
        onZoom={() => {}}
      />
    );

    expect(
      screen.getByRole("combobox", { name: "Zoom level" })
    ).toBeInTheDocument();
  });
});
