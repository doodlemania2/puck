import "../test-helpers/resize-observer-stub";
import { PropsWithChildren } from "react";
import {
  act,
  fireEvent,
  render,
  renderHook,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { defaultPreset, DragDropManager, StyleInjector } from "@dnd-kit/dom";

import { appStoreContext, createAppStore } from "../../store";
import {
  PUCK_STYLE_ID_ATTRIBUTE,
  PUCK_STYLE_IDS,
  useInjectIframeCss,
  useInjectUiCss,
} from "../use-inject-css";
import { useStyleInjectorPlugins } from "../dnd/use-style-injector-plugins";
import AutoFrame from "../../components/AutoFrame";

jest.mock("../../components/AutoFrame/styles.module.css", () => ({}), {
  virtual: true,
});

const withStore =
  (nonce?: string) =>
  ({ children }: PropsWithChildren) =>
    (
      <appStoreContext.Provider value={createAppStore({ nonce })}>
        {children}
      </appStoreContext.Provider>
    );

const styleSelector = (id: string) => `[${PUCK_STYLE_ID_ATTRIBUTE}="${id}"]`;

describe("CSP nonce for injected style elements", () => {
  afterEach(() => {
    document.head.innerHTML = "";
  });

  describe("useInjectIframeCss", () => {
    it("applies the nonce to the iframe interaction styles", () => {
      const target = document.implementation.createHTMLDocument("iframe");

      renderHook(() => useInjectIframeCss(target, "abc123"));

      expect(
        target.head
          .querySelector(styleSelector(PUCK_STYLE_IDS.iframeInteractions))
          ?.getAttribute("nonce")
      ).toBe("abc123");
    });

    it("sets no nonce attribute when none is configured", () => {
      const target = document.implementation.createHTMLDocument("iframe");

      renderHook(() => useInjectIframeCss(target));

      const style = target.head.querySelector(
        styleSelector(PUCK_STYLE_IDS.iframeInteractions)
      );

      expect(style).not.toBeNull();
      expect(style?.hasAttribute("nonce")).toBe(false);
    });
  });

  describe("useInjectUiCss", () => {
    it("applies the nonce from the store to the default UI styles", () => {
      renderHook(() => useInjectUiCss(), { wrapper: withStore("ui-nonce") });

      expect(
        document.head.querySelector(styleSelector(PUCK_STYLE_IDS.uiDefault))
      ).toHaveAttribute("nonce", "ui-nonce");
    });

    it("sets no nonce attribute without one", () => {
      renderHook(() => useInjectUiCss(), { wrapper: withStore() });

      const style = document.head.querySelector(
        styleSelector(PUCK_STYLE_IDS.uiDefault)
      );

      expect(style).not.toBeNull();
      expect(style).not.toHaveAttribute("nonce");
    });
  });

  describe("dnd-kit StyleInjector", () => {
    const resolvePlugins = (nonce?: string) => {
      const { result } = renderHook(() => useStyleInjectorPlugins(), {
        wrapper: withStore(nonce),
      });

      return result.current;
    };

    it("leaves dnd-kit's defaults alone without a nonce", () => {
      expect(resolvePlugins()).toBeUndefined();
    });

    it("configures the StyleInjector with the nonce while keeping default plugins", () => {
      const plugins = resolvePlugins("dnd-nonce");

      expect(plugins).toBeInstanceOf(Function);

      const manager = new DragDropManager({ plugins: plugins as any });

      expect(manager.registry.plugins.get(StyleInjector)?.options).toEqual({
        nonce: "dnd-nonce",
      });

      defaultPreset.plugins.forEach((plugin) => {
        expect(manager.registry.plugins.get(plugin)).toBeDefined();
      });

      manager.destroy();
    });
  });

  describe("AutoFrame mirrored host styles", () => {
    const mirrorHostStyle = async (host: HTMLStyleElement) => {
      document.head.append(host);

      const frameRef = { current: null as HTMLIFrameElement | null };

      const { container } = render(
        <AutoFrame className="frame" frameRef={frameRef}>
          <div />
        </AutoFrame>,
        { wrapper: withStore("frame-nonce") }
      );

      // jsdom does not load srcDoc, so stand in for the frame document
      const iframe = container.querySelector("iframe")!;
      const frameRoot = iframe.contentDocument!.createElement("div");
      frameRoot.id = "frame-root";
      iframe.contentDocument!.body.append(frameRoot);

      await act(async () => {
        fireEvent.load(iframe);
      });

      const getMirror = () =>
        frameRef.current?.contentDocument?.head.querySelector(
          "[data-puck-style-mirror]"
        );

      await waitFor(() => expect(getMirror()).toBeTruthy());
      await act(async () => {});

      return getMirror()!;
    };

    const createHostStyle = () => {
      const host = document.createElement("style");
      host.textContent = ".host { color: red; }";

      return host;
    };

    // jsdom does not enforce CSP. Browsers leave `sheet` null on a blocked style
    const block = (host: HTMLStyleElement) =>
      Object.defineProperty(host, "sheet", { value: null });

    it("re-applies the nonce to styles mirrored into the iframe", async () => {
      const mirror = await mirrorHostStyle(createHostStyle());

      expect(mirror.getAttribute("nonce")).toBe("frame-nonce");
    });

    it("gives no nonce to a style the host's CSP blocked", async () => {
      const mirror = await mirrorHostStyle(block(createHostStyle()));

      expect(mirror.hasAttribute("nonce")).toBe(false);
    });

    it("applies the nonce to a style that has no sheet yet but carries the host nonce", async () => {
      const host = block(createHostStyle());
      Object.defineProperty(host, "nonce", { value: "frame-nonce" });

      const mirror = await mirrorHostStyle(host);

      expect(mirror.getAttribute("nonce")).toBe("frame-nonce");
    });
  });
});
