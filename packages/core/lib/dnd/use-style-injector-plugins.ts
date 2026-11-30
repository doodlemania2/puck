import { useMemo } from "react";
import { StyleInjector } from "@dnd-kit/dom";
import type { Plugins } from "@dnd-kit/abstract";
import { useAppStore } from "../../store";

/**
 * Plugins for a dnd-kit `DragDropProvider` that apply the configured CSP nonce
 * to the `<style>` elements dnd-kit injects.
 *
 * Returns `undefined` without a nonce, so the provider keeps dnd-kit's defaults.
 */
export const useStyleInjectorPlugins = () => {
  const nonce = useAppStore((s) => s.nonce);

  return useMemo(
    () =>
      nonce
        ? (((defaults) => [
            ...defaults,
            StyleInjector.configure({ nonce }),
          ]) as (defaults: Plugins) => Plugins)
        : undefined,
    [nonce]
  );
};
