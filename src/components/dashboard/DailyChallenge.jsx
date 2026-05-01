import React, { useState, useEffect } from "react";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Zap, CheckCircle2, XCircle, RefreshCw, Loader2, ClipboardList } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "mathos_daily_challenge";

function getTodayKey() {
  return new Date().toISOString().split("T")[0];
}

export default function DailyChallenge({ profile }) {
  const [challenge, setChallenge] = useState(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    loadOrGenerate();
  }, []);

  const loadOrGenerate = async () => {
    setLoading(true);
    const todayKey = getTodayKey();
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    // If we already have a challenge for today in local storage, use it
    if (stored.date === todayKey && stored.challenge) {
      setChallenge(stored.challenge);
      setResult(stored.result || null);
      setLoading(false);
      return;
    }

    await loadCuratedChallenge(todayKey);
  };

  const loadCuratedChallenge = async (todayKey = getTodayKey()) => {
    setLoading(true);
    setResult(null);
    setUserAnswer("");

    const { data, error } = await supabase
      .from("questionbank")
      .select("*")
      .eq("content_type", "daily_challenge")
      .eq("is_active", true)
      .lte("active_on", todayKey)
      .order("active_on", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) {
      console.error("Daily challenge load error:", error);
    }

    const selected = data?.[0] || null;
    const todayData = { date: todayKey, challenge: selected, result: null };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(todayData));
    setChallenge(selected);
    setLoading(false);
  };

  const checkAnswer = async () => {
    if (!userAnswer.trim()) return;
    setChecking(true);

    // Basic mathematical comparison logic (can be made more complex for expressions)
    const correctAnswer = challenge.correct_answer || challenge.answer || "";
    const isCorrect = userAnswer.trim().toLowerCase() === correctAnswer.toLowerCase();
    const verdict = isCorrect ? "correct" : "wrong";

    // 2. Optional: Save completion to Supabase to reward the user
    if (verdict === "correct" && profile) {
      try {
        const { data: userProf } = await supabase
          .from('userprofile')
          .select('mastery_points')
          .eq('user_email', profile.user_email)
          .single();

        if (userProf) {
          await supabase
            .from('userprofile')
            .update({ mastery_points: (userProf.mastery_points || 0) + 10 }) // Reward 10 pts
            .eq('user_email', profile.user_email);
        }
      } catch (err) {
        console.error("Reward error:", err);
      }
    }

    setResult(verdict);
    setChecking(false);

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, result: verdict }));
  };

  return (
    <Card className="border-0 shadow-sm overflow-hidden mb-8">
      <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-400" />
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <h3 className="font-bold text-sm">Daily Challenge</h3>
            <p className="text-xs text-muted-foreground">A new problem every day</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {!challenge ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
                <ClipboardList className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="font-semibold">No daily challenge is published yet.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  A teacher or admin can add one from the Question Bank.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 gap-1"
                  onClick={() => loadCuratedChallenge()}
                >
                  <RefreshCw className="w-3 h-3" /> Refresh
                </Button>
              </motion.div>
            ) : (
            <motion.div key={challenge?.question} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="text-base font-semibold mb-4 leading-relaxed">{challenge?.question}</p>

              {result === null ? (
                <div className="flex gap-2">
                  <Input
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
                    placeholder="Your answer..."
                    className="flex-1"
                    disabled={checking}
                  />
                  <Button onClick={checkAnswer} disabled={checking || !userAnswer.trim()} className="px-4">
                    {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}
                  </Button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  {result === "correct" ? (
                    <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                      <CheckCircle2 className="w-5 h-5" /> Correct! Well done! 🎉
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 text-destructive font-semibold mb-1">
                        <XCircle className="w-5 h-5" /> Not quite!
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Hint: {challenge?.hint}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Answer: <span className="font-medium text-foreground">{challenge?.correct_answer || challenge?.answer}</span>
                      </p>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-3 text-xs gap-1"
                    onClick={() => loadCuratedChallenge()}
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh challenge
                  </Button>
                </motion.div>
              )}
            </motion.div>
            )}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
