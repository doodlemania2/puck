"use client";

import { Component, ReactNode, Ref } from "react";

import { getClassNameFactory } from "../../lib";
import styles from "./styles.module.css";

const getClassName = getClassNameFactory("ComponentErrorBoundary", styles);

export type ComponentErrorBoundaryProps = {
  /** The component type, shown in the editor fallback */
  type: string;
  /** Shows the neutral editor fallback. Published output renders nothing unless `renderError` is given */
  isEditing?: boolean;
  /** Optional fallback supplied by the component config */
  renderError?: (props: { error: Error; type: string }) => ReactNode;
  /** Attached to the editor fallback so drag handles keep working for inline components */
  fallbackRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
};

type State = { error: Error | null; children: ReactNode };

/**
 * Isolates render errors in a single component, so one throwing component does
 * not unmount the whole editor or page.
 *
 * NB: error boundaries must be class components in a client module, so this
 * cannot be used by the `@puckeditor/core/rsc` entry point.
 */
export class ComponentErrorBoundary extends Component<
  ComponentErrorBoundaryProps,
  State
> {
  state: State = { error: null, children: this.props.children };

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  static getDerivedStateFromProps(
    props: ComponentErrorBoundaryProps,
    state: State
  ): Partial<State> | null {
    // Retry when the content changes, so fixing the props recovers the component
    if (props.children !== state.children) {
      return { error: null, children: props.children };
    }

    return null;
  }

  componentDidCatch(error: Error) {
    console.error(
      `Puck: component "${this.props.type}" failed to render.`,
      error
    );
  }

  render() {
    const { error } = this.state;
    const { type, isEditing, renderError, fallbackRef, children } = this.props;

    if (!error) return children;

    if (renderError) {
      return renderError({ error, type });
    }

    if (!isEditing) return null;

    return (
      <div ref={fallbackRef} role="alert" className={getClassName()}>
        <strong className={getClassName("type")}>{type}</strong>
        <span className={getClassName("message")}>
          failed to render: {error.message}
        </span>
      </div>
    );
  }
}
