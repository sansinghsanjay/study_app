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
        { error: "Note content is required for generating flashcards" },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `You are an elite educator and study assistant. Analyze the following markdown notes and extract the core concepts to generate a set of 5 to 10 highly effective study flashcards.

Requirements:
- Each flashcard must consist of a "question" and a clear, precise "answer".
- Questions should test understanding of terminology, processes, reasons, or comparisons.
- Answers should be direct, educational, and concise.
- You must return a valid JSON array of objects, with each object having exactly two fields: "question" and "answer".

Markdown Note Content:
"""
${content}
"""
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text || "[]";
    let flashcards = [];
    
    try {
      flashcards = JSON.parse(responseText);
    } catch (parseErr) {
      console.error("Failed to parse flashcards JSON:", responseText, parseErr);
      // Fallback: Try regex parsing if Gemini accidentally wrapped it in code fences
      const cleanJSON = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      flashcards = JSON.parse(cleanJSON);
    }

    return NextResponse.json({ flashcards });
  } catch (error: any) {
    console.error("Error in /api/ai/flashcards:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate study flashcards" },
      { status: 500 }
    );
  }
}
