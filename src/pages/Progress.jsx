import React, { useState, useEffect } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { supabase } from "@/supabaseClient";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Star, Trophy, CheckCircle2, Flame, BookOpen } from "lucide-react";
import { CATEGORIES } from "@/lib/topicsData";

export default function Progress() {
  const { profile } = useOutletContext();
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('topicprogress')
          .select('*')
          .eq('user_email', profile.user_email);
        if (error) throw error;
        setProgressData(data || []);
      } catch (err) {
        console.error('Failed to load progress:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [profile]);

  const totalTopics = CATEGORIES.flatMap(c => c.topics).length;
  const mastered = progressData.filter(p => p.mastery_percent >= 100).length;
  const totalStars = progressData.reduce((s, p) => s + (p.stars_earned || 0), 0);
  const overallMastery = progressData.length > 0
    ? Math.round(progressData.reduce((s, p) => s + (p.mastery_percent || 0), 0) / totalTopics)
    : 0;

  const level = overallMastery < 25 ? "Beginner" : overallMastery < 50 ? "Learner" : overallMastery < 75 ? "Achiever" : "Master";

  if (!profile) {
    return <div className="p-6">Please sign in to view your progress.</div>;
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-extrabold mb-2">My Progress</h1>
        <p className="text-muted-foreground mb-8">Track your math journey and see how far you've come</p>
      </motion.div>

      {/* Big stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Stars", value: totalStars, icon: Star, bg: "bg-amber-50", color: "text-amber-500" },
          { label: "Mastery Points", value: profile.mastery_points || 0, icon: Trophy, bg: "bg-primary/10", color: "text-primary" },
          { label: "Topics Mastered", value: `${mastered}/${totalTopics}`, icon: CheckCircle2, bg: "bg-emerald-50", color: "text-emerald-500" },
          { label: "Your Level", value: level, icon: Flame, bg: "bg-purple-50", color: "text-purple-500" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div className="text-2xl font-extrabold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Overall mastery */}
      <Card className="border-0 shadow-sm mb-8">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-3">
            <span className="font-bold">Overall Mastery</span>
            <span className="text-lg font-extrabold text-primary">{overallMastery}%</span>
          </div>
          <ProgressBar value={overallMastery} className="h-4 rounded-full" />
          <p className="text-sm text-muted-foreground mt-3">
            {100 - overallMastery}% remaining to reach full mastery.
            {overallMastery < 50 ? " Focus on completing video lessons and quizzes!" : " You're doing amazing, keep it up!"}
          </p>
        </CardContent>
      </Card>

      {/* Category breakdown */}
      <h2 className="text-xl font-bold mb-4">Category Breakdown</h2>
      <div className="space-y-4">
        {CATEGORIES.map((cat) => {
          const catProgress = progressData.filter(p => cat.topics.some(t => t.id === p.topic_id));
          const catMastery = catProgress.length > 0
            ? Math.round(catProgress.reduce((s, p) => s + (p.mastery_percent || 0), 0) / cat.topics.length)
            : 0;
          const catStars = catProgress.reduce((s, p) => s + (p.stars_earned || 0), 0);
          const catMastered = catProgress.filter(p => p.mastery_percent >= 100).length;

          return (
            <Card key={cat.id} className="border-0 shadow-sm overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center`}>
                      <BookOpen className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-sm">{cat.name}</div>
                      <div className="text-xs text-muted-foreground">{catMastered}/{cat.topics.length} mastered • {catStars} ⭐</div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-primary">{catMastery}%</span>
                </div>
                <ProgressBar value={catMastery} className="h-2 rounded-full mb-4" />

                {/* Topic rows */}
                <div className="space-y-2">
                  {cat.topics.map((topic) => {
                    const tp = progressData.find(p => p.topic_id === topic.id);
                    const tm = tp?.mastery_percent || 0;
                    return (
                      <Link key={topic.id} to={`/topic/${topic.id}`} className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-secondary transition-colors">
                        <div className="flex-shrink-0">
                          {tm >= 100
                            ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            : tm > 0
                            ? <div className="w-4 h-4 rounded-full border-2 border-primary" />
                            : <div className="w-4 h-4 rounded-full border-2 border-border" />
                          }
                        </div>
                        <span className="text-sm flex-1 truncate">{topic.name}</span>
                        <span className="text-xs text-muted-foreground capitalize flex-shrink-0">{topic.difficulty}</span>
                        {tp?.stars_earned > 0 && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />}
                        <span className="text-xs font-medium text-primary w-8 text-right flex-shrink-0">{tm}%</span>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}