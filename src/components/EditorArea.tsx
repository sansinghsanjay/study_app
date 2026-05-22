"use client";

import React, { useState, useEffect } from "react";
import { Edit2, Eye, EyeOff, Save, Check, Loader2 } from "lucide-react";
import { marked } from "marked";

interface Tab {
  filePath: string;
  fileName: string;
  originalContent: string;
  editedContent: string;
  mode: "raw" | "view";
  isEditing: boolean;
}

interface EditorAreaProps {
  activeTab: Tab;
  onUpdateContent: (content: string) => void;
  onToggleEdit: () => void;
  onToggleMode: () => void;
  onSave: () => Promise<void>;
}

export default function EditorArea({
  activeTab,
  onUpdateContent,
  onToggleEdit,
  onToggleMode,
  onSave,
}: EditorAreaProps) {
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [compiledHTML, setCompiledHTML] = useState<string>("");

  // Safely compile Markdown whenever note content or mode changes
  useEffect(() => {
    if (activeTab.mode === "view") {
      try {
        // Sync parsing of markdown using marked
        const parsed = marked.parse(activeTab.editedContent || "");
        // If parsed is a Promise (in some rare async configs), resolve it, otherwise set it
        if (parsed instanceof Promise) {
          parsed.then((res) => setCompiledHTML(res));
        } else {
          setCompiledHTML(parsed as string);
        }
      } catch (err) {
        console.error("Markdown parsing error:", err);
        setCompiledHTML(`<p style="color: var(--accent-rose)">Error rendering markdown review.</p>`);
      }
    }
  }, [activeTab.editedContent, activeTab.mode]);

  const handleKeepClick = async () => {
    setSaving(true);
    try {
      await onSave();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 1000);
    } catch (err) {
      console.error(err);
      alert("Failed to save file. Check if notes folder path is valid.");
    } finally {
      setSaving(false);
    }
  };

  const isEditing = activeTab.isEditing;
  const isViewMode = activeTab.mode === "view";

  return (
    <div className="editor-container">
      {/* Editor Context Toolbar */}
      <div className="editor-toolbar">
        <div className="toolbar-info">
          <span style={{ fontSize: "14px", fontWeight: 600 }}>{activeTab.fileName}</span>
          <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>•</span>
          <span style={{ color: "var(--text-muted)", fontSize: "11px", fontFamily: "var(--font-mono)", wordBreak: "break-all" }}>
            {activeTab.filePath}
          </span>
        </div>

        <div className="toolbar-actions">
          {/* Rule: In the view mode of markdown, hide the Edit / Keep button */}
          {!isViewMode && (
            <button
              className={`btn-pill ${isEditing ? "success" : ""}`}
              onClick={isEditing ? handleKeepClick : onToggleEdit}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 size={13} className="loading-spinner" /> Saving...
                </>
              ) : isEditing ? (
                <>
                  {saveSuccess ? <Check size={13} /> : <Save size={13} />} Keep
                </>
              ) : (
                <>
                  <Edit2 size={13} /> Edit
                </>
              )}
            </button>
          )}

          {/* Rule: "View" button changes to "Raw" in View mode, and is disabled during Editing (Keep) */}
          <button
            className={`btn-pill ${isViewMode ? "primary" : ""}`}
            onClick={onToggleMode}
            disabled={isEditing || saving}
            title={isEditing ? "Cannot toggle view while editing" : ""}
          >
            {isViewMode ? (
              <>
                <EyeOff size={13} /> Raw
              </>
            ) : (
              <>
                <Eye size={13} /> View
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="editor-workspace">
        {isViewMode ? (
          <div
            className="markdown-view"
            dangerouslySetInnerHTML={{ __html: compiledHTML }}
          />
        ) : (
          <textarea
            className={`editor-textarea ${!isEditing ? "uneditable" : ""}`}
            value={activeTab.editedContent}
            onChange={(e) => onUpdateContent(e.target.value)}
            readOnly={!isEditing || saving}
            placeholder="Write some awesome markdown notes here..."
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
}
