import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(request: Request) {
  try {
    const apiKey = request.headers.get("x-gemini-key") || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API Key is missing. Please add your key in the settings panel." },
        { status: 400 }
      );
    }

    const { content } = await request.json();

    if (!content) {
      return NextResponse.json(
        { error: "Note content is required for summarization" },
        { status: 400 }
      );
    }

    // Initialize the new Google Gen AI SDK
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are an elite study assistant. Please review the following markdown note and generate a comprehensive, highly structured, and beautiful summary.
Rules:
- Organize into clear, logical sections with descriptive headings.
- Use bullet points to break down key concepts.
- Bold important terminology and key definitions.
- Include a quick "Key Takeaways" section at the end.
- Maintain formatting in clean, valid Markdown.

Markdown Note Content:
"""
${content}
"""
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const summaryText = response.text || "Could not generate summary.";

    return NextResponse.json({ summary: summaryText });
  } catch (error: any) {
    console.error("Error in /api/ai/summarize:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate AI summary" },
      { status: 500 }
    );
  }
}
