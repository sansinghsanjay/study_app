import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request: Request) {
  try {
    const { filePath } = await request.json();

    if (!filePath) {
      return NextResponse.json(
        { error: "File path is required" },
        { status: 400 }
      );
    }

    const resolvedPath = path.resolve(filePath.trim());

    // Security check: Verify file exists and is indeed a file
    if (!fs.existsSync(resolvedPath)) {
      return NextResponse.json(
        { error: `File not found: ${resolvedPath}` },
        { status: 404 }
      );
    }

    const stats = fs.statSync(resolvedPath);
    if (!stats.isFile()) {
      return NextResponse.json(
        { error: `Path is not a valid file: ${resolvedPath}` },
        { status: 400 }
      );
    }

    // Security check: Only allow reading markdown files
    const ext = path.extname(resolvedPath).toLowerCase();
    if (ext !== ".md" && ext !== ".markdown") {
      return NextResponse.json(
        { error: "Access denied. Only markdown files can be read." },
        { status: 403 }
      );
    }

    const content = await fs.promises.readFile(resolvedPath, "utf-8");

    return NextResponse.json({
      filePath: resolvedPath,
      content,
    });
  } catch (error: any) {
    console.error("Error reading file:", error);
    return NextResponse.json(
      { error: error.message || "Failed to read file content" },
      { status: 500 }
    );
  }
}
