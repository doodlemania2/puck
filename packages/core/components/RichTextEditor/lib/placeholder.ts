import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/**
 * A small placeholder extension (@tiptap/extensions is not a dependency). While the document is
 * empty, decorates the first block with `data-placeholder` and `is-editor-empty`; the text is
 * drawn by CSS (`::before`), so nothing is added to the document or the stored HTML.
 */
export const Placeholder = Extension.create<{ placeholder: string }>({
  name: "puckPlaceholder",

  addOptions() {
    return { placeholder: "" };
  },

  addProseMirrorPlugins() {
    const { placeholder } = this.options;
    const editor = this.editor;

    return [
      new Plugin({
        key: new PluginKey("puckPlaceholder"),
        props: {
          decorations: ({ doc }) => {
            if (!placeholder || !editor.isEditable || !editor.isEmpty) {
              return null;
            }

            const decorations: Decoration[] = [];

            doc.descendants((node, pos) => {
              if (node.isBlock && node.childCount === 0) {
                decorations.push(
                  Decoration.node(pos, pos + node.nodeSize, {
                    class: "is-editor-empty",
                    "data-placeholder": placeholder,
                  })
                );
              }

              return false;
            });

            return DecorationSet.create(doc, decorations);
          },
        },
      }),
    ];
  },
});
