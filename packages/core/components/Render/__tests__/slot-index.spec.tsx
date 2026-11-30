import { renderToString } from "react-dom/server.node";
import { Config, Data } from "../../../types";

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(global as any).ResizeObserver = ResizeObserver;

import { Render } from "../index";
import { Render as ServerRender } from "../../ServerRender";

const config: Config = {
  root: {
    render: ({ puck, children }: any) => (
      <main data-root-index={String(puck.index)}>{children}</main>
    ),
  },
  components: {
    List: {
      fields: { items: { type: "slot" } },
      render: ({ items: Items, puck }: any) => (
        <section data-list-index={String(puck.index)}>
          <Items />
        </section>
      ),
    },
    Item: {
      fields: {},
      render: ({ id, puck }: any) => (
        <i data-id={id} data-index={String(puck.index)} />
      ),
    },
  },
};

const item = (id: string) => ({ type: "Item", props: { id } });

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

describe.each([
  ["Render", Render],
  ["ServerRender", ServerRender],
] as const)("puck.index - %s", (_name, Component) => {
  const html = renderToString(<Component config={config} data={data} />);

  it("exposes the position of each item in a slot", () => {
    expect(html).toContain('data-id="a" data-index="0"');
    expect(html).toContain('data-id="b" data-index="1"');
    expect(html).toContain('data-id="c" data-index="2"');
  });

  it("exposes the position of items in the root zone", () => {
    expect(html).toContain('data-list-index="0"');
    expect(html).toContain('data-id="top" data-index="1"');
  });

  it("leaves index undefined on the root", () => {
    expect(html).toContain('data-root-index="undefined"');
  });
});
