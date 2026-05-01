import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/supabaseClient";
import { useAuth } from "@/lib/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sigma, GraduationCap, Briefcase, Gamepad2, BookOpen, Users, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

const studentSteps = ["role", "level", "goal"];
const teacherSteps = ["role"];

const levels = [
  { value: "beginner", label: "Beginner", desc: "I'm starting from basics", icon: "🌱" },
  { value: "intermediate", label: "Intermediate", desc: "I know the fundamentals", icon: "📐" },
  { value: "advanced", label: "Advanced", desc: "I want to master advanced topics", icon: "🚀" },
];

const goals = [
  { value: "school", label: "School / Homework", icon: BookOpen },
  { value: "exam_prep", label: "Exam Preparation", icon: GraduationCap },
  { value: "career", label: "Career / Professional", icon: Briefcase },
  { value: "fun", label: "Fun / Curiosity", icon: Gamepad2 },
  { value: "teaching", label: "Teaching Others", icon: Users },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("");
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const steps = role === "teacher" ? teacherSteps : studentSteps;

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    async function checkProfile() {
      try {
        const { data: profiles, error } = await supabase
          .from('userprofile')
          .select('onboarding_complete')
          .eq('user_email', user.email);

        if (error) throw error;

        if (profiles && profiles.length > 0 && profiles[0].onboarding_complete) {
          localStorage.setItem("mathos_onboarded", "true");
          navigate("/dashboard");
        }
      } catch (err) {
        console.error("Profile check error:", err.message);
      }
    }
    checkProfile();
  }, [isAuthenticated, user, navigate]);

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);

    const payload = {
      user_email: user.email,
      full_name: user.user_metadata?.full_name || user.email.split("@")[0],
      role,
      math_level: level || (role === "teacher" ? "advanced" : "beginner"),
      learning_goal: goal || (role === "teacher" ? "teaching" : "school"),
      onboarding_complete: true,
      total_stars: 0,
      mastery_points: 0,
    };

    try {
      const { error } = await supabase
        .from('userprofile')
        .upsert(payload, { onConflict: 'user_email' });

      if (error) throw error;

      localStorage.setItem("mathos_onboarded", "true");
      toast.success("Welcome to Mathos!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Error saving profile:", error.message);
      toast.error("Failed to save profile. Please check if the 'learning_goal' column exists in your database.");
      setLoading(false);
    }
  };

  const canNext = () => {
    if (steps[step] === "role") return !!role;
    if (steps[step] === "level") return !!level;
    if (steps[step] === "goal") return !!goal;
    return false;
  };

  const isLastStep = step === steps.length - 1;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-primary/5">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Sigma className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-2xl font-extrabold">Mathos</span>
        </div>

        <div className="flex gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-border"}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {steps[step] === "role" && (
              <div>
                <h2 className="text-3xl font-extrabold mb-2">Welcome to Mathos!</h2>
                <p className="text-muted-foreground mb-8">Are you a student or a teacher?</p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: "student", label: "Student", icon: GraduationCap, desc: "I want to learn math" },
                    { value: "teacher", label: "Teacher", icon: Users, desc: "I teach mathematics" },
                  ].map((r) => (
                    <button
                      key={r.value}
                      onClick={() => setRole(r.value)}
                      className={`p-6 rounded-2xl border-2 text-left transition-all hover:shadow-md ${
                        role === r.value
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      <r.icon className={`w-8 h-8 mb-3 ${role === r.value ? "text-primary" : "text-muted-foreground"}`} />
                      <div className="font-bold text-lg">{r.label}</div>
                      <div className="text-sm text-muted-foreground">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {steps[step] === "level" && (
              <div>
                <h2 className="text-3xl font-extrabold mb-2">What's your math level?</h2>
                <p className="text-muted-foreground mb-8">We'll personalize your learning path</p>
                <div className="space-y-3">
                  {levels.map((l) => (
                    <button
                      key={l.value}
                      onClick={() => setLevel(l.value)}
                      className={`w-full p-5 rounded-2xl border-2 text-left transition-all hover:shadow-md flex items-center gap-4 ${
                        level === l.value
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      <span className="text-3xl">{l.icon}</span>
                      <div>
                        <div className="font-bold text-lg">{l.label}</div>
                        <div className="text-sm text-muted-foreground">{l.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {steps[step] === "goal" && (
              <div>
                <h2 className="text-3xl font-extrabold mb-2">Why are you learning math?</h2>
                <p className="text-muted-foreground mb-8">This helps us recommend the right content</p>
                <div className="space-y-3">
                  {goals.map((g) => (
                    <button
                      key={g.value}
                      onClick={() => setGoal(g.value)}
                      className={`w-full p-5 rounded-2xl border-2 text-left transition-all hover:shadow-md flex items-center gap-4 ${
                        goal === g.value
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      <g.icon className={`w-6 h-6 ${goal === g.value ? "text-primary" : "text-muted-foreground"}`} />
                      <div className="font-bold">{g.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-10">
          <Button
            variant="ghost"
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className="rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {!isLastStep ? (
            <Button
              onClick={() => setStep(s => s + 1)}
              disabled={!canNext()}
              className="rounded-xl px-8"
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleFinish}
              disabled={!canNext() || loading}
              className="rounded-xl px-8"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  See My Plan
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}