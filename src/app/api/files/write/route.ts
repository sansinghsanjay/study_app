import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request: Request) {
  try {
    const { filePath, content } = await request.json();

    if (!filePath) {
      return NextResponse.json(
        { error: "File path is required" },
        { status: 400 }
      );
    }

    if (content === undefined || content === null) {
      return NextResponse.json(
        { error: "Content is required to write file" },
        { status: 400 }
      );
    }

    const resolvedPath = path.resolve(filePath.trim());

    // Security check: Only allow writing to markdown files
    const ext = path.extname(resolvedPath).toLowerCase();
    if (ext !== ".md" && ext !== ".markdown") {
      return NextResponse.json(
        { error: "Access denied. Only markdown files can be written." },
        { status: 403 }
      );
    }

    // Ensure the parent directory exists
    const parentDir = path.dirname(resolvedPath);
    if (!fs.existsSync(parentDir)) {
      await fs.promises.mkdir(parentDir, { recursive: true });
    }

    // Write content to disk
    await fs.promises.writeFile(resolvedPath, content, "utf-8");

    return NextResponse.json({
      success: true,
      filePath: resolvedPath,
      message: "File saved successfully",
    });
  } catch (error: any) {
    console.error("Error writing file:", error);
    return NextResponse.json(
      { error: error.message || "Failed to write file content" },
      { status: 500 }
    );
  }
}
