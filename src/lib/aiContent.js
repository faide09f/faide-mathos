import { supabase } from "@/supabaseClient";

/**
 * Proxy the AI request to our Supabase Edge Function.
 */
const callEdge = async (task, payload) => {
  try {
    const session = await supabase.auth.getSession();
    const token = session?.data?.session?.access_token;
    const functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-math`;

    const resp = await fetch(functionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        task,
        payload: {
          ...payload,
          topic: { name: payload.topic?.name || payload.topic }
        }
      }),
    });

    if (!resp.ok) return null;
    return await resp.json();
  } catch (err) {
    console.error("AI function network error:", err);
    return null;
  }
};

/**
 * Normalizes questions and strips accidental dollar signs.
 */
const normalizeQuizQuestion = (question, index, topicName) => {
  const clean = (str) => String(str || "").replace(/\$/g, "").trim();

  const options = Array.isArray(question?.options)
    ? question.options.map((option) => clean(option)).filter(Boolean)
    : [];

  const uniqueOptions = [...new Set(options)].slice(0, 4);
  while (uniqueOptions.length < 4) {
    uniqueOptions.push(`Option ${uniqueOptions.length + 1}`);
  }

  const correctAnswer = clean(question?.correct_answer);
  const finalAnswer = uniqueOptions.includes(correctAnswer) ? correctAnswer : uniqueOptions[0];

  return {
    question: clean(question?.question) || `${topicName} Question ${index + 1}`,
    options: uniqueOptions,
    correct_answer: finalAnswer,
    explanation: clean(question?.explanation) || "Solve step-by-step using math rules.",
  };
};

const fetchCuratedQuestions = async (topic, contentTypes, count, difficulty = null) => {
  const topicId = topic?.id || topic;
  if (!topicId) return [];

  const todayKey = new Date().toISOString().slice(0, 10);
  let query = supabase
    .from("questionbank")
    .select("*")
    .in("content_type", contentTypes)
    .eq("is_active", true)
    .eq("topic_id", topicId)
    .or(`active_on.is.null,active_on.lte.${todayKey}`)
    .order("created_at", { ascending: false })
    .limit(count);

  if (difficulty) {
    query = query.in("difficulty", [difficulty, "medium"]);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Curated question load error:", error);
    return [];
  }

  return (data || []).map((question, index) =>
    normalizeQuizQuestion(question, index, topic?.name || question.topic_name || "Mathematics")
  );
};

/**
 * 1. GENERATE QUIZ (Default to 5 questions)
 */
export async function generateQuizQuestions(topic, count = 5, profile = null, currentStep = 0) {
  const curatedQuestions = await fetchCuratedQuestions(topic, ["topic_quiz"], count);
  if (curatedQuestions.length >= count) {
    return curatedQuestions.slice(0, count);
  }

  const payload = {
    topic,
    count,
    currentStep,
    learner: profile ? {
      math_level: profile.math_level,
      learning_goal: profile.learning_goal,
    } : null,
  };

  const fromEdge = await callEdge("quiz", payload);

  if (fromEdge?.questions?.length) {
    return fromEdge.questions.map((question, index) =>
      normalizeQuizQuestion(question, index, topic?.name || "Mathematics")
    );
  }

  // Fallback if AI is disconnected
  return Array.from({ length: count }).map((_, i) => ({
    question: "Mathos AI is connecting... Please click retry.",
    options: ["Retry", "Option B", "Option C", "Option D"],
    correct_answer: "Retry",
    explanation: "Check your Supabase Edge Function logs."
  }));
}

/**
 * 2. GENERATE ASSIGNMENT (Fixes TeacherTopicPanel error)
 */
export async function generateAssignmentQuestions(topic, difficulty = "medium", count = 5) {
  const curatedQuestions = await fetchCuratedQuestions(topic, ["assignment", "topic_quiz"], count, difficulty);
  if (curatedQuestions.length >= count) {
    return curatedQuestions.slice(0, count);
  }

  const fromEdge = await callEdge("assignment", { topic, difficulty, count });

  if (fromEdge?.questions) return fromEdge.questions;

  // Fallback for assignments
  return Array.from({ length: count }).map((_, i) => ({
    question: `Practice problem ${i + 1} for ${topic?.name || topic}`,
    options: ["A", "B", "C", "D"],
    correct_answer: "A"
  }));
}

/**
 * 3. GENERATE HOMEWORK DRAFT
 */
export async function generateHomeworkDraft(topic) {
  const fromEdge = await callEdge("homework", { topic });
  if (fromEdge?.title && fromEdge?.description) return fromEdge;

  return {
    title: `${topic?.name || topic} Lesson Summary`,
    description: "1. Review notes\n2. Complete practice problems\n3. Check formulas."
  };
}

/**
 * 4. GET TOPIC VIDEO
 */
export async function getTopicVideo(topic) {
  const fromEdge = await callEdge("video", { topic });
  if (fromEdge?.title && fromEdge?.embed_url) return fromEdge;

  const topicName = topic?.name || topic;
  const search = `${topicName} 9th grade math tutorial`;
  return {
    title: `${topicName} Lesson Video`,
    description: `Guided tutorial for ${topicName}.`,
    embed_url: `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(search)}`,
  };
}

/**
 * 5. DAILY CHALLENGE
 */
export async function getDailyChallenge(topicName = "mathematics") {
  const fromEdge = await callEdge("daily_challenge", { topicName });
  if (fromEdge?.question && fromEdge?.answer) return fromEdge;

  return {
    question: "Solve: 3x - 5 = 10",
    answer: "5",
    hint: "Add 5 to both sides, then divide by 3.",
  };
}
