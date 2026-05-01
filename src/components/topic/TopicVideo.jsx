import React, { useState } from "react";
// 1. Updated Import
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { getTopicVideo } from "@/lib/aiContent";

export default function TopicVideo({ topic, progress, profile, onRefresh }) {
  const [videoData, setVideoData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [marking, setMarking] = useState(false);

  const fetchVideo = async () => {
    setLoading(true);
    setLoadingStep(0);

    // UI steps for visual feedback
    const steps = [
      setTimeout(() => setLoadingStep(1), 900),
      setTimeout(() => setLoadingStep(2), 2200)
    ];

    try {
      const result = await getTopicVideo(topic);
      setVideoData(result);

    } catch (error) {
      console.error("Error fetching video:", error);
    } finally {
      setLoading(false);
      setLoadingStep(0);
      steps.forEach(clearTimeout);
    }
  };

  const markWatched = async () => {
    setMarking(true);
    try {
      const currentMastery = progress?.mastery_percent || 0;
      const newMastery = Math.min(100, currentMastery + 30);

      // 2. Supabase: Upsert Topic Progress
      const { error: progError } = await supabase
        .from('topicprogress')
        .upsert({
          user_email: profile.user_email,
          topic_id: topic.id,
          topic_name: topic.name,
          category: topic.category,
          video_watched: true,
          mastery_percent: newMastery,
        }, { onConflict: 'user_email,topic_id' });

      if (progError) throw progError;

      // 3. Supabase: Update User Profile Mastery Points
      const { data: userProf } = await supabase
        .from('userprofile')
        .select('id, mastery_points')
        .eq('user_email', profile.user_email)
        .single();

      if (userProf) {
        await supabase
          .from('userprofile')
          .update({
            mastery_points: (userProf.mastery_points || 0) + 10,
          })
          .eq('id', userProf.id);
      }

      await onRefresh();
    } catch (err) {
      console.error("Failed to mark video as watched:", err);
    } finally {
      setMarking(false);
    }
  };

  return (
    <div>
      {!videoData && !loading && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-bold mb-2">Watch a Video Lesson</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Learn about {topic.name} through a curated video tutorial
            </p>
            <Button onClick={fetchVideo} className="rounded-xl px-8">
              <Play className="w-4 h-4 mr-2" />
              Find Video Lesson
            </Button>
          </CardContent>
        </Card>
      )}

      {loading && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-5" />
            <p className="font-semibold mb-2">Finding the best video</p>
            <div className="space-y-2 max-w-xs mx-auto">
              {["Searching educational content...", "Checking video quality...", "Almost there!"].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0.3 }}
                  animate={{ opacity: i <= loadingStep ? 1 : 0.3 }}
                  className={`text-sm flex items-center gap-2 ${i <= loadingStep ? "text-primary font-medium" : "text-muted-foreground"}`}
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${i <= loadingStep ? "bg-primary" : "bg-border"}`} />
                  {step}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {videoData && (
        <div className="space-y-4">
          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="aspect-video">
              <iframe
                src={videoData.embed_url}
                title={videoData.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <CardContent className="p-5">
              <h3 className="font-bold text-lg mb-1">{videoData.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{videoData.description}</p>
              <div className="flex flex-wrap gap-3">
                {!progress?.video_watched ? (
                  <Button onClick={markWatched} disabled={marking} className="rounded-xl">
                    {marking ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                    )}
                    Mark as Watched
                  </Button>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Video watched! +10 mastery points
                  </div>
                )}
                <Button variant="outline" className="rounded-xl" onClick={fetchVideo}>
                  Find Another Video
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}