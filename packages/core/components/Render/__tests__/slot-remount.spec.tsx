import { useEffect, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Config, Data } from "../../../types";

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

import { Render } from "../index";

describe("Render slot identity", () => {
  const mounts: string[] = [];

  const Counter = ({ id }: { id: string }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
      mounts.push(id);
    }, [id]);
    return (
      <button data-testid={id} onClick={() => setCount(count + 1)}>
        {count}
      </button>
    );
  };

  const config: Config = {
    components: {
      Section: {
        fields: { items: { type: "slot" } },
        render: ({ items: Items }: any) => <Items />,
      },
      Nested: {
        fields: {
          group: {
            type: "object",
            objectFields: { title: { type: "text" }, body: { type: "slot" } },
          },
          list: {
            type: "array",
            arrayFields: { body: { type: "slot" } },
          },
        },
        render: ({ group, list }: any) => (
          <div>
            <group.body />
            {list.map((entry: any, i: number) => (
              <entry.body key={i} />
            ))}
          </div>
        ),
      },
      Counter: {
        fields: {},
        render: ({ id }: any) => <Counter id={id} />,
      },
    },
  };

  const data: Data = {
    root: { props: {} },
    content: [
      {
        type: "Section",
        props: {
          id: "section",
          items: [{ type: "Counter", props: { id: "counter" } }],
        },
      },
      {
        type: "Nested",
        props: {
          id: "nested",
          group: {
            title: "a",
            body: [{ type: "Counter", props: { id: "object-counter" } }],
          },
          list: [
            { body: [{ type: "Counter", props: { id: "array-counter" } }] },
          ],
        },
      },
    ],
  };

  const Page = ({ metadata }: { metadata?: any }) => {
    const [, rerender] = useState(0);
    return (
      <>
        <button data-testid="rerender" onClick={() => rerender((n) => n + 1)} />
        <Render config={config} data={data} metadata={metadata} />
      </>
    );
  };

  beforeEach(() => {
    mounts.length = 0;
  });

  it.each(["counter", "object-counter", "array-counter"])(
    "keeps state of %s when Render re-renders",
    (id) => {
      render(<Page />);
      fireEvent.click(screen.getByTestId(id));
      expect(screen.getByTestId(id).textContent).toBe("1");

      fireEvent.click(screen.getByTestId("rerender"));
      expect(screen.getByTestId(id).textContent).toBe("1");
      expect(mounts.filter((m) => m === id)).toHaveLength(1);
    }
  );

  it("keeps slot state when metadata changes", () => {
    const { rerender } = render(<Page metadata={{ a: 1 }} />);
    fireEvent.click(screen.getByTestId("counter"));
    rerender(<Page metadata={{ a: 2 }} />);
    expect(screen.getByTestId("counter").textContent).toBe("1");
  });
});
