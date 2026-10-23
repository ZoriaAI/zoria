import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const MODELS = ["gemini-3.5-flash-lite", "gemini-2.0-flash-lite", "gemini-2.0-flash"];

async function generateWithRetry(contents: any[], systemInstruction?: string) {
  for (const modelName of MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName, ...(systemInstruction ? { systemInstruction } : {}) });
      const result = await model.generateContent({ contents });
      return result.response.text();
    } catch (e: any) {
      const isRetryable = e?.status === 503 || e?.status === 404 || e?.message?.includes("503") || e?.message?.includes("high demand") || e?.message?.includes("404");
      if (isRetryable && modelName !== MODELS[MODELS.length - 1]) {
        console.log(`Model ${modelName} failed, trying next...`);
        continue;
      }
      throw e;
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const { messages, mode } = await req.json();

    if (mode === "title") {
      const reply = await generateWithRetry([
        { role: "user", parts: [{ text: `Give this chat a short title of 4-5 words max. No quotes, no punctuation at the end. Message: "${messages[0]?.content}"` }] }
      ]);
      return NextResponse.json({ reply: reply?.trim() || messages[0]?.content?.slice(0, 40) });
    }

    const systemPrompt = mode === "build"
      ? "You are ZoriaAI, an expert software engineer assistant. Help developers debug code, fix errors, review code, and solve technical problems. Be concise, precise, and always show code examples when relevant. Format code with proper markdown code blocks."
      : "You are ZoriaAI, a creative content strategist. Help creators write LinkedIn posts, tweets, emails, YouTube scripts, and other content. Be engaging, punchy, and tailor content to each platform's style.";

    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const reply = await generateWithRetry(contents, systemPrompt);
    return NextResponse.json({ reply });

  } catch (error: any) {
    console.error("Gemini error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
