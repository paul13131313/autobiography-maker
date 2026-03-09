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

/* 同心円SVG背景 */
function ConcentricCircles({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 800 800"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%]"
        style={{ animation: "concentric-pulse 8s ease-in-out infinite" }}
      >
        {[100, 150, 200, 260, 330, 410, 500].map((r, i) => (
          <circle
            key={i}
            cx="400"
            cy="400"
            r={r}
            fill="none"
            stroke="#000"
            strokeWidth="0.5"
            opacity={0.06 + i * 0.01}
          />
        ))}
      </svg>
    </div>
  );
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
      body: JSON.stringify({ name, birthYear, age, gender, answers: qaPayload }),
    });

    const data = await res.json();
    if (data.error) {
      alert("生成中にエラーが発生しました。もう一度お試しください。");
      setPhase("questions");
      return;
    }
    setAutobiography(data.autobiography || "");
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
      <div className="min-h-screen flex relative" style={{ background: "#F3EFE7" }}>
        <ConcentricCircles />

        {/* 右サイドのオレンジ縦帯 */}
        <div
          className="fixed right-0 top-0 h-full w-14 md:w-20 flex items-center justify-center z-10"
          style={{ background: "#FF9966" }}
        >
          <span
            className="text-lg md:text-2xl font-bold tracking-[0.3em]"
            style={{
              color: "#F3EFE7",
              writingMode: "vertical-rl",
              fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
            }}
          >
            自伝メーカー
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center p-4 pr-20 md:pr-28 relative z-1">
          <div className="w-full max-w-lg">
            <div className="text-center mb-12">
              <h1
                className="text-4xl md:text-5xl mb-3 font-bold"
                style={{
                  color: "#000",
                  fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
                }}
              >
                自伝メーカー
              </h1>
              <p
                className="text-sm tracking-[0.3em]"
                style={{ color: "#8a8578", fontFamily: "var(--font-manrope), 'Manrope', sans-serif" }}
              >
                — BIOGRAPHY MAKER —
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm mb-2" style={{ color: "#8a8578" }}>
                  お名前 <span style={{ color: "#FF9966" }}>*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="山田 太郎"
                  className="w-full px-4 py-3 rounded-none border focus:outline-none focus:border-[#FF9966]"
                  style={{
                    background: "#fff",
                    borderColor: "#d5cfc3",
                    color: "#000",
                    fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
                  }}
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: "#8a8578" }}>
                  生年月日 <span style={{ color: "#FF9966" }}>*</span>
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-none border focus:outline-none focus:border-[#FF9966]"
                  style={{
                    background: "#fff",
                    borderColor: "#d5cfc3",
                    color: "#000",
                    fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
                  }}
                />
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: "#8a8578" }}>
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
                        background: gender === opt.value ? "#FF9966" : "#fff",
                        borderColor: gender === opt.value ? "#FF9966" : "#d5cfc3",
                        color: gender === opt.value ? "#F3EFE7" : "#8a8578",
                        fontFamily: "var(--font-manrope), 'Manrope', sans-serif",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2" style={{ color: "#8a8578" }}>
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
                      background: "#fff",
                      borderColor: "#d5cfc3",
                      color: "#8a8578",
                      fontFamily: "var(--font-manrope), 'Manrope', sans-serif",
                    }}
                  >
                    写真を選択
                  </button>
                  {photo && (
                    <div
                      className="w-16 h-20 bg-cover bg-center border"
                      style={{
                        backgroundImage: `url(${photo})`,
                        borderColor: "#d5cfc3",
                        filter: "sepia(30%)",
                      }}
                    />
                  )}
                </div>
              </div>

              <button
                disabled={!canStart}
                onClick={() => setPhase("questions")}
                className="w-full py-4 text-lg tracking-wider transition-all"
                style={{
                  background: canStart ? "#000" : "#d5cfc3",
                  color: canStart ? "#F3EFE7" : "#8a8578",
                  fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
                  cursor: canStart ? "pointer" : "not-allowed",
                }}
              >
                自伝を綴り始める
              </button>

              <p className="text-center text-xs" style={{ color: "#8a8578" }}>
                全18問 · スキップ自由 · 所要時間 10〜15分
              </p>
            </div>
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
      <div className="min-h-screen flex flex-col relative" style={{ background: "#F3EFE7" }}>
        {/* オレンジ縦帯 */}
        <div
          className="fixed right-0 top-0 h-full w-14 md:w-20 z-10"
          style={{ background: "#FF9966" }}
        />

        {/* Progress bar */}
        <div className="w-full h-1" style={{ background: "#d5cfc3" }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, background: "#FF9966" }}
          />
        </div>

        <div className="flex-1 flex items-center justify-center p-4 pr-20 md:pr-28">
          <div className="w-full max-w-2xl">
            {/* Category & era */}
            <div className="mb-2 flex items-center gap-3">
              <span
                className="text-xs tracking-wider font-bold"
                style={{ color: "#FF9966" }}
              >
                {q.category}
              </span>
              <span className="text-xs" style={{ color: "#8a8578" }}>
                {q.era}
              </span>
            </div>

            {/* Question number */}
            <p className="text-xs mb-6" style={{ color: "#8a8578" }}>
              {currentQ + 1} / {questions.length}
            </p>

            {/* Question card */}
            <div
              className="p-6 mb-8"
              style={{
                background: "#fff",
                borderLeft: "4px solid #FF9966",
              }}
            >
              <p
                className="text-lg md:text-xl leading-relaxed"
                style={{
                  color: "#000",
                  fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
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
              className="w-full px-4 py-3 mb-8 border resize-none focus:outline-none focus:border-[#FF9966]"
              style={{
                background: "#fff",
                borderColor: "#d5cfc3",
                color: "#000",
                fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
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
                style={{ color: "#8a8578", fontFamily: "var(--font-manrope), 'Manrope', sans-serif" }}
              >
                スキップ →
              </button>

              {isLast ? (
                <button
                  onClick={handleGenerate}
                  className="px-8 py-3 text-sm tracking-wider"
                  style={{
                    background: "#000",
                    color: "#F3EFE7",
                    fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
                  }}
                >
                  自伝を生成する
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQ(currentQ + 1)}
                  className="px-8 py-3 text-sm tracking-wider"
                  style={{
                    background: "#000",
                    color: "#F3EFE7",
                    fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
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
                style={{ color: "#8a8578" }}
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
        className="min-h-screen flex items-center justify-center relative"
        style={{ background: "#F3EFE7" }}
      >
        <ConcentricCircles />

        {/* オレンジ縦帯 */}
        <div
          className="fixed right-0 top-0 h-full w-14 md:w-20 z-10"
          style={{ background: "#FF9966" }}
        />

        <div className="text-center relative z-1">
          <div
            className="text-5xl mb-8"
            style={{ color: "#FF9966", animation: "spin-slow 3s linear infinite" }}
          >
            ✦
          </div>
          <p
            className="text-xl mb-3"
            style={{
              color: "#000",
              fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
            }}
          >
            あなたの物語を紡いでいます...
          </p>
          <p
            className="text-sm"
            style={{
              color: "#8a8578",
              fontFamily: "var(--font-manrope), 'Manrope', sans-serif",
            }}
          >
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
            className="text-xl md:text-2xl text-center mt-12 mb-6 tracking-wider font-bold"
            style={{
              color: "#000",
              fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
            }}
          >
            <span style={{ color: "#FF9966" }}>—</span>{" "}
            {trimmed.replace("## ", "")}{" "}
            <span style={{ color: "#FF9966" }}>—</span>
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
              color: "#000",
              fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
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
    <div className="min-h-screen relative" style={{ background: "#F3EFE7" }}>
      {/* オレンジ縦帯 */}
      <div
        className="fixed right-0 top-0 h-full w-14 md:w-20 z-10"
        style={{ background: "#FF9966" }}
      />

      {/* Cover */}
      <div className="flex flex-col items-center justify-center py-20 px-4 pr-20 md:pr-28 text-center relative">
        <ConcentricCircles />

        <p
          className="text-xs tracking-[0.4em] mb-8 relative z-1"
          style={{ color: "#8a8578" }}
        >
          THE AUTOBIOGRAPHY OF
        </p>

        {photo && (
          <div
            className="w-40 h-52 mb-8 bg-cover bg-center border-2 relative z-1"
            style={{
              backgroundImage: `url(${photo})`,
              borderColor: "#FF9966",
              filter: "sepia(30%)",
            }}
          />
        )}

        <h1
          className="text-3xl md:text-5xl mb-4 font-bold relative z-1"
          style={{
            color: "#000",
            fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
          }}
        >
          {name}
        </h1>

        <p className="text-sm relative z-1" style={{ color: "#8a8578" }}>
          {birthYearDisplay}年 —
        </p>

        <div
          className="w-16 h-px mt-8 relative z-1"
          style={{ background: "#FF9966" }}
        />
      </div>

      {/* Body */}
      <div className="max-w-2xl mx-auto px-6 pb-20 pr-20 md:pr-28">
        {renderAutobiography()}
      </div>

      {/* Actions */}
      <div className="max-w-2xl mx-auto px-6 pb-20 pr-20 md:pr-28 text-center space-y-4">
        <div
          className="w-16 h-px mx-auto mb-8"
          style={{ background: "#d5cfc3" }}
        />

        <button
          onClick={() => window.print()}
          className="w-full py-3 border text-sm tracking-wider"
          style={{
            borderColor: "#000",
            color: "#000",
            fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
            background: "transparent",
          }}
        >
          印刷する
        </button>

        <button
          disabled
          className="w-full py-3 border text-sm tracking-wider cursor-not-allowed"
          style={{
            borderColor: "#d5cfc3",
            color: "#8a8578",
            fontFamily: "var(--font-noto-serif-jp), 'Noto Serif JP', serif",
            background: "transparent",
          }}
        >
          製本して郵送 ¥2,980（準備中）
        </button>

        <button
          onClick={resetAll}
          className="text-sm mt-4 underline"
          style={{
            color: "#8a8578",
            fontFamily: "var(--font-manrope), 'Manrope', sans-serif",
          }}
        >
          最初からやり直す
        </button>
      </div>
    </div>
  );
}
