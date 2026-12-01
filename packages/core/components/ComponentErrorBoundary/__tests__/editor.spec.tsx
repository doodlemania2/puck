class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;
window.matchMedia = ((query: string) => ({
  matches: true,
  media: query,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
})) as any;

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Config, Data } from "../../../types";
import { Puck } from "../../Puck";

const Boom = () => {
  throw new Error("kaboom");
};

describe("editor canvas error boundary", () => {
  it("shows a fallback for a throwing component and keeps others", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    const config: Config = {
      components: {
        Boom: { render: Boom },
        Ok: { render: () => <p>fine</p> },
      },
    };
    const data: Data = {
      root: { props: {} },
      content: [
        { type: "Boom", props: { id: "a" } },
        { type: "Ok", props: { id: "b" } },
      ],
    };

    render(<Puck config={config} data={data} iframe={{ enabled: false }} />);

    // The draggable wrapper has role="button", which hides descendant roles
    const fallback = await screen.findByText(/failed to render: kaboom/);
    expect(fallback.parentElement).toHaveTextContent("Boom");
    expect(screen.getByText("fine")).toBeInTheDocument();

    errorSpy.mockRestore();
  });
});
