import { Link as LinkIcon } from "lucide-react";
import { Control } from "../components/Control";
import { useMessage } from "../../../lib/use-message";
import { useControlContext } from "../lib/use-control-context";
import { isSafeUri } from "../../RichTextEditor/lib/sanitize-uri";

export function Link() {
  const { editor, editorState, options } = useControlContext();
  const linkLabel = useMessage("field-richtext-link");
  const promptLabel = useMessage("field-richtext-link-prompt");

  // Opted out via `options: { link: false }`
  if (options?.link === false) return null;

  return (
    <Control
      icon={<LinkIcon />}
      onClick={(e) => {
        e.stopPropagation();

        if (!editor) return;

        const previous = editor.getAttributes("link").href ?? "";
        const input = window.prompt(promptLabel, previous);

        // Cancelled
        if (input === null) return;

        const href = input.trim();
        const chain = editor.chain().focus().extendMarkRange("link");

        // Empty value removes the link
        if (href === "") {
          chain.unsetLink().run();
          return;
        }

        // Never store unsafe URLs, e.g. javascript:
        if (!isSafeUri(href)) return;

        chain.setLink({ href }).run();
      }}
      disabled={!editorState?.canLink}
      active={editorState?.isLink}
      title={linkLabel}
    />
  );
}
