import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type QuizQuestion = {
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
};

const clampCount = (value: unknown) => Math.max(1, Math.min(10, Number(value || 5)));

// Updated Fallback to match the new progression logic
const fallbackQuiz = (topicName: string, count: number): QuizQuestion[] =>
  Array.from({ length: count }).map((_, index) => ({
    question: `${topicName}: practice question ${index + 1}?`,
    options: ["Option A", "Option B", "Option C", "Option D"],
    correct_answer: "Option A",
    explanation: "Review the concept and solve the problem step by step.",
  }));

const fallback = (task: string, payload: Record<string, unknown>) => {
  const topicName = typeof payload?.topic === "object" && payload.topic && "name" in payload.topic 
    ? String(payload.topic.name) 
    : "Mathematics";

  if (task === "daily_challenge") {
    return {
      question: "What is $\\sqrt{144} + 5$?",
      answer: "17",
      hint: "Square root first, then add.",
    };
  }

  return {
    questions: fallbackQuiz(topicName, clampCount(payload?.count)),
  };
};

const normalizeResult = (task: string, payload: Record<string, unknown>, raw: Record<string, unknown>) => {
  if (task !== "quiz" && task !== "assignment") return raw;
  
  const topicName = typeof payload?.topic === "object" && payload.topic && "name" in payload.topic 
    ? String(payload.topic.name) 
    : "Mathematics";
    
  const sourceQuestions = Array.isArray(raw?.questions) ? raw.questions : [];
  if (sourceQuestions.length === 0) return { questions: fallbackQuiz(topicName, clampCount(payload?.count)) };

  return {
    questions: sourceQuestions.map((q: any, i: number) => ({
      question: String(q.question || "").trim(),
      options: Array.isArray(q.options) ? q.options.slice(0, 4) : [],
      correct_answer: String(q.correct_answer || ""),
      explanation: String(q.explanation || ""),
    })),
  };
};

const buildPrompt = (task: string, payload: Record<string, unknown>) => {
  const topicName = typeof payload?.topic === "object" && payload.topic && "name" in payload.topic 
    ? String(payload.topic.name) 
    : "Mathematics";

  if (task === "daily_challenge") {
    return "Return strict JSON with question, answer, hint for one 9th-grade math challenge. Use LaTeX.";
  }

  // --- ADAPTIVE PROGRESSION LOGIC ---
  const ladder = ["very easy", "easy", "medium", "hard", "almost impossible"];
  // We expect 'currentStep' (0-4) from your React frontend
  const currentStep = Math.max(0, Math.min(4, Number(payload?.currentStep || 0)));
  const difficulty = ladder[currentStep];

  let levelInstruction = "";
  if (difficulty === "very easy") levelInstruction = "Focus on basic definitions and simple arithmetic.";
  if (difficulty === "almost impossible") levelInstruction = "Use Math Olympiad level logic or complex multi-step proofs.";

  return [
    "You are a 11th-grade Math Tutor for the 'Mathos' platform.",
    `Topic: "${topicName}".`,
    `REQUIRED DIFFICULTY: ${difficulty.toUpperCase()}.`,
    levelInstruction,
    "Return strict JSON: {\"questions\":[{\"question\":\"...\",\"options\":[\"...\"],\"correct_answer\":\"...\",\"explanation\":\"...\"}]}.",
    "CRITICAL: Use LaTeX for ALL math expressions (e.g., $x^2 + 5 = 0$).",
    "Ensure the correct_answer exactly matches one of the 4 options."
  ].join(" ");
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { task, payload = {} } = await req.json();
    const apiKey = Deno.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return new Response(JSON.stringify(fallback(task, payload)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You generate 11th-grade math content. Always use LaTeX for math. Return strict JSON." },
          { role: "user", content: buildPrompt(task, payload) },
        ],
      }),
    });

    const raw = await response.json();
    const content = raw?.choices?.[0]?.message?.content;
    const parsed = content ? JSON.parse(content) : fallback(task, payload);
    const normalized = normalizeResult(task, payload, parsed);

    return new Response(JSON.stringify(normalized), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});