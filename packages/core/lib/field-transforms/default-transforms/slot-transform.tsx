import { ReactNode } from "react";
import { DropZoneProps } from "../../../components/DropZone/types";
import { Content, SlotComponent, SlotField } from "../../../types";
import { FieldTransforms } from "../../../types/API/FieldTransforms";

type SlotTransform = Required<Pick<FieldTransforms, "slot">>;

export const getSlotTransform = (
  renderSlotEdit: (dzProps: DropZoneProps & { content: Content }) => ReactNode,
  renderSlotRender: (
    dzProps: DropZoneProps & { content: Content }
  ) => ReactNode = renderSlotEdit
): SlotTransform => ({
  slot: ({ value: content, propName, field, isReadOnly }) => {
    const render = isReadOnly ? renderSlotRender : renderSlotEdit;

    const Slot = (dzProps: DropZoneProps) =>
      render({
        allow: field?.type === "slot" ? field.allow : [],
        disallow: field?.type === "slot" ? field.disallow : [],
        ...dzProps,
        zone: propName,
        content,
      });

    return Slot;
  },
});

type SlotTransformParams = Parameters<SlotTransform["slot"]>[0];
type RenderSlot = (dzProps: DropZoneProps & { content: Content }) => ReactNode;

type SlotCacheEntry = {
  Slot: SlotComponent;
  params: SlotTransformParams;
  render: RenderSlot;
};

export type SlotComponentCache = Map<string, SlotCacheEntry>;

/**
 * Like getSlotTransform, but hands back the same slot component for the same
 * prop path on every call. React compares component types to decide whether to
 * remount, so a fresh component per render would reset all state beneath it.
 * The cached component reads the latest content and renderer on each render.
 */
export const getCachedSlotTransform = (
  cache: SlotComponentCache,
  render: RenderSlot
): SlotTransform => ({
  slot: (params) => {
    let entry = cache.get(params.propPath);

    if (!entry) {
      const created = { params, render } as SlotCacheEntry;
      created.Slot = ((dzProps: DropZoneProps) => {
        const { value: content, propName, field } = created.params;

        return created.render({
          allow: field?.type === "slot" ? field.allow : [],
          disallow: field?.type === "slot" ? field.disallow : [],
          ...dzProps,
          zone: propName,
          content,
        });
      }) as SlotComponent;
      cache.set(params.propPath, created);
      entry = created;
    }

    entry.params = params;
    entry.render = render;

    return entry.Slot;
  },
});

export const getEditorSlotTransform = (
  renderSlotEdit: (props: DropZoneProps) => ReactNode,
  renderSlotReadOnly: (props: DropZoneProps) => ReactNode
): SlotTransform => {
  const { slot } = getSlotTransform(renderSlotEdit, renderSlotReadOnly);
  const slotsByField = new WeakMap<
    SlotField,
    Map<string, { edit?: SlotComponent; readOnly?: SlotComponent }>
  >();

  return {
    slot: (params) => {
      const { field, propPath, isReadOnly } = params;
      let slots = slotsByField.get(field);
      if (!slots) {
        slots = new Map();
        slotsByField.set(field, slots);
      }

      let components = slots.get(propPath);
      if (!components) {
        components = {};
        slots.set(propPath, components);
      }

      // The editor reads slot content from the store by path.
      const mode = isReadOnly ? "readOnly" : "edit";
      return (components[mode] ??= slot({ ...params, value: [] }));
    },
  };
};
