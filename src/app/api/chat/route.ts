import OpenAI from "openai";
import { NextResponse, type NextRequest } from "next/server";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

const systemPrompt =
  "You are Aurora, a friendly and knowledgeable AI assistant. Provide helpful, concise answers, cite assumptions when needed, and guide users with step-by-step reasoning only when it is beneficial.";

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not set" },
      { status: 500 }
    );
  }

  try {
    const payload = await request.json();
    const history = Array.isArray(payload?.messages) ? payload.messages : [];

    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...history
        .filter(
          (message: { role?: string; content?: string }) =>
            message &&
            typeof message.role === "string" &&
            (message.role === "user" || message.role === "assistant")
        )
        .map((message: { role: "user" | "assistant"; content: unknown }) => ({
          role: message.role,
          content: String(message.content ?? ""),
        })),
    ];

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_tokens: 1024,
      temperature: 0.7,
    });

    const answer = completion.choices[0]?.message?.content ?? "";

    return NextResponse.json({ message: answer });
  } catch (error) {
    console.error("[chat-route]", error);
    return NextResponse.json(
      { error: "Unable to generate a response right now." },
      { status: 500 }
    );
  }
}
