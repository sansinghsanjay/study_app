import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

interface ChatMessage {
  role: "user" | "model" | "assistant";
  content: string;
}

export async function POST(request: Request) {
  try {
    const apiKey = request.headers.get("x-gemini-key") || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API Key is missing. Please add your key in the settings panel." },
        { status: 400 }
      );
    }

    const { content, message, history } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "User message is required" },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    // Setup the system grounding instructions incorporating note content
    const systemInstruction = `You are "Study AI", an elite personal tutor helping the user study their markdown notes.
You must ground your answers in the active study notes provided below.
Rules:
- Be highly informative, precise, encouraging, and clear.
- If the user asks something outside the note's scope, try to connect it back to the note, but feel free to expand as an educator to explain concepts thoroughly.
- Use markdown in your responses (bullet points, bold text, code blocks) to make your answers easy to read.

---
ACTIVE NOTES CONTENT:
${content || "No notes loaded."}
---
`;

    // Map conversation history to Gemini contents format
    const contents: any[] = [];

    if (history && Array.isArray(history)) {
      history.forEach((msg: ChatMessage) => {
        // Map roles standardly (Gemini expects 'user' and 'model')
        const role = msg.role === "assistant" ? "model" : msg.role;
        contents.push({
          role,
          parts: [{ text: msg.content }],
        });
      });
    }

    // Add current user message
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction,
      },
    });

    const reply = response.text || "I was unable to formulate a response. Please try asking again.";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Error in /api/ai/chat:", error);
    return NextResponse.json(
      { error: error.message || "Failed to get AI chat response" },
      { status: 500 }
    );
  }
}
