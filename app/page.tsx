"use client";

import { useState, useRef } from "react";

type Phase = "intro" | "questions" | "generating" | "result";

interface QuestionItem {
  category: string;
  era: string;
  question: string;
}

function buildQuestions(birthYear: number): QuestionItem[] {
  const elemStart = birthYear + 6;
  const midStart = birthYear + 12;
  const highStart = birthYear + 15;
  const gradYear = birthYear + 18;

  return [
    { category: "誕生と出自", era: `${birthYear}年`, question: "あなたの出身地はどこですか？ どんな家族構成でしたか？" },
    { category: "家族の肖像", era: `${birthYear}年代`, question: "ご両親はどんな人柄でしたか？ 家庭の雰囲気を教えてください。" },
    { category: "幼少の記憶", era: `${birthYear + 3}〜${elemStart}年頃`, question: "最も古い記憶は何ですか？ その情景を教えてください。" },
    { category: "少年少女時代", era: `${elemStart}〜${midStart}年`, question: "小学生時代、あなたはどんな性格でしたか？ あだ名はありましたか？" },
    { category: "少年少女時代", era: `${elemStart}〜${midStart}年`, question: "子供の頃の夢は何でしたか？" },
    { category: "青春前夜", era: `${midStart}〜${highStart}年`, question: "中学時代、部活や熱中していたことはありましたか？" },
    { category: "青春前夜", era: `${midStart}〜${highStart}年`, question: "中学時代の忘れられないエピソードを教えてください。" },
    { category: "青春爛漫", era: `${highStart}〜${gradYear}年`, question: "高校時代、最も情熱を燃やしたことは何ですか？" },
    { category: "青春爛漫", era: `${highStart}〜${gradYear}年`, question: "高校時代の忘れられない思い出を教えてください。" },
    { category: "旅立ちの時", era: `${gradYear}年`, question: "卒業後、どんな進路を選びましたか？ その決断の理由は？" },
    { category: "青年の野望", era: `${gradYear}〜${gradYear + 4}年頃`, question: "サークル・アルバイト・若き日に熱中したことはありますか？" },
    { category: "社会への船出", era: `${gradYear + 4}年頃〜`, question: "社会に出たとき、最初の経験はどんなものでしたか？" },
    { category: "仕事と使命", era: "キャリア", question: "仕事で最も誇りに思う成果は何ですか？" },
    { category: "運命の岐路", era: "人生の転機", question: "人生で最も大きな転機は何でしたか？" },
    { category: "縁と絆", era: "出会い", question: "あなたの人生を変えた出会いについて教えてください。" },
    { category: "信念と哲学", era: "価値観", question: "大切にしてきた言葉や価値観はありますか？" },
    { category: "現在という章", era: "現在", question: "今、最も力を注いでいることは何ですか？" },
    { category: "未来への遺言", era: "未来", question: "後世や未来の自分に伝えたい言葉はありますか？" },
  ];
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(18).fill(""));
  const [autobiography, setAutobiography] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const birthYear = birthDate ? new Date(birthDate).getFullYear() : 0;
  const age = birthDate
    ? Math.floor(
        (Date.now() - new Date(birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000)
      )
    : 0;
  const questions = birthYear ? buildQuestions(birthYear) : [];
  const canStart = name.trim() !== "" && birthDate !== "";

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setPhoto(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    setPhase("generating");
    const qaPayload = questions.map((q, i) => ({
      question: q.question,
      answer: answers[i] || "",
    }));

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        birthYear,
        age,
        gender,
        answers: qaPayload,
      }),
    });

    const data = await res.json();
    setAutobiography(data.autobiography);
    setPhase("result");
  };

  const resetAll = () => {
    setPhase("intro");
    setName("");
    setBirthDate("");
    setGender("");
    setPhoto(null);
    setCurrentQ(0);
    setAnswers(Array(18).fill(""));
    setAutobiography("");
  };

  /* ─── Intro ─── */
  if (phase === "intro") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#0c0b08" }}>
        <div className="w-full max-w-lg">
          <div className="text-center mb-12">
            <h1
              className="text-4xl md:text-5xl mb-3"
              style={{ color: "#c9a84c", fontFamily: "Georgia, serif", fontStyle: "italic" }}
            >
              自伝メーカー
            </h1>
            <p className="text-sm tracking-[0.3em]" style={{ color: "#8a7a5a" }}>
              — BIOGRAPHY MAKER —
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm mb-2" style={{ color: "#8a7a5a" }}>
                お名前 <span style={{ color: "#c9a84c" }}>*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="山田 太郎"
                className="w-full px-4 py-3 rounded-none border focus:outline-none"
                style={{
                  background: "#1a1812",
                  borderColor: "#3a3520",
                  color: "#c4a87e",
                  fontFamily: "Georgia, serif",
                }}
              />
            </div>

            <div>
              <label className="block text-sm mb-2" style={{ color: "#8a7a5a" }}>
                生年月日 <span style={{ color: "#c9a84c" }}>*</span>
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-4 py-3 rounded-none border focus:outline-none"
                style={{
                  background: "#1a1812",
                  borderColor: "#3a3520",
                  color: "#c4a87e",
                  fontFamily: "Georgia, serif",
                }}
              />
            </div>

            <div>
              <label className="block text-sm mb-2" style={{ color: "#8a7a5a" }}>
                性別（任意）
              </label>
              <div className="flex gap-4">
                {[
                  { value: "male", label: "男性" },
                  { value: "female", label: "女性" },
                  { value: "", label: "回答しない" },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setGender(opt.value)}
                    className="px-4 py-2 border text-sm transition-colors"
                    style={{
                      background: gender === opt.value ? "#c9a84c" : "#1a1812",
                      borderColor: gender === opt.value ? "#c9a84c" : "#3a3520",
                      color: gender === opt.value ? "#0c0b08" : "#8a7a5a",
                      fontFamily: "Georgia, serif",
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2" style={{ color: "#8a7a5a" }}>
                写真（任意）
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <div className="flex items-center gap-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 border text-sm"
                  style={{
                    background: "#1a1812",
                    borderColor: "#3a3520",
                    color: "#8a7a5a",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  写真を選択
                </button>
                {photo && (
                  <div
                    className="w-16 h-20 bg-cover bg-center border"
                    style={{
                      backgroundImage: `url(${photo})`,
                      borderColor: "#3a3520",
                      filter: "sepia(40%)",
                    }}
                  />
                )}
              </div>
            </div>

            <button
              disabled={!canStart}
              onClick={() => setPhase("questions")}
              className="w-full py-4 text-lg tracking-wider transition-opacity"
              style={{
                background: canStart
                  ? "linear-gradient(135deg, #c9a84c, #a08030)"
                  : "#3a3520",
                color: canStart ? "#0c0b08" : "#5a5040",
                fontFamily: "Georgia, serif",
                cursor: canStart ? "pointer" : "not-allowed",
              }}
            >
              自伝を綴り始める
            </button>

            <p className="text-center text-xs" style={{ color: "#5a5040" }}>
              全18問 · スキップ自由 · 所要時間 10〜15分
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Questions ─── */
  if (phase === "questions") {
    const q = questions[currentQ];
    const progress = ((currentQ + 1) / questions.length) * 100;
    const isLast = currentQ === questions.length - 1;

    return (
      <div className="min-h-screen flex flex-col" style={{ background: "#0c0b08" }}>
        {/* Progress bar */}
        <div className="w-full h-1" style={{ background: "#1a1812" }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, background: "#c9a84c" }}
          />
        </div>

        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl">
            {/* Category & era */}
            <div className="mb-2 flex items-center gap-3">
              <span className="text-xs tracking-wider" style={{ color: "#c9a84c" }}>
                {q.category}
              </span>
              <span className="text-xs" style={{ color: "#5a5040" }}>
                {q.era}
              </span>
            </div>

            {/* Question number */}
            <p className="text-xs mb-6" style={{ color: "#5a5040" }}>
              {currentQ + 1} / {questions.length}
            </p>

            {/* Question card */}
            <div
              className="p-6 mb-8"
              style={{
                background: "#1a1812",
                borderLeft: "3px solid #c9a84c",
              }}
            >
              <p
                className="text-lg md:text-xl leading-relaxed"
                style={{
                  color: "#c4a87e",
                  fontFamily: "Georgia, serif",
                  fontStyle: "italic",
                }}
              >
                {q.question}
              </p>
            </div>

            {/* Answer textarea */}
            <textarea
              value={answers[currentQ]}
              onChange={(e) => {
                const next = [...answers];
                next[currentQ] = e.target.value;
                setAnswers(next);
              }}
              rows={5}
              placeholder="ここに回答を記入してください..."
              className="w-full px-4 py-3 mb-8 border resize-none focus:outline-none"
              style={{
                background: "#1a1812",
                borderColor: "#3a3520",
                color: "#c4a87e",
                fontFamily: "Georgia, serif",
                lineHeight: 1.8,
              }}
            />

            {/* Buttons */}
            <div className="flex justify-between items-center">
              <button
                onClick={() => {
                  if (isLast) {
                    handleGenerate();
                  } else {
                    setCurrentQ(currentQ + 1);
                  }
                }}
                className="text-sm"
                style={{ color: "#5a5040", fontFamily: "Georgia, serif" }}
              >
                スキップ →
              </button>

              {isLast ? (
                <button
                  onClick={handleGenerate}
                  className="px-8 py-3 text-sm tracking-wider"
                  style={{
                    background: "linear-gradient(135deg, #c9a84c, #a08030)",
                    color: "#0c0b08",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  自伝を生成する
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQ(currentQ + 1)}
                  className="px-8 py-3 text-sm tracking-wider"
                  style={{
                    background: "linear-gradient(135deg, #c9a84c, #a08030)",
                    color: "#0c0b08",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  次の問いへ
                </button>
              )}
            </div>

            {/* Back button */}
            {currentQ > 0 && (
              <button
                onClick={() => setCurrentQ(currentQ - 1)}
                className="mt-4 text-xs"
                style={{ color: "#5a5040" }}
              >
                ← 前の問いに戻る
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ─── Generating ─── */
  if (phase === "generating") {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#0c0b08" }}
      >
        <div className="text-center">
          <div
            className="text-5xl mb-8 animate-spin"
            style={{ color: "#c9a84c", animationDuration: "3s" }}
          >
            ✦
          </div>
          <p
            className="text-xl mb-3"
            style={{ color: "#c4a87e", fontFamily: "Georgia, serif" }}
          >
            あなたの物語を紡いでいます...
          </p>
          <p className="text-sm" style={{ color: "#5a5040", fontFamily: "Georgia, serif" }}>
            偉大な物語には、相応の時間が必要です。
          </p>
        </div>
      </div>
    );
  }

  /* ─── Result ─── */
  const birthYearDisplay = birthDate ? new Date(birthDate).getFullYear() : "";

  const renderAutobiography = () => {
    const lines = autobiography.split("\n");
    const elements: React.ReactNode[] = [];

    lines.forEach((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("## ")) {
        elements.push(
          <h2
            key={i}
            className="text-xl md:text-2xl text-center mt-12 mb-6 tracking-wider"
            style={{ color: "#c9a84c", fontFamily: "Georgia, serif" }}
          >
            {trimmed.replace("## ", "")}
          </h2>
        );
      } else if (trimmed === "") {
        elements.push(<br key={i} />);
      } else {
        elements.push(
          <p
            key={i}
            className="mb-4"
            style={{
              color: "#c4a87e",
              fontFamily: "Georgia, serif",
              lineHeight: 2.0,
              textIndent: "1em",
            }}
          >
            {trimmed}
          </p>
        );
      }
    });

    return elements;
  };

  return (
    <div className="min-h-screen" style={{ background: "#0c0b08" }}>
      {/* Cover */}
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <p
          className="text-xs tracking-[0.4em] mb-8"
          style={{ color: "#5a5040" }}
        >
          THE AUTOBIOGRAPHY OF
        </p>

        {photo && (
          <div
            className="w-40 h-52 mb-8 bg-cover bg-center border"
            style={{
              backgroundImage: `url(${photo})`,
              borderColor: "#3a3520",
              filter: "sepia(50%)",
            }}
          />
        )}

        <h1
          className="text-3xl md:text-5xl mb-4"
          style={{ color: "#c9a84c", fontFamily: "Georgia, serif", fontStyle: "italic" }}
        >
          {name}
        </h1>

        <p className="text-sm" style={{ color: "#5a5040" }}>
          {birthYearDisplay}年 —
        </p>

        <div
          className="w-16 h-px mt-8"
          style={{ background: "#c9a84c" }}
        />
      </div>

      {/* Body */}
      <div className="max-w-2xl mx-auto px-6 pb-20">
        {renderAutobiography()}
      </div>

      {/* Actions */}
      <div className="max-w-2xl mx-auto px-6 pb-20 text-center space-y-4">
        <div
          className="w-16 h-px mx-auto mb-8"
          style={{ background: "#3a3520" }}
        />

        <button
          onClick={() => window.print()}
          className="w-full py-3 border text-sm tracking-wider"
          style={{
            borderColor: "#c9a84c",
            color: "#c9a84c",
            fontFamily: "Georgia, serif",
            background: "transparent",
          }}
        >
          印刷する
        </button>

        <button
          disabled
          className="w-full py-3 border text-sm tracking-wider cursor-not-allowed"
          style={{
            borderColor: "#3a3520",
            color: "#5a5040",
            fontFamily: "Georgia, serif",
            background: "transparent",
          }}
        >
          製本して郵送 ¥2,980（準備中）
        </button>

        <button
          onClick={resetAll}
          className="text-sm mt-4 underline"
          style={{ color: "#5a5040", fontFamily: "Georgia, serif" }}
        >
          最初からやり直す
        </button>
      </div>
    </div>
  );
}
