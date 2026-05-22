import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface FileNode {
  name: string;
  path: string;
  isDir: boolean;
  children?: FileNode[];
}

// Directories to ignore during scanning
const EXCLUDED_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "out",
  ".idea",
  ".vscode",
  "bin",
  "obj",
  ".gemini"
]);

function buildFileTree(dirPath: string, relativeRoot: string = ""): FileNode[] {
  const nodes: FileNode[] = [];
  
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const entryName = entry.name;
    
    // Ignore hidden files, system files, and excluded directories
    if (entryName.startsWith(".") || entryName.startsWith("$") || EXCLUDED_DIRS.has(entryName)) {
      continue;
    }

    const fullPath = path.join(dirPath, entryName);

    if (entry.isDirectory()) {
      const children = buildFileTree(fullPath, path.join(relativeRoot, entryName));
      // Only include folders in our tree if they are not empty or contain subfolders/markdown files
      // This keeps the study space extremely clean
      nodes.push({
        name: entryName,
        path: fullPath,
        isDir: true,
        children: children.sort((a, b) => {
          // Sort folders first, then files alphabetically
          if (a.isDir && !b.isDir) return -1;
          if (!a.isDir && b.isDir) return 1;
          return a.name.localeCompare(b.name);
        }),
      });
    } else if (entry.isFile()) {
      const ext = path.extname(entryName).toLowerCase();
      // We only care about Markdown files for our study app
      if (ext === ".md" || ext === ".markdown") {
        nodes.push({
          name: entryName,
          path: fullPath,
          isDir: false,
        });
      }
    }
  }

  // Sort nodes: directories first, then files, both alphabetically
  return nodes.sort((a, b) => {
    if (a.isDir && !b.isDir) return -1;
    if (!a.isDir && b.isDir) return 1;
    return a.name.localeCompare(b.name);
  });
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetPath = searchParams.get("path");

    if (!targetPath) {
      return NextResponse.json(
        { error: "Notes location path is required" },
        { status: 400 }
      );
    }

    const resolvedPath = path.resolve(targetPath.trim());

    if (!fs.existsSync(resolvedPath)) {
      return NextResponse.json(
        { error: `Folder path does not exist: ${resolvedPath}` },
        { status: 400 }
      );
    }

    const stats = fs.statSync(resolvedPath);
    if (!stats.isDirectory()) {
      return NextResponse.json(
        { error: `Specified path is not a folder: ${resolvedPath}` },
        { status: 400 }
      );
    }

    const tree = buildFileTree(resolvedPath);

    return NextResponse.json({
      rootPath: resolvedPath,
      tree,
    });
  } catch (error: any) {
    console.error("Error building file tree:", error);
    return NextResponse.json(
      { error: error.message || "Failed to scan notes folder" },
      { status: 500 }
    );
  }
}
