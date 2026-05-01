import React, { useState, useEffect } from "react";
import { useOutletContext, Link } from "react-router-dom";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Star, Trophy, BookOpen, ArrowRight, Target,
  TrendingUp, Flame, CheckCircle2, Clock, Users, ClipboardList, BarChart2, Plus, FileText
} from "lucide-react";
import { getTopicsForLevel, CATEGORIES } from "@/lib/topicsData";
import DailyChallenge from "@/components/dashboard/DailyChallenge";

export default function Dashboard() {
  const { profile } = useOutletContext();
  const isTeacher = profile?.role === "teacher";

  return isTeacher ? <TeacherDashboard profile={profile} /> : <StudentDashboard profile={profile} />;
}

function TeacherDashboard({ profile }) {
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) load();
  }, [profile]);

  // 2. Load data from Supabase
  const load = async () => {
    setLoading(true);
    try {
      // Get all classes for this teacher
      const { data: cls } = await supabase
        .from('classroom')
        .select('*')
        .eq('teacher_email', profile.user_email);

      const teacherClasses = cls || [];
      setClasses(teacherClasses);

      if (teacherClasses.length > 0) {
        const classIds = teacherClasses.map(c => c.id);

        // Get all assignments for these classes
        const { data: assigns } = await supabase
          .from('assignment')
          .select('*')
          .in('classroom_id', classIds);

        const teacherAssigns = assigns || [];
        setAssignments(teacherAssigns);

        if (teacherAssigns.length > 0) {
          const assignIds = teacherAssigns.map(a => a.id);

          // Get all submissions for these assignments
          const { data: subs } = await supabase
            .from('assignmentsubmission')
            .select('*')
            .in('assignment_id', assignIds);

          setSubmissions(subs || []);
        }
      }
    } catch (error) {
      console.error("Dashboard load error:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalStudents = classes.reduce((s, c) => s + (c.student_emails?.length || 0), 0);
  const pendingFeedback = submissions.filter(s => !s.teacher_feedback && s.submitted).length;

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-extrabold">
          Welcome, {profile.full_name?.split(" ")[0] || "Teacher"}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">Here's an overview of your classes and student activity.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Classes", value: classes.length, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Total Students", value: totalStudents, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Assignments", value: assignments.length, icon: ClipboardList, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Pending Feedback", value: pendingFeedback, icon: Target, color: "text-rose-500", bg: "bg-rose-50" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { to: "/my-classes", icon: Users, color: "text-blue-600", bg: "bg-blue-50", title: "Manage Classes", sub: "Create or view classes" },
          { to: "/statistics", icon: BarChart2, color: "text-purple-600", bg: "bg-purple-50", title: "View Statistics", sub: "Student progress charts" },
          { to: "/topics", icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50", title: "Browse Topics", sub: "Assign topics to classes" },
          { to: "/lessons", icon: FileText, color: "text-amber-600", bg: "bg-amber-50", title: "My Lessons", sub: "Create & upload materials" },
        ].map((action) => (
          <Link key={action.to} to={action.to}>
            <Card className="border-0 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl ${action.bg} flex items-center justify-center`}>
                  <action.icon className={`w-5 h-5 ${action.color}`} />
                </div>
                <div>
                  <p className="font-bold text-sm">{action.title}</p>
                  <p className="text-xs text-muted-foreground">{action.sub}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* My Classes */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">My Classes</h2>
          <Link to="/my-classes">
            <Button variant="ghost" size="sm">See all <ArrowRight className="w-4 h-4 ml-1" /></Button>
          </Link>
        </div>
        {loading ? (
           <div className="grid sm:grid-cols-3 gap-4">
             {[1,2,3].map(i => <div key={i} className="h-24 bg-secondary animate-pulse rounded-xl" />)}
           </div>
        ) : classes.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-8 text-center">
              <Users className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />
              <p className="text-muted-foreground">No classes yet.</p>
              <Link to="/my-classes">
                <Button size="sm" className="mt-3 rounded-xl">
                  <Plus className="w-4 h-4 mr-1" />Create First Class
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.slice(0, 6).map(cls => {
              const clsAssigns = assignments.filter(a => a.classroom_id === cls.id);
              return (
                <Link key={cls.id} to={`/class/${cls.id}`}>
                  <Card className="border-0 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                    <CardContent className="p-5">
                      <h3 className="font-bold text-sm mb-1">{cls.class_name}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span><Users className="w-3 h-3 inline mr-1" />{cls.student_emails?.length || 0} students</span>
                        <span><ClipboardList className="w-3 h-3 inline mr-1" />{clsAssigns.length} assignments</span>
                      </div>
                      <Badge variant="secondary" className="mt-3 text-xs">Code: {cls.class_code}</Badge>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent submissions needing feedback */}
      {!loading && submissions.filter(s => !s.teacher_feedback && s.submitted).length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Awaiting Feedback</h2>
          <div className="space-y-2">
            {submissions.filter(s => !s.teacher_feedback && s.submitted).slice(0, 5).map(sub => {
              const assign = assignments.find(a => a.id === sub.assignment_id);
              return (
                <Card key={sub.id} className="border-0 shadow-sm border-l-4 border-l-amber-400">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{assign?.title || "Assignment"}</p>
                      <p className="text-xs text-muted-foreground">{sub.student_email} • Score: {sub.score}/{sub.total}</p>
                    </div>
                    {assign && (
                      <Link to={`/class/${assign.classroom_id}`}>
                        <Button size="sm" variant="outline" className="rounded-xl text-xs">Give Feedback</Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function StudentDashboard({ profile }) {
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) load();
  }, [profile]);

  // 3. Load Student Progress from Supabase
  const load = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('topicprogress')
        .select('*')
        .eq('user_email', profile.user_email);

      setProgressData(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const totalTopics = CATEGORIES.flatMap(c => c.topics).length;
  const completedTopics = progressData.filter(p => p.mastery_percent >= 100).length;
  const overallMastery = progressData.length > 0
    ? Math.round(progressData.reduce((sum, p) => sum + (p.mastery_percent || 0), 0) / totalTopics)
    : 0;

  const recommendedTopics = getTopicsForLevel(profile.math_level);
  const nextTopics = recommendedTopics.flatMap(cat =>
    cat.topics.filter(t => !progressData.find(p => p.topic_id === t.id && p.mastery_percent >= 100))
  ).slice(0, 4);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-extrabold">
          Welcome back, {profile.full_name?.split(" ")[0] || "there"}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          {completedTopics === 0
            ? "Start your math journey — pick a topic below and dive in!"
            : `You've mastered ${completedTopics} topic${completedTopics !== 1 ? "s" : ""} so far. Keep pushing!`}
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Stars Earned", value: profile.total_stars || 0, icon: Star, color: "text-amber-500", bg: "bg-amber-50" },
          { label: "Mastery Points", value: profile.mastery_points || 0, icon: Trophy, color: "text-primary", bg: "bg-blue-50" },
          { label: "Topics Complete", value: completedTopics, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
          { label: "Overall Mastery", value: `${overallMastery}%`, icon: Target, color: "text-purple-500", bg: "bg-purple-50" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <DailyChallenge profile={profile} />

      <Card className="mb-8 border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              <span className="font-bold">Overall Mastery Progress</span>
            </div>
            <span className="text-sm font-bold text-primary">{overallMastery}%</span>
          </div>
          <Progress value={overallMastery} className="h-3 rounded-full" />
        </CardContent>
      </Card>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Continue Learning</h2>
          <Link to="/topics">
            <Button variant="ghost" size="sm">See all topics <ArrowRight className="w-4 h-4 ml-1" /></Button>
          </Link>
        </div>
        {loading ? (
           <div className="grid sm:grid-cols-4 gap-4">
             {[1,2,3,4].map(i => <div key={i} className="h-32 bg-secondary animate-pulse rounded-xl" />)}
           </div>
        ) : nextTopics.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-8 text-center">
              <Trophy className="w-10 h-10 mx-auto mb-3 text-amber-400" />
              <p className="font-bold">You've completed all recommended topics!</p>
              <Link to="/topics" className="text-sm text-primary underline mt-1 block">Explore all topics</Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nextTopics.map((topic, i) => {
              const prog = progressData.find(p => p.topic_id === topic.id);
              const mastery = prog?.mastery_percent || 0;
              return (
                <motion.div key={topic.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <Link to={`/topic/${topic.id}`}>
                    <Card className="border-0 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                      <CardContent className="p-5">
                        <div className="text-sm font-bold mb-1">{topic.name}</div>
                        <div className="text-xs text-muted-foreground mb-3 capitalize">{topic.difficulty}</div>
                        <Progress value={mastery} className="h-1.5 rounded-full" />
                        <div className="text-xs text-muted-foreground mt-1">{mastery}% complete</div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {progressData.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
          <div className="space-y-2">
            {[...progressData]
              .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
              .slice(0, 4)
              .map((prog) => (
                <Link key={prog.id} to={`/topic/${prog.topic_id}`}>
                  <Card className="border-0 shadow-sm hover:shadow-md transition-all cursor-pointer">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{prog.topic_name}</p>
                        <p className="text-xs text-muted-foreground">{prog.mastery_percent || 0}% mastery</p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-amber-600 flex-shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {prog.stars_earned || 0}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">Categories</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CATEGORIES.map((cat) => {
          const catProgress = progressData.filter(p => cat.topics.some(t => t.id === p.topic_id));
          const catMastery = catProgress.length > 0
            ? Math.round(catProgress.reduce((s, p) => s + (p.mastery_percent || 0), 0) / cat.topics.length)
            : 0;
          return (
            <Link key={cat.id} to={`/topics?category=${cat.id}`}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer overflow-hidden">
                <div className={`h-1.5 bg-gradient-to-r ${cat.color}`} />
                <CardContent className="p-5">
                  <div className="font-bold text-sm mb-1">{cat.name}</div>
                  <div className="text-xs text-muted-foreground mb-3">{cat.topics.length} topics</div>
                  <Progress value={catMastery} className="h-1.5 rounded-full" />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}