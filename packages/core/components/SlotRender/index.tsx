"use client";

import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "../../store";
import { forwardRef } from "react";
import {
  SlotRender as ServerSlotRender,
  SlotRenderPure as ServerSlotRenderPure,
} from "./server";
import { ComponentErrorBoundary } from "../ComponentErrorBoundary";
export * from "./server";

type SlotRenderProps = React.ComponentProps<typeof ServerSlotRender>;

// Client entry points isolate render errors per component. The server
// variants stay free of client-only code so they remain RSC compatible.
const ItemWrapper = (
  props: React.ComponentProps<typeof ComponentErrorBoundary>
) => <ComponentErrorBoundary {...props} isEditing={false} />;

export const SlotRender = forwardRef<HTMLDivElement, SlotRenderProps>(
  function ClientSlotRender(props, ref) {
    return <ServerSlotRender ItemWrapper={ItemWrapper} {...props} ref={ref} />;
  }
);

export const SlotRenderPure = (props: SlotRenderProps) => (
  <ServerSlotRenderPure ItemWrapper={ItemWrapper} {...props} />
);

export const ContextSlotRender = ({
  componentId,
  zone,
}: {
  componentId: string;
  zone: string;
}) => {
  const config = useAppStore((s) => s.config);
  const metadata = useAppStore((s) => s.metadata);
  const slotContent = useAppStore(
    useShallow((s) => {
      const indexes = s.state.indexes;

      const contentIds =
        indexes.zones[`${componentId}:${zone}`]?.contentIds ?? [];

      return contentIds.map((contentId) => indexes.nodes[contentId].flatData);
    })
  );

  return (
    <SlotRenderPure
      content={slotContent}
      zone={zone}
      config={config}
      metadata={metadata}
    />
  );
};
