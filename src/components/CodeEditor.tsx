"use client";

import { useEffect, useRef } from "react";
import { Annotation, EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, indentOnInput, syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { oneDark } from "@codemirror/theme-one-dark";
import type { LanguageId } from "@/types/course";

const programmaticChange = Annotation.define<boolean>();

interface CodeEditorProps {
  value: string;
  language: LanguageId;
  onChange: (value: string) => void;
  onSubmitShortcut?: () => void;
  onPasteBlocked?: (reason: string) => void;
  ariaLabel?: string;
}

function getLanguageExtension(language: LanguageId) {
  switch (language) {
    case "html":
      return html();
    case "css":
      return css();
    case "javascript":
    default:
      return javascript();
  }
}

export function CodeEditor({
  value,
  language,
  onChange,
  onSubmitShortcut,
  onPasteBlocked,
  ariaLabel = "Editor kode",
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onSubmitRef = useRef(onSubmitShortcut);
  const onBlockedRef = useRef(onPasteBlocked);

  onChangeRef.current = onChange;
  onSubmitRef.current = onSubmitShortcut;
  onBlockedRef.current = onPasteBlocked;

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    const notifyBlocked = (reason: string) => {
      onBlockedRef.current?.(reason);
    };

    const antiPasteFilter = EditorState.transactionFilter.of((tr) => {
      if (tr.annotation(programmaticChange)) return tr;
      if (tr.isUserEvent("input.paste") || tr.isUserEvent("input.drop")) {
        notifyBlocked("Tempel (paste) dan seret-lepas dinonaktifkan. Ketik sintaksnya langsung!");
        return [];
      }
      // Guard against programmatic bulk-insertion extensions (allow normal single-char/indent/autocomplete edits)
      if (tr.docChanged && !tr.isUserEvent("delete") && !tr.isUserEvent("undo") && !tr.isUserEvent("redo")) {
        let maxInserted = 0;
        tr.changes.iterChanges((_fromA, _toA, _fromB, _toB, inserted) => {
          if (inserted.length > maxInserted) maxInserted = inserted.length;
        });
        if (maxInserted > 24) {
          notifyBlocked("Input massal sekaligus diblokir. Ketik kode secara bertahap!");
          return [];
        }
      }
      return tr;
    });

    const domAntiCopyPaste = EditorView.domEventHandlers({
      paste(event) {
        event.preventDefault();
        notifyBlocked("Paste dinonaktifkan! Ketik sintaksnya secara manual agar terbiasa.");
        return true;
      },
      drop(event) {
        event.preventDefault();
        notifyBlocked("Seret-lepas (drop) teks dinonaktifkan pada editor.");
        return true;
      },
      copy(event) {
        event.preventDefault();
        notifyBlocked("Menyalin kode dari editor dinonaktifkan.");
        return true;
      },
      cut(event) {
        event.preventDefault();
        notifyBlocked("Memotong (cut) kode dari editor dinonaktifkan.");
        return true;
      },
      contextmenu(event) {
        event.preventDefault();
        return true;
      },
      keydown(event) {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "v") {
          event.preventDefault();
          notifyBlocked("Ctrl/Cmd + V dinonaktifkan! Ketik kodenya secara manual.");
          return true;
        }
        if (event.shiftKey && event.key === "Insert") {
          event.preventDefault();
          notifyBlocked("Shortcut paste dinonaktifkan!");
          return true;
        }
        return false;
      },
    });

    const submitKeymap = keymap.of([
      {
        key: "Mod-Enter",
        run: () => {
          onSubmitRef.current?.();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        indentOnInput(),
        bracketMatching(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        oneDark,
        getLanguageExtension(language),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        submitKeymap,
        antiPasteFilter,
        domAntiCopyPaste,
        EditorView.contentAttributes.of({
          "aria-label": ariaLabel,
          spellcheck: "false",
          autocorrect: "off",
          autocapitalize: "off",
        }),
        EditorView.theme({
          "&": {
            height: "340px",
            fontSize: "14px",
            fontFamily: "var(--font-mono), 'JetBrains Mono', ui-monospace, monospace",
          },
          ".cm-scroller": {
            overflow: "auto",
            lineHeight: "1.6",
          },
          ".cm-gutters": {
            borderRight: "1px solid #1f2937",
          },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Rebuild editor only when language changes; value updates are synced below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        annotations: programmaticChange.of(true),
      });
    }
  }, [value]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden bg-[#282c34]"
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
