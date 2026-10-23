import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const MODELS = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-flash-latest"];

export async function POST(req: NextRequest) {
  try {
    const { messages, mode } = await req.json();

    if (mode === "title") {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: `Give this chat a short title of 4-5 words max. No quotes, no punctuation at the end. Message: "${messages[0]?.content}"` }] }]
      });
      return NextResponse.json({ reply: result.response.text().trim() });
    }
    const systemPrompt = mode === "build"
      ? "You are ZoriaAI, an expert software engineer assistant. Help developers debug code, fix errors, review code, and solve technical problems. Be concise, precise, and always show code examples when relevant. Format code with proper markdown code blocks."
      : "You are ZoriaAI, a creative content strategist. Help creators write LinkedIn posts, tweets, emails, YouTube scripts, and other content. Be engaging, punchy, and tailor content to each platform's style.";

    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      systemInstruction: systemPrompt,
    });

    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const result = await model.generateContent({ contents });
    const reply = result.response.text(); 

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Gemini error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } 
}
