import React, { useState, useEffect } from "react";
import { useOutletContext, Link } from "react-router-dom";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Variable, TrendingUp, Sigma, BarChart3,
  Percent, Triangle, Hexagon, Waves, Search, CheckCircle2, Star
} from "lucide-react";
import { CATEGORIES, getTopicsForLevel } from "@/lib/topicsData";

const iconMap = { Variable, TrendingUp, Sigma, BarChart3, Percent, Triangle, Hexagon, Waves };

export default function Topics() {
  const { profile } = useOutletContext();
  const [progressData, setProgressData] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Handle category filtering from URL params (e.g., from Dashboard "View All")
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const cat = urlParams.get("category");
    if (cat) setSelectedCategory(cat);
  }, []);

  // 2. Fetch all topic progress for the current user from Supabase
  useEffect(() => {
    if (!profile) return;

    async function loadProgress() {
      const { data, error } = await supabase
        .from('topicprogress')
        .select('*')
        .eq('user_email', profile.user_email);

      if (data) setProgressData(data);
    }
    loadProgress();
  }, [profile]);

  const isTeacher = profile?.role === "teacher";

  // 3. Logic to determine recommended topics based on profile level
  const recommended = getTopicsForLevel(profile?.math_level || "beginner");
  const recommendedTopicIds = new Set(recommended.flatMap(c => c.topics.map(t => t.id)));

  // Filter local CATEGORIES data based on search and selected category
  const filteredCategories = CATEGORIES
    .filter(c => !selectedCategory || c.id === selectedCategory)
    .map(cat => ({
      ...cat,
      topics: cat.topics.filter(t =>
        t.name.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter(c => c.topics.length > 0);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold mb-2">All Topics</h1>
        <p className="text-muted-foreground">
          {isTeacher
            ? "Browse topics and create assignments for your classes"
            : "Explore and learn every math concept"}
        </p>
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search topics..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10 rounded-xl"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            !selectedCategory
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          }`}
        >
          All
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Topics Grid grouped by Category */}
      {filteredCategories.map((cat) => {
        const Icon = iconMap[cat.icon] || Variable;
        return (
          <div key={cat.id} className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-sm`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold">{cat.name}</h2>
                <p className="text-xs text-muted-foreground">{cat.description}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cat.topics.map((topic, i) => {
                const prog = progressData.find(p => p.topic_id === topic.id);
                const mastery = prog?.mastery_percent || 0;
                const isRecommended = recommendedTopicIds.has(topic.id);
                const isComplete = mastery >= 100;

                return (
                  <motion.div
                    key={topic.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link to={`/topic/${topic.id}`}>
                      <Card className="border-0 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer group">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="font-bold text-sm group-hover:text-primary transition-colors">
                                {topic.name}
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 uppercase">
                                  {topic.difficulty}
                                </Badge>
                                {isRecommended && (
                                  <Badge className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-0">
                                    Recommended
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {/* Status Indicators */}
                            {isTeacher ? (
                              <Badge className="text-[10px] bg-purple-50 text-purple-600 border-0">Assign</Badge>
                            ) : isComplete ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (prog?.stars_earned > 0) ? (
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span className="text-xs font-bold">{prog.stars_earned}</span>
                              </div>
                            ) : null}
                          </div>

                          {!isTeacher && (
                            <div className="mt-4">
                              <Progress value={mastery} className="h-1.5 rounded-full" />
                              <div className="text-[10px] text-muted-foreground mt-1.5 uppercase font-medium">
                                {mastery}% mastery
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}