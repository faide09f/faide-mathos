import React, { useState } from "react";
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListChecks, Loader2, CheckCircle2, XCircle, Star, ArrowRight, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function TopicTasks({ topic, progress, profile, onRefresh }) {
  const [tasks, setTasks] = useState([]);
  const [currentTask, setCurrentTask] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [total, setTotal] = useState(0);
  const [difficulty, setDifficulty] = useState("easy");
  const [showCompletion, setShowCompletion] = useState(false);
  const [finalCompleted, setFinalCompleted] = useState(0);
  const [finalTotal, setFinalTotal] = useState(0);

  const buildTaskSet = (diff) => {
    const base = [
      { problem: "Solve for x: 2x + 5 = 15", answer: "5", solution_steps: "Subtract 5, then divide by 2." },
      { problem: "What is 12% of 50?", answer: "6", solution_steps: "10% of 50 is 5, and 2% is 1." },
      { problem: "Simplify: 3(2x - 4)", answer: "6x-12", solution_steps: "Multiply 3 by each term inside the parentheses." },
      { problem: "Compute: 7^2 - 3^2", answer: "40", solution_steps: "49 minus 9 equals 40." },
      { problem: "Find the mean of 4, 8, 10, 18", answer: "10", solution_steps: "Sum is 40 and divide by 4." },
      { problem: "Solve: x/3 = 9", answer: "27", solution_steps: "Multiply both sides by 3." },
    ];
    const mediumExtra = [
      { problem: "Factor: x^2 - 9", answer: "(x-3)(x+3)", solution_steps: "Difference of squares formula." },
      { problem: "If y = 3x + 2, find y when x = 7", answer: "23", solution_steps: "3*7 + 2 = 23." },
    ];
    const hardExtra = [
      { problem: "Solve: 2x - 3 = x + 9", answer: "12", solution_steps: "Subtract x from both sides, then add 3." },
      { problem: "Compute slope between (2,5) and (6,13)", answer: "2", solution_steps: "(13-5)/(6-2) = 8/4 = 2." },
    ];

    if (diff === "easy") return base.slice(0, 4);
    if (diff === "medium") return [...base.slice(0, 4), ...mediumExtra];
    return [...base.slice(0, 4), ...mediumExtra, ...hardExtra];
  };

  const generateTasks = async (diff) => {
    setLoading(true);
    setDifficulty(diff);
    const nextTasks = buildTaskSet(diff);
    setTasks(nextTasks);
    setTotal(nextTasks.length);
    setCompleted(0);
    setCurrentTask(0);
    setUserAnswer("");
    setFeedback(null);
    setShowCompletion(false);
    setLoading(false);
  };

  const checkAnswer = () => {
    if (!userAnswer.trim()) {
      toast.error("Enter an answer first.");
      return;
    }
    setChecking(true);
    const task = tasks[currentTask];
    const normalize = (s) => String(s).toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9./+-]/g, "");
    const userNorm = normalize(userAnswer);
    const correctNorm = normalize(task.answer);
    const isCorrect = userNorm === correctNorm;

    setFeedback({
      correct: isCorrect,
      feedback: isCorrect ? "Great job!" : `Correct answer: ${task.answer}`,
      solution: task.solution_steps
    });

    if (isCorrect) setCompleted((prev) => prev + 1);
    setChecking(false);
  };

  const nextTask = async () => {
    if (currentTask < tasks.length - 1) {
      setCurrentTask(currentTask + 1);
      setUserAnswer("");
      setFeedback(null);
    } else {
      const correctCount = feedback?.correct ? completed + 1 : completed;
      const taskMastery = Math.round((correctCount / total) * 30);
      const isPerfect = correctCount === total;

      // 2. Supabase: Update Topic Progress
      const videoMastery = progress?.video_watched ? 30 : 0;
      const quizMastery = progress?.quiz_total ? Math.round((progress.quiz_score / progress.quiz_total) * 40) : 0;
      const newMastery = Math.min(100, videoMastery + quizMastery + taskMastery);
      const newStars = (progress?.stars_earned || 0) + (isPerfect ? 1 : 0);

      await supabase
        .from('topicprogress')
        .upsert({
          user_email: profile.user_email,
          topic_id: topic.id,
          topic_name: topic.name,
          category: topic.category,
          tasks_completed: correctCount,
          tasks_total: total,
          mastery_percent: newMastery,
          stars_earned: newStars,
        }, { onConflict: 'user_email,topic_id' });

      // 3. Supabase: Update Global Profile Stats
      const { data: currentProfile } = await supabase
        .from('userprofile')
        .select('mastery_points, total_stars')
        .eq('user_email', profile.user_email)
        .single();

      if (currentProfile) {
        await supabase
          .from('userprofile')
          .update({
            mastery_points: (currentProfile.mastery_points || 0) + correctCount * 3,
            total_stars: (currentProfile.total_stars || 0) + (isPerfect ? 1 : 0),
          })
          .eq('user_email', profile.user_email);
      }

      await onRefresh();
      setFinalCompleted(correctCount);
      setFinalTotal(total);
      setShowCompletion(true);
      setTasks([]);
    }
  };

  if (loading) return <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>;
  if (showCompletion) {
    const perfect = finalCompleted === finalTotal;
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-8 text-center">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <CheckCircle2 className={`w-10 h-10 mx-auto mb-3 ${perfect ? "text-emerald-500" : "text-primary"}`} />
            <h3 className="text-xl font-bold mb-1">Tasks complete</h3>
            <p className="text-muted-foreground mb-6">
              You solved {finalCompleted} out of {finalTotal} tasks.
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => generateTasks(difficulty)}>
                <RotateCcw className="w-4 h-4 mr-1" />
                Try Again
              </Button>
              <Button onClick={() => setShowCompletion(false)}>Close</Button>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-8">
        {tasks.length === 0 ? (
          <div className="text-center">
            <ListChecks className="w-10 h-10 mx-auto text-primary mb-3" />
            <h3 className="text-xl font-bold mb-2">Practice Tasks</h3>
            <p className="text-sm text-muted-foreground mb-5">Choose a difficulty and solve a short set of tasks.</p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button variant="outline" onClick={() => generateTasks("easy")}>Easy</Button>
              <Button variant="outline" onClick={() => generateTasks("medium")}>Medium</Button>
              <Button variant="outline" onClick={() => generateTasks("hard")}>Hard</Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4 text-sm">
              <span className="text-muted-foreground">Difficulty: <span className="capitalize font-medium text-foreground">{difficulty}</span></span>
              <span className="font-medium">{currentTask + 1}/{tasks.length}</span>
            </div>
            <div className="p-4 rounded-xl bg-secondary mb-4">
              <p className="font-semibold">{tasks[currentTask].problem}</p>
            </div>
            <div className="flex gap-2">
              <Input value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} placeholder="Type your answer..." />
              {!feedback ? (
                <Button onClick={checkAnswer} disabled={checking}>
                  {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}
                </Button>
              ) : (
                <Button onClick={nextTask}>
                  {currentTask < tasks.length - 1 ? <>Next <ArrowRight className="w-4 h-4 ml-1" /></> : "Finish"}
                </Button>
              )}
            </div>

            {feedback && (
              <div className={`mt-4 p-4 rounded-xl border ${feedback.correct ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}>
                <div className="flex items-center gap-2 font-medium">
                  {feedback.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-600" />}
                  {feedback.feedback}
                </div>
                <p className="text-sm text-muted-foreground mt-2">{feedback.solution}</p>
              </div>
            )}
            <div className="mt-4 text-xs text-muted-foreground flex items-center gap-1">
              <Star className="w-3.5 h-3.5" />
              Correct answers contribute to mastery and profile points.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}