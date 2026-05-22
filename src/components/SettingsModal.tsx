"use client";

import React, { useState } from "react";
import { Settings, X, FolderSearch, Check, ShieldAlert } from "lucide-react";
import FolderBrowser from "./FolderBrowser";

interface SettingsModalProps {
  notesLocation: string;
  geminiKey: string;
  onSave: (notesLocation: string, geminiKey: string) => void;
  onClose: () => void;
}

export default function SettingsModal({
  notesLocation: initialNotes,
  geminiKey: initialKey,
  onSave,
  onClose,
}: SettingsModalProps) {
  const [notesPath, setNotesPath] = useState<string>(initialNotes);
  const [apiKey, setApiKey] = useState<string>(initialKey);
  const [showBrowser, setShowBrowser] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(notesPath, apiKey);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  const handleBrowseSelect = (selectedPath: string) => {
    setNotesPath(selectedPath);
  };

  const handleBrowseClick = async () => {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI) {
      try {
        const path = await electronAPI.selectFolder();
        if (path) {
          setNotesPath(path);
        }
      } catch (err) {
        console.error("Failed to open native directory selector:", err);
        setShowBrowser(true);
      }
    } else {
      setShowBrowser(true);
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Settings className="loading-spinner" style={{ animationDuration: "10s", width: "20px", height: "20px" }} />
              <h3 className="modal-title">Study Configuration</h3>
            </div>
            <button className="icon-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSave}>
            <div className="modal-body">
              {/* Notes Location field */}
              <div className="form-group">
                <label className="form-label">Notes Location</label>
                <div className="input-row">
                  <input
                    type="text"
                    className="text-input"
                    placeholder="e.g. C:\Users\YourName\Documents\Notes"
                    value={notesPath}
                    onChange={(e) => setNotesPath(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: "42px", height: "42px" }}
                    onClick={handleBrowseClick}
                    title="Browse local folders"
                  >
                    <FolderSearch size={18} />
                  </button>
                </div>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  Provide the absolute path to your markdown files folder.
                </span>
              </div>

              {/* Gemini API Key field */}
              <div className="form-group">
                <label className="form-label">Gemini API Key</label>
                <input
                  type="password"
                  className="text-input"
                  placeholder="AI Key (AI features will look for this or GEMINI_API_KEY environment variable)"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <div style={{ display: "flex", gap: "6px", alignItems: "center", marginTop: "4px" }}>
                  <ShieldAlert size={12} style={{ color: "var(--accent-amber)" }} />
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Keys are only saved inside your local browser storage.
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn-pill" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className={`btn-pill ${savedSuccess ? "success" : "primary"}`}
              >
                {savedSuccess ? (
                  <>
                    <Check size={14} /> Saved!
                  </>
                ) : (
                  "Apply Changes"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Embedded folder browser popup */}
      {showBrowser && (
        <FolderBrowser
          initialPath={notesPath}
          onSelect={handleBrowseSelect}
          onClose={() => setShowBrowser(false)}
        />
      )}
    </>
  );
}
