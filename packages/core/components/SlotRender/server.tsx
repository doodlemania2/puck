import { ComponentType, ReactNode, forwardRef } from "react";

import useRenderProps from "../../lib/props/render/use-render-props";
import { DropZoneProps } from "../DropZone/types";

import {
  ComponentData,
  Config,
  Content,
  Metadata,
  FieldTransforms,
} from "../../types";
import { getDropZoneProps } from "../../lib/props/shared/get-drop-zone-props";

/**
 * Wraps each rendered item. Lets client entry points isolate render errors
 * without this file (shared with RSC) importing client-only code.
 */
export type SlotItemWrapper = ComponentType<{
  type: string;
  renderError?: (props: { error: Error; type: string }) => ReactNode;
  children?: ReactNode;
}>;

type SlotRenderProps = DropZoneProps & {
  ItemWrapper?: SlotItemWrapper;
  content: Content;
  config: Config;
  metadata: Metadata;
  fieldTransforms?: FieldTransforms;
};

export const SlotRenderPure = (props: SlotRenderProps) => (
  <SlotRender {...props} />
);

const Item = ({
  config,
  item,
  index,
  metadata,
  fieldTransforms,
  ItemWrapper,
}: {
  config: Config;
  item: ComponentData;
  index: number;
  metadata: Metadata;
  fieldTransforms?: FieldTransforms;
  ItemWrapper?: SlotItemWrapper;
}) => {
  const Component = config.components[item.type];

  const props = useRenderProps(
    config,
    item,
    (slotProps) => (
      <SlotRenderPure
        {...slotProps}
        config={config}
        metadata={metadata}
        fieldTransforms={fieldTransforms}
        ItemWrapper={ItemWrapper}
      />
    ),
    fieldTransforms
  );

  const rendered = (
    <Component.render
      {...props}
      puck={{
        ...props.puck,
        index,
        metadata: metadata || {},
      }}
    />
  );

  if (!ItemWrapper) return rendered;

  return (
    <ItemWrapper type={item.type} renderError={Component.renderError}>
      {rendered}
    </ItemWrapper>
  );
};

/**
 * Render a slot.
 *
 * Replacement for DropZoneRender
 */
export const SlotRender = forwardRef<HTMLDivElement, SlotRenderProps>(
  function SlotRenderInternal(allProps, ref) {
    const {
      props: {
        className,
        style,
        content,
        config,
        metadata,
        as,
        fieldTransforms,
        ItemWrapper,
      },
      forwardableProps,
    } = getDropZoneProps(allProps);

    const El = as ?? "div";

    return (
      <El {...forwardableProps} className={className} style={style} ref={ref}>
        {content.map((item, index) => {
          if (!config.components[item.type]) {
            return null;
          }

          return (
            <Item
              key={item.props.id}
              config={config}
              item={item}
              index={index}
              metadata={metadata}
              fieldTransforms={fieldTransforms}
              ItemWrapper={ItemWrapper}
            />
          );
        })}
      </El>
    );
  }
);
