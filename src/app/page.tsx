"use client";

import React, { useState, useEffect } from "react";
import { Settings, Sparkles, BookOpen, ChevronRight, Settings2, FolderClosed, AlertCircle, Loader2 } from "lucide-react";
import SettingsModal from "@/components/SettingsModal";
import FileTree from "@/components/FileTree";
import EditorArea from "@/components/EditorArea";
import AIPanel from "@/components/AIPanel";

interface FileNode {
  name: string;
  path: string;
  isDir: boolean;
  children?: FileNode[];
}

interface Tab {
  filePath: string;
  fileName: string;
  originalContent: string;
  editedContent: string;
  mode: "raw" | "view";
  isEditing: boolean;
}

export default function StudyApp() {
  // Persistence States
  const [notesLocation, setNotesLocation] = useState<string>("");
  const [geminiKey, setGeminiKey] = useState<string>("");
  const [hasMounted, setHasMounted] = useState<boolean>(false);

  // Layout Toggle States
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showAIPanel, setShowAIPanel] = useState<boolean>(false);

  // File Tree States
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [loadingTree, setLoadingTree] = useState<boolean>(false);
  const [treeError, setTreeError] = useState<string | null>(null);

  // Tab Workspace States
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabIndex, setActiveTabIndex] = useState<number | null>(null);

  // Load configuration from local storage on client mount
  useEffect(() => {
    const storedLocation = localStorage.getItem("study_notes_location") || "";
    const storedKey = localStorage.getItem("study_gemini_key") || "";
    setNotesLocation(storedLocation);
    setGeminiKey(storedKey);
    setHasMounted(true);
  }, []);

  // Scan folder tree whenever a valid notes location changes
  useEffect(() => {
    if (!hasMounted || !notesLocation) {
      setFileTree([]);
      setTreeError(null);
      return;
    }

    const scanDirectoryTree = async () => {
      setLoadingTree(true);
      setTreeError(null);
      try {
        const response = await fetch(`/api/files?path=${encodeURIComponent(notesLocation)}`);
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Failed to load directory tree");
        }
        const data = await response.json();
        setFileTree(data.tree || []);
      } catch (err: any) {
        console.error(err);
        setTreeError(err.message || "Could not read folders. Is the path valid?");
      } finally {
        setLoadingTree(false);
      }
    };

    scanDirectoryTree();
  }, [notesLocation, hasMounted]);

  // Tab Actions: Open selected file
  const handleOpenFile = async (filePath: string, fileName: string) => {
    // If the file is already open in a tab, switch focus to it
    const existingIndex = tabs.findIndex((tab) => tab.filePath === filePath);
    if (existingIndex !== -1) {
      setActiveTabIndex(existingIndex);
      return;
    }

    // Otherwise, load content from the filesystem and open a new tab
    try {
      const response = await fetch("/api/files/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filePath }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Could not read file");
      }

      const data = await response.json();
      
      const newTab: Tab = {
        filePath,
        fileName,
        originalContent: data.content,
        editedContent: data.content,
        mode: "raw",
        isEditing: false,
      };

      const updatedTabs = [...tabs, newTab];
      setTabs(updatedTabs);
      setActiveTabIndex(updatedTabs.length - 1);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to read file from disk.");
    }
  };

  // Tab Actions: Close a tab
  const handleCloseTab = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const tabToClose = tabs[index];
    if (tabToClose.isEditing) {
      const confirmClose = window.confirm(
        `"${tabToClose.fileName}" has unsaved changes. Are you sure you want to close it?`
      );
      if (!confirmClose) return;
    }

    const updatedTabs = tabs.filter((_, idx) => idx !== index);
    setTabs(updatedTabs);

    if (updatedTabs.length === 0) {
      setActiveTabIndex(null);
    } else if (activeTabIndex === index) {
      // If we closed the focused tab, focus on the nearest index
      const newActiveIndex = Math.max(0, index - 1);
      setActiveTabIndex(newActiveIndex);
    } else if (activeTabIndex !== null && activeTabIndex > index) {
      // Shift index back if we closed an earlier tab
      setActiveTabIndex(activeTabIndex - 1);
    }
  };

  // Tab Actions: Edit current active text content
  const handleUpdateContent = (newContent: string) => {
    if (activeTabIndex === null) return;
    setTabs((prevTabs) =>
      prevTabs.map((tab, idx) =>
        idx === activeTabIndex ? { ...tab, editedContent: newContent } : tab
      )
    );
  };

  // Tab Actions: Toggle edit mode (Edit button -> becomes Keep)
  const handleToggleEdit = () => {
    if (activeTabIndex === null) return;
    setTabs((prevTabs) =>
      prevTabs.map((tab, idx) =>
        idx === activeTabIndex ? { ...tab, isEditing: !tab.isEditing } : tab
      )
    );
  };

  // Tab Actions: Toggle Raw vs Markdown View modes
  const handleToggleMode = () => {
    if (activeTabIndex === null) return;
    setTabs((prevTabs) =>
      prevTabs.map((tab, idx) =>
        idx === activeTabIndex
          ? { ...tab, mode: tab.mode === "raw" ? "view" : "raw" }
          : tab
      )
    );
  };

  // Tab Actions: Click "Keep" saves markdown file
  const handleSaveActiveFile = async () => {
    if (activeTabIndex === null) return;
    const tab = tabs[activeTabIndex];
    
    const response = await fetch("/api/files/write", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filePath: tab.filePath,
        content: tab.editedContent,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to save file contents");
    }

    // On success, sync originalContent with the editedContent and flip editing state back
    setTabs((prevTabs) =>
      prevTabs.map((t, idx) =>
        idx === activeTabIndex
          ? { ...t, originalContent: t.editedContent, isEditing: false }
          : t
      )
    );
  };

  // Settings Actions: Save configuration
  const handleSaveSettings = (location: string, key: string) => {
    setNotesLocation(location);
    setGeminiKey(key);
    localStorage.setItem("study_notes_location", location);
    localStorage.setItem("study_gemini_key", key);
  };

  const activeTab = activeTabIndex !== null ? tabs[activeTabIndex] : null;

  if (!hasMounted) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#07090e",
          color: "#94a3b8",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <Loader2 className="loading-spinner" />
        <span style={{ fontSize: "14px" }}>Initializing workspace...</span>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* 1. Header with title left-aligned & setting gear right-aligned */}
      <header className="app-header glass-panel">
        <div className="header-title-container">
          <BookOpen className="header-logo" size={24} />
          <h1 className="header-title">Study App</h1>
        </div>

        <div className="header-actions">
          {/* AI Toggle Button */}
          {activeTab && activeTab.mode !== "view" && (
            <button
              className={`icon-btn ${showAIPanel ? "active" : ""}`}
              onClick={() => setShowAIPanel(!showAIPanel)}
              title="Toggle Study AI Companion"
            >
              <Sparkles size={18} />
            </button>
          )}

          {/* Settings gear icon parallel to Study App right-aligned */}
          <button
            className="icon-btn"
            onClick={() => setShowSettings(true)}
            title="Open Configuration Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <main className={`app-workspace ${showAIPanel && activeTab && activeTab.mode !== "view" ? "ai-expanded" : ""}`}>
        
        {/* Left scrollable panel for file tree */}
        <section className="left-panel">
          <div className="panel-header">
            <span>Notes Folder</span>
            {notesLocation && (
              <span
                style={{
                  fontSize: "10px",
                  color: "var(--accent-teal)",
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                Connected
              </span>
            )}
          </div>

          <div className="panel-content">
            {notesLocation ? (
              loadingTree ? (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "13px", padding: "20px 0" }}>
                  <Loader2 size={14} className="loading-spinner" /> Scanning folder...
                </div>
              ) : treeError ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", color: "var(--accent-rose)", fontSize: "13px", padding: "10px 0" }}>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <AlertCircle size={14} />
                    <span>Loading failed</span>
                  </div>
                  <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>{treeError}</span>
                  <button className="btn-pill" style={{ fontSize: "12px", width: "fit-content", marginTop: "4px" }} onClick={() => setShowSettings(true)}>
                    Fix Path
                  </button>
                </div>
              ) : (
                <FileTree
                  tree={fileTree}
                  activeFilePath={activeTab?.filePath || null}
                  onFileClick={handleOpenFile}
                />
              )
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "var(--text-muted)",
                  padding: "40px 10px",
                  textAlign: "center",
                  gap: "12px",
                }}
              >
                <FolderClosed size={32} style={{ opacity: 0.3 }} />
                <span style={{ fontSize: "13px" }}>No Notes Location set.</span>
                <button
                  className="btn-pill primary"
                  style={{ fontSize: "12px", width: "fit-content" }}
                  onClick={() => setShowSettings(true)}
                >
                  Configure Now
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Center Main area with tab feature */}
        <section className="main-workspace">
          {tabs.length > 0 && activeTabIndex !== null && activeTab ? (
            <>
              {/* Tabs Bar */}
              <div className="workspace-tabs">
                {tabs.map((tab, idx) => (
                  <div
                    key={tab.filePath}
                    className={`tab-item ${idx === activeTabIndex ? "active" : ""}`}
                    onClick={() => setActiveTabIndex(idx)}
                    title={tab.filePath}
                  >
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {tab.fileName}
                    </span>
                    {tab.isEditing && (
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          background: "var(--accent-amber)",
                        }}
                      />
                    )}
                    <span
                      className="tab-close"
                      onClick={(e) => handleCloseTab(idx, e)}
                    >
                      ×
                    </span>
                  </div>
                ))}
              </div>

              {/* Editor / Markdown compiler Workspace */}
              <EditorArea
                activeTab={activeTab}
                onUpdateContent={handleUpdateContent}
                onToggleEdit={handleToggleEdit}
                onToggleMode={handleToggleMode}
                onSave={handleSaveActiveFile}
              />
            </>
          ) : (
            <div className="workspace-empty">
              <BookOpen className="empty-logo" size={72} />
              <h2 className="empty-title">Select a Note</h2>
              <p className="empty-subtitle">
                Expand the tree in the left pane and click any Markdown file to open it in your workspace.
              </p>
              {!notesLocation && (
                <button className="primary-btn" onClick={() => setShowSettings(true)}>
                  <Settings2 size={16} /> Choose Notes Location
                </button>
              )}
            </div>
          )}
        </section>

        {/* 3. Slide-out collapsible Study AI Panel */}
        {showAIPanel && activeTab && activeTab.mode !== "view" && (
          <AIPanel activeTab={activeTab} geminiKey={geminiKey} />
        )}
      </main>

      {/* Settings Gear Overlay Modal */}
      {showSettings && (
        <SettingsModal
          notesLocation={notesLocation}
          geminiKey={geminiKey}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
