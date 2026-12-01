import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { Config, Data } from "../../../types";
import "@testing-library/jest-dom";

jest.mock("../styles.module.css");

jest.mock("@dnd-kit/react", () => {
  const original = jest.requireActual("@dnd-kit/react");
  return {
    ...original,
    DragDropProvider: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
    useDroppable: () => ({
      ref: () => undefined,
      setNodeRef: () => undefined,
      isOver: false,
    }),
    useDraggable: () => ({
      attributes: {},
      listeners: {},
      setNodeRef: () => undefined,
      isDragging: false,
    }),
  };
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }),
});

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

const originalConsoleError = console.error;
jest.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
  if (
    args.some((arg) => String(arg).includes("Could not parse CSS stylesheet"))
  ) {
    return;
  }
  originalConsoleError(...(args as Parameters<typeof console.error>));
});
jest.spyOn(console, "warn").mockImplementation(() => {});

import { Puck } from "../index";

const flush = () => act(async () => {});

const config: Config = {
  components: {
    List: {
      fields: { items: { type: "slot" } },
      render: ({ items: Items }: any) => <Items />,
    },
    Item: {
      fields: {},
      render: ({ id, puck }: any) => (
        <span data-testid={`item-${id}`}>{String(puck.index)}</span>
      ),
    },
  },
};

const item = (id: string) => ({ type: "Item", props: { id } });

describe("puck.index - edit canvas", () => {
  afterEach(() => {
    cleanup();
  });

  it("exposes the position of each item in a slot and in the root zone", async () => {
    const data: Data = {
      root: { props: {} },
      content: [
        {
          type: "List",
          props: { id: "list", items: [item("a"), item("b"), item("c")] },
        },
        item("top"),
      ],
    };

    render(<Puck config={config} data={data} iframe={{ enabled: false }} />);
    await flush();

    await waitFor(() => {
      expect(screen.getByTestId("item-a")).toBeInTheDocument();
    });

    expect(screen.getByTestId("item-a")).toHaveTextContent("0");
    expect(screen.getByTestId("item-b")).toHaveTextContent("1");
    expect(screen.getByTestId("item-c")).toHaveTextContent("2");
    expect(screen.getByTestId("item-top")).toHaveTextContent("1");
  });
});
