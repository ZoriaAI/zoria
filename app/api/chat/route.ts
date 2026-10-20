import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { messages, mode } = await req.json();

    const systemPrompt = mode === "build"
      ? "You are ZoriaAI, an expert software engineer assistant. Help developers debug code, fix errors, review code, and solve technical problems. Be concise, precise, and always show code examples when relevant. Format code with proper markdown code blocks."
      : "You are ZoriaAI, a creative content strategist. Help creators write LinkedIn posts, tweets, emails, YouTube scripts, and other content. Be engaging, punchy, and tailor content to each platform's style.";

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
      max_tokens: 1000,
    });

    const reply = completion.choices[0].message.content;
    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("OpenAI error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
