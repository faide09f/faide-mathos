import React, { useState, useEffect } from "react";
import { useOutletContext, useParams, Link } from "react-router-dom";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Video, Brain, ListChecks, Star, ArrowLeft,
  Trophy, Lightbulb
} from "lucide-react";
import { getTopicById } from "@/lib/topicsData";
import TeacherTopicPanel from "@/components/teacher/TeacherTopicPanel";
import TopicQuiz from "@/components/topic/TopicQuiz";
import TopicTasks from "@/components/topic/TopicTasks";
import TopicVideo from "@/components/topic/TopicVideo";
import TopicRoadmap from "@/components/topic/TopicRoadmap";

export default function TopicDetail() {
  const { topicId } = useParams();
  const { profile, setProfile } = useOutletContext();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("roadmap");

  const topic = getTopicById(topicId);

  useEffect(() => {
    if (profile) loadProgress();
  }, [topicId, profile]);

  // 2. Load user progress for this specific topic
  const loadProgress = async () => {
    const { data } = await supabase
      .from('topicprogress')
      .select('*')
      .eq('user_email', profile.user_email)
      .eq('topic_id', topicId)
      .maybeSingle(); // Gets one record or null

    if (data) {
      setProgress(data);
    }
    setLoading(false);
  };

  // 3. Refresh logic after completing a quiz or watching a video
  const refreshProgress = async () => {
    // Re-fetch progress
    const { data: newProgress } = await supabase
      .from('topicprogress')
      .select('*')
      .eq('user_email', profile.user_email)
      .eq('topic_id', topicId)
      .maybeSingle();

    if (newProgress) setProgress(newProgress);

    // Re-fetch profile to update total stars/mastery in the UI
    const { data: newProfile } = await supabase
      .from('userprofile')
      .select('*')
      .eq('user_email', profile.user_email)
      .single();

    if (newProfile) setProfile(newProfile);
  };

  const isTeacher = profile?.role === "teacher";

  if (!topic) {
    return (
      <div className="p-8 text-center">
        <p>Topic not found.</p>
        <Link to="/topics"><Button className="mt-4">Back to Topics</Button></Link>
      </div>
    );
  }

  const mastery = progress?.mastery_percent || 0;

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      {/* Navigation */}
      <Link to="/topics" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Topics
      </Link>

      {/* Header & Mastery Status */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <Badge variant="secondary" className="mb-2 capitalize">{topic.difficulty}</Badge>
            <h1 className="text-3xl font-extrabold">{topic.name}</h1>
            <p className="text-muted-foreground mt-1">{topic.category}</p>
          </div>
          <div className="flex items-center gap-3">
            {progress?.stars_earned > 0 && (
              <div className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 rounded-full">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="text-sm font-bold text-amber-700">{progress.stars_earned}</span>
              </div>
            )}
            {mastery >= 100 && (
              <div className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 rounded-full">
                <Trophy className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-bold text-emerald-700">Mastered!</span>
              </div>
            )}
          </div>
        </div>

        <Card className="border-0 shadow-sm mb-8">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Topic Mastery</span>
              <span className="text-sm font-bold text-primary">{mastery}%</span>
            </div>
            <Progress value={mastery} className="h-2.5 rounded-full" />
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Video className="w-3 h-3" />
                Video {progress?.video_watched ? "✓" : "—"}
              </div>
              <div className="flex items-center gap-1">
                <Brain className="w-3 h-3" />
                Quiz {progress?.quiz_score != null ? `${progress.quiz_score}/${progress.quiz_total}` : "—"}
              </div>
              <div className="flex items-center gap-1">
                <ListChecks className="w-3 h-3" />
                Tasks {progress?.tasks_completed || 0}/{progress?.tasks_total || 0}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Conditional View Rendering */}
      {isTeacher ? (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold">Assign Content to Classes</span>
            <Badge className="bg-purple-100 text-purple-700 border-0">Teacher Mode</Badge>
          </div>
          <TeacherTopicPanel topic={topic} profile={profile} />
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full bg-secondary rounded-xl p-1 mb-6">
            <TabsTrigger value="roadmap" className="flex-1 rounded-lg">🗺️ Roadmap</TabsTrigger>
            <TabsTrigger value="video" className="flex-1 rounded-lg">
              <Video className="w-4 h-4 mr-2" />Video
            </TabsTrigger>
            <TabsTrigger value="quiz" className="flex-1 rounded-lg">
              <Brain className="w-4 h-4 mr-2" />Quiz
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex-1 rounded-lg">
              <ListChecks className="w-4 h-4 mr-2" />Tasks
            </TabsTrigger>
          </TabsList>

          <TabsContent value="roadmap">
            <TopicRoadmap progress={progress} onSelectTab={setActiveTab} />
          </TabsContent>

          <TabsContent value="video">
            <TopicVideo topic={topic} progress={progress} profile={profile} onRefresh={refreshProgress} />
          </TabsContent>

          <TabsContent value="quiz">
            <TopicQuiz topic={topic} progress={progress} profile={profile} onRefresh={refreshProgress} />
          </TabsContent>

          <TabsContent value="tasks">
            <TopicTasks topic={topic} progress={progress} profile={profile} onRefresh={refreshProgress} />
          </TabsContent>
        </Tabs>
      )}

      {/* AI Advice/Feedback Section */}
      {progress?.quiz_advice && (
        <Card className="border-0 shadow-sm mt-6 bg-blue-50/50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <div className="font-bold text-sm mb-1">AI Personal Advice</div>
                <p className="text-sm text-muted-foreground italic">"{progress.quiz_advice}"</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}