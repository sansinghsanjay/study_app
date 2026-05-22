"use client";

import React, { useState, useEffect } from "react";
import { Folder, FolderUp, ArrowRight, X, Loader2 } from "lucide-react";

interface Subfolder {
  name: string;
  path: string;
}

interface FolderBrowserProps {
  onSelect: (path: string) => void;
  onClose: () => void;
  initialPath?: string;
}

export default function FolderBrowser({
  onSelect,
  onClose,
  initialPath,
}: FolderBrowserProps) {
  const [currentPath, setCurrentPath] = useState<string>("");
  const [parentPath, setParentPath] = useState<string | null>(null);
  const [subfolders, setSubfolders] = useState<Subfolder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const fetchDirectory = async (pathQuery?: string) => {
    setLoading(true);
    setError(null);
    setSelectedItem(null);
    try {
      let url = "/api/browse";
      if (pathQuery) {
        url += `?path=${encodeURIComponent(pathQuery)}`;
      }
      const response = await fetch(url);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to load directory");
      }
      const data = await response.json();
      setCurrentPath(data.currentPath);
      setParentPath(data.parentPath);
      setSubfolders(data.subfolders || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDirectory(initialPath);
  }, [initialPath]);

  const handleDoubleClick = (folderPath: string) => {
    fetchDirectory(folderPath);
  };

  const handleGoUp = () => {
    if (parentPath) {
      fetchDirectory(parentPath);
    }
  };

  const handleConfirmSelect = () => {
    // If a subfolder is highlighted, we can select it, otherwise we select the active folder path
    const pathConfirm = selectedItem || currentPath;
    onSelect(pathConfirm);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Folder className="empty-logo" style={{ width: "20px", height: "20px", opacity: 0.8 }} />
            <h3 className="modal-title">Browse Folders</h3>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div
              style={{
                background: "rgba(244, 63, 94, 0.1)",
                color: "var(--accent-rose)",
                padding: "12px",
                borderRadius: "10px",
                fontSize: "13px",
                border: "1px solid rgba(244, 63, 94, 0.2)",
              }}
            >
              {error}
            </div>
          )}

          {/* Navigation and Current Path Bar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div className="folder-nav-bar">
              <span style={{ color: "var(--text-muted)" }}>Path:</span>
              <span style={{ color: "var(--text-primary)", wordBreak: "break-all" }}>
                {currentPath || "Loading..."}
              </span>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                className="btn-pill"
                onClick={handleGoUp}
                disabled={!parentPath || loading}
                style={{ width: "fit-content" }}
              >
                <FolderUp size={14} /> Go Up
              </button>
            </div>
          </div>

          {/* Directory Folder List */}
          <div className="folder-list">
            {loading ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <Loader2 className="loading-spinner" />
                <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Reading folder...</span>
              </div>
            ) : subfolders.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "var(--text-muted)",
                  fontSize: "13px",
                }}
              >
                No subdirectories found.
              </div>
            ) : (
              subfolders.map((folder) => (
                <div
                  key={folder.path}
                  className={`folder-item ${selectedItem === folder.path ? "active" : ""}`}
                  onClick={() => setSelectedItem(folder.path)}
                  onDoubleClick={() => handleDoubleClick(folder.path)}
                >
                  <Folder size={16} style={{ color: "var(--accent-indigo)" }} />
                  <span style={{ fontSize: "14px", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {folder.name}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-pill" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-pill success"
            onClick={handleConfirmSelect}
            disabled={loading}
          >
            Select Current Folder <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
