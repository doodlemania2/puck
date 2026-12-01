class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Config, Data } from "../../../types";
import { Render } from "../../Render";
import { Render as ServerRender } from "../../ServerRender";
import { ComponentErrorBoundary } from "../index";

const Boom = () => {
  throw new Error("kaboom");
};

const baseConfig = (extra: Record<string, any> = {}): Config => ({
  components: {
    Boom: { render: Boom, ...extra },
    Ok: { render: () => <p>fine</p> },
    Section: {
      fields: { items: { type: "slot" } },
      render: ({ items: Items }: any) => (
        <section>
          <Items />
        </section>
      ),
    },
  },
});

describe("component error boundaries", () => {
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => errorSpy.mockRestore());

  const data: Data = {
    root: { props: {} },
    content: [
      { type: "Boom", props: { id: "a" } },
      { type: "Ok", props: { id: "b" } },
    ],
  };

  it("<Render> renders siblings and nothing for the failing component", () => {
    const { container } = render(<Render config={baseConfig()} data={data} />);

    expect(screen.getByText("fine")).toBeInTheDocument();
    expect(container).not.toHaveTextContent("kaboom");
  });

  it("<Render> uses renderError from the component config", () => {
    render(
      <Render
        config={baseConfig({
          renderError: ({ error, type }: any) => (
            <i>
              {type}: {error.message}
            </i>
          ),
        })}
        data={data}
      />
    );

    expect(screen.getByText("Boom: kaboom")).toBeInTheDocument();
    expect(screen.getByText("fine")).toBeInTheDocument();
  });

  it("<Render> isolates errors inside slots", () => {
    const slotData: Data = {
      root: { props: {} },
      content: [
        {
          type: "Section",
          props: {
            id: "s",
            items: [
              { type: "Boom", props: { id: "c" } },
              { type: "Ok", props: { id: "d" } },
            ],
          },
        },
      ],
    };

    render(<Render config={baseConfig()} data={slotData} />);

    expect(screen.getByText("fine")).toBeInTheDocument();
  });

  it("the editor fallback shows the component name and message", () => {
    render(
      <ComponentErrorBoundary type="Boom" isEditing>
        <Boom />
      </ComponentErrorBoundary>
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Boomfailed to render: kaboom"
    );
  });

  it("recovers when its children change", () => {
    const { rerender } = render(
      <ComponentErrorBoundary type="Boom" isEditing>
        <Boom />
      </ComponentErrorBoundary>
    );

    rerender(
      <ComponentErrorBoundary type="Boom" isEditing>
        <p>recovered</p>
      </ComponentErrorBoundary>
    );

    expect(screen.getByText("recovered")).toBeInTheDocument();
  });

  it("ServerRender is intentionally unchanged (no boundary)", () => {
    expect(() =>
      render(<ServerRender config={baseConfig()} data={data} />)
    ).toThrow("kaboom");
  });
});
