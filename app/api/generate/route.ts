import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  const { name, birthYear, age, gender, answers } = await req.json();

  if (!name || !birthYear) {
    return NextResponse.json(
      { error: "名前と生年は必須です" },
      { status: 400 }
    );
  }

  const genderText = gender === "male" ? "男性" : gender === "female" ? "女性" : "";
  const genderLine = genderText ? `性別: ${genderText}` : "";

  const qaText = (answers as { question: string; answer: string }[])
    .filter((a) => a.answer.trim() !== "")
    .map((a, i) => `Q${i + 1}. ${a.question}\nA. ${a.answer}`)
    .join("\n\n");

  const systemPrompt = `あなたは世界的に著名な伝記作家です。偉人伝のスタイルで、一人の人間の人生を壮大かつ格調高く描写してください。
文章は三人称で、4〜6つの章に分け、各章にはドラマチックな章タイトルをつけてください。
最後に「後記」として、この人物の人生の意味を総括する一段落を添えてください。
章タイトルは「## 第一章 ～～」の形式で記述してください。後記は「## 後記」としてください。
文体は格調高く、文学的でありながら読みやすいものにしてください。`;

  const userPrompt = `以下の情報をもとに、この人物の自伝を執筆してください。

名前: ${name}
生年: ${birthYear}年
現在の年齢: ${age}歳
${genderLine}

--- 本人から聞き取った回答 ---
${qaText}

上記の情報をもとに、誕生から現在、そして未来への展望までを描く壮大な自伝を4〜6章構成で執筆してください。`;

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-5-5",
      ...({ thinking: { type: "between_tools" } } as object),
      max_tokens: 8000,
      messages: [
        {
          role: "user",
          content: userPrompt,
        },
      ],
      system: systemPrompt,
    });

    const autobiography =
      message.content[0].type === "text" ? message.content[0].text : "";

    return NextResponse.json({ autobiography });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("API Error:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
