import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetParam = searchParams.get("path");

    // Default to the OS user home directory if no target path is supplied
    let targetPath = targetParam ? targetParam.trim() : os.homedir();

    // Resolve path to make it absolute and clean
    targetPath = path.resolve(targetPath);

    // Verify directory exists
    if (!fs.existsSync(targetPath)) {
      return NextResponse.json(
        { error: `Path does not exist: ${targetPath}` },
        { status: 400 }
      );
    }

    const stats = fs.statSync(targetPath);
    if (!stats.isDirectory()) {
      return NextResponse.json(
        { error: `Path is not a directory: ${targetPath}` },
        { status: 400 }
      );
    }

    // Read subdirectories
    const entries = await fs.promises.readdir(targetPath, { withFileTypes: true });
    
    const subfolders = entries
      .filter((entry) => {
        // Exclude system/hidden directories to maintain cleanliness
        if (entry.name.startsWith(".") || entry.name.startsWith("$")) {
          return false;
        }
        try {
          return entry.isDirectory();
        } catch {
          return false;
        }
      })
      .map((entry) => ({
        name: entry.name,
        path: path.join(targetPath, entry.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    // Calculate parent path
    const parentPath = path.dirname(targetPath);
    const isRoot = parentPath === targetPath;

    return NextResponse.json({
      currentPath: targetPath,
      parentPath: isRoot ? null : parentPath,
      subfolders,
    });
  } catch (error: any) {
    console.error("Error in /api/browse:", error);
    return NextResponse.json(
      { error: error.message || "Failed to browse directory" },
      { status: 500 }
    );
  }
}
