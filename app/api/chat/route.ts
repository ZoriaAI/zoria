import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { messages, mode } = await req.json();

    const systemPrompt = mode === "build"
      ? "You are ZoriaAI, an expert software engineer assistant. Help developers debug code, fix errors, review code, and solve technical problems. Be concise, precise, and always show code examples when relevant. Format code with proper markdown code blocks."
      : "You are ZoriaAI, a creative content strategist. Help creators write LinkedIn posts, tweets, emails, YouTube scripts, and other content. Be engaging, punchy, and tailor content to each platform's style.";

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: systemPrompt,
    });

    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1].content;

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Gemini error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
