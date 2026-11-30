# Grid component recipe

Notes on upstream puckeditor/puck#843 ("Official Grid component"). This is a
recipe, not a library feature: nothing here changes `@puckeditor/core`.

## What slots already give you

- A `slot` field is a drop target that holds any number of child components.
  Children are reordered and dragged in and out in the canvas like top-level
  components.
- The slot renders as a component prop (`Items`). You choose the element it
  renders into and can pass `className`, `style` and `as`, so the slot element
  itself can be the CSS grid container.
- `allow` / `disallow` restrict which components may be dropped in.
- `minEmptyHeight` keeps an empty grid a usable drop target.
- Ordinary fields (`number`, `select`, `text`) on the same component can drive
  the grid CSS, so columns and gap are editable in the sidebar.

## What it does not give you

- No visual grid overlay and no snapping to cells. Children flow into the
  next free cell in order.
- No per-child placement (column span, row span, explicit position). To get
  that, give the _child_ components their own `span` field (see below) or wrap
  each child in a small `GridItem` component.
- Reordering is by drag in the DOM order, not by dragging to a cell.

Salesforce-style "drag to a cell and resize" (the screenshot in #843) would
need a dedicated overlay and cell-aware drop logic in core. That is the part
that is not covered here.

## Minimal recipe

```tsx
import type { Config } from "@puckeditor/core";

type GridProps = {
  columns: number;
  gap: number;
  items: unknown; // slot
};

export const config: Config<{ Grid: GridProps }> = {
  components: {
    Grid: {
      fields: {
        columns: { type: "number", label: "Columns", min: 1, max: 12 },
        gap: { type: "number", label: "Gap (px)", min: 0 },
        items: { type: "slot" },
      },
      defaultProps: {
        columns: 3,
        gap: 16,
        items: [],
      },
      render: ({ columns, gap, items: Items }) => (
        <Items
          minEmptyHeight={120}
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap,
          }}
        />
      ),
    },
  },
};
```

Notes on the example:

- The slot element is the grid container, so each dropped component becomes a
  grid item directly. Because Puck wraps each canvas item in a draggable
  element, the grid item in the editor is that wrapper; published output has no
  wrapper.
- Make the grid collapse on small screens with a CSS class and a media query
  instead of the inline `gridTemplateColumns`, and set `--columns` from the
  field: `style={{ "--columns": columns } as React.CSSProperties}`.

### Optional: let a child span columns

Give any component that may live in a grid a `span` field and apply it to its
root element:

```tsx
render: ({ span = 1, children }) => (
  <div style={{ gridColumn: `span ${span}` }}>{children}</div>
),
```

### Optional: restrict what can be dropped

```tsx
<Items
  allow={["Card", "Image", "Heading"]}
  style={{ display: "grid" /* ... */ }}
/>
```

## Suggested scope if this ever becomes official

1. Ship the recipe above in the docs (this note).
2. Only then consider core work: a cell overlay in the canvas and a drop
   strategy that maps pointer position to a cell. That is a sizeable change to
   the drag-and-drop layer and should be its own proposal.

Refs upstream puckeditor/puck#843
