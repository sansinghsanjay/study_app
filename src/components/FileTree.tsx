"use client";

import React, { useState } from "react";
import { Folder, FolderOpen, FileText, ChevronRight } from "lucide-react";

interface FileNode {
  name: string;
  path: string;
  isDir: boolean;
  children?: FileNode[];
}

interface FileTreeProps {
  tree: FileNode[];
  activeFilePath: string | null;
  onFileClick: (path: string, name: string) => void;
}

export default function FileTree({
  tree,
  activeFilePath,
  onFileClick,
}: FileTreeProps) {
  const [expandedNodes, setExpandedNodes] = useState<{ [key: string]: boolean }>({});

  const toggleNode = (nodePath: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodePath]: !prev[nodePath],
    }));
  };

  const renderTree = (nodes: FileNode[], depth: number = 0) => {
    return nodes.map((node) => {
      if (node.isDir) {
        const isExpanded = !!expandedNodes[node.path];
        return (
          <div key={node.path} className="tree-node">
            <div
              className="tree-row directory"
              style={{ paddingLeft: `${depth * 14 + 10}px` }}
              onClick={() => toggleNode(node.path)}
            >
              <div className={`tree-chevron ${isExpanded ? "expanded" : ""}`}>
                <ChevronRight size={14} />
              </div>
              {isExpanded ? (
                <FolderOpen size={16} style={{ color: "var(--accent-indigo)" }} />
              ) : (
                <Folder size={16} style={{ color: "var(--accent-indigo)" }} />
              )}
              <span style={{ fontSize: "14px" }}>{node.name}</span>
            </div>

            {isExpanded && node.children && node.children.length > 0 && (
              <div className="tree-children">
                {renderTree(node.children, depth + 1)}
              </div>
            )}
            
            {isExpanded && (!node.children || node.children.length === 0) && (
              <div
                style={{
                  paddingLeft: `${(depth + 1) * 14 + 32}px`,
                  fontSize: "12px",
                  color: "var(--text-muted)",
                  paddingTop: "4px",
                  paddingBottom: "4px",
                }}
              >
                Empty Folder
              </div>
            )}
          </div>
        );
      } else {
        const isActive = activeFilePath === node.path;
        return (
          <div
            key={node.path}
            className={`tree-row file ${isActive ? "active" : ""}`}
            style={{ paddingLeft: `${depth * 14 + 32}px` }}
            onClick={() => onFileClick(node.path, node.name)}
          >
            <FileText size={15} style={{ color: isActive ? "var(--text-primary)" : "var(--text-secondary)" }} />
            <span style={{ fontSize: "13px", wordBreak: "break-all" }}>{node.name}</span>
          </div>
        );
      }
    });
  };

  if (tree.length === 0) {
    return (
      <div
        style={{
          color: "var(--text-muted)",
          fontSize: "13px",
          textAlign: "center",
          padding: "20px 10px",
        }}
      >
        No markdown (.md) files found in this folder.
      </div>
    );
  }

  return <div style={{ display: "flex", flexDirection: "column" }}>{renderTree(tree)}</div>;
}
