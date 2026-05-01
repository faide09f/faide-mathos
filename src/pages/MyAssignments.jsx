import React, { useState, useEffect, useRef } from "react";
import { useOutletContext } from "react-router-dom";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ClipboardList, Loader2, CheckCircle2, ArrowRight, Users, MessageCircle, Send, FileText, ExternalLink
} from "lucide-react";
import { toast } from "sonner";

export default function MyAssignments() {
  const { profile } = useOutletContext();
  const [myClasses, setMyClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    if (profile) loadClasses();
  }, [profile]);

  // 2. Load classes where user is a student
  const loadClasses = async () => {
    const { data } = await supabase
      .from('classroom')
      .select('*')
      .contains('student_emails', [profile.user_email]);

    const mine = data || [];
    setMyClasses(mine);
    if (mine.length > 0 && !selectedClass) {
      setSelectedClass(mine[0]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (selectedClass) loadClassData(selectedClass.id);
  }, [selectedClass]);

  const loadClassData = async (classId) => {
    const { data: assigns } = await supabase
      .from('assignment')
      .select('*')
      .eq('classroom_id', classId);

    setAssignments(assigns || []);

    const { data: subs } = await supabase
      .from('assignmentsubmission')
      .select('*')
      .eq('student_email', profile.user_email);

    setSubmissions(subs || []);
  };

  // 3. Supabase Realtime Chat
  useEffect(() => {
    if (!selectedClass) return;

    // Fetch initial messages
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('chatmessage')
        .select('*')
        .eq('classroom_id', selectedClass.id)
        .order('created_at', { ascending: true })
        .limit(60);
      setChatMessages(data || []);
    };
    fetchMessages();

    // Subscribe to new messages
    const channel = supabase
      .channel(`class-chat-${selectedClass.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chatmessage',
        filter: `classroom_id=eq.${selectedClass.id}`
      }, (payload) => {
        setChatMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedClass]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const sendChat = async () => {
    if (!chatInput.trim() || chatSending || !selectedClass) return;
    setChatSending(true);
    const text = chatInput.trim();
    setChatInput("");

    await supabase.from('chatmessage').insert([{
      classroom_id: selectedClass.id,
      sender_email: profile.user_email,
      sender_name: profile.full_name || profile.user_email.split("@")[0],
      message: text,
    }]);

    setChatSending(false);
  };

  const joinClass = async () => {
    setJoining(true);
    const { data: classes } = await supabase
      .from('classroom')
      .select('*')
      .eq('class_code', joinCode.toUpperCase());

    if (!classes || classes.length === 0) {
      toast.error("Class not found.");
      setJoining(false);
      return;
    }

    const cls = classes[0];
    const emails = cls.student_emails || [];

    if (emails.includes(profile.user_email)) {
      toast.info("You're already in this class!");
    } else {
      await supabase
        .from('classroom')
        .update({ student_emails: [...emails, profile.user_email] })
        .eq('id', cls.id);
      toast.success(`Joined ${cls.class_name}!`);
    }

    setJoinCode("");
    setJoining(false);
    await loadClasses();
  };

  const startAssignment = (assign) => {
    setActiveAssignment(assign);
    setCurrentQ(0);
    setAnswers([]);
    setShowResult(false);
  };

  const handleAnswer = (answer) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    if (currentQ < activeAssignment.questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      submitAssignment(newAnswers);
    }
  };

  const submitAssignment = async (finalAnswers) => {
    const correct = finalAnswers.filter((a, i) => a === activeAssignment.questions[i].correct_answer).length;
    const total = activeAssignment.questions.length;
    const existing = submissions.find(s => s.assignment_id === activeAssignment.id);

    if (existing) {
      await supabase
        .from('assignmentsubmission')
        .update({ answers: finalAnswers, score: correct, total, submitted: true })
        .eq('id', existing.id);
    } else {
      await supabase
        .from('assignmentsubmission')
        .insert([{
          assignment_id: activeAssignment.id,
          student_email: profile.user_email,
          answers: finalAnswers,
          score: correct,
          total,
          submitted: true
        }]);
    }
    setShowResult(true);
    await loadClassData(selectedClass.id);
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>;

  // Active quiz render logic remains exactly the same as your original code
  if (activeAssignment && !showResult) {
    const q = activeAssignment.questions[currentQ];
    return (
      <div className="p-6 md:p-8 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={() => setActiveAssignment(null)} className="text-sm text-muted-foreground hover:text-foreground mb-2">← Back</button>
            <h2 className="font-bold">{activeAssignment.title}</h2>
          </div>
          <span className="text-sm text-muted-foreground">{currentQ + 1}/{activeAssignment.questions.length}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-6">{q.question}</h3>
                <div className="space-y-3">
                  {q.options.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(opt)}
                      className="w-full p-4 rounded-xl border-2 border-border text-left font-medium text-sm hover:border-primary hover:bg-primary/5 transition-all">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-secondary text-xs font-bold mr-3">{String.fromCharCode(65 + i)}</span>
                      {opt}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  if (activeAssignment && showResult) {
    const correct = answers.filter((a, i) => a === activeAssignment.questions[i].correct_answer).length;
    return (
      <div className="p-6 md:p-8 max-w-2xl mx-auto text-center">
        <Card className="border-0 shadow-sm"><CardContent className="p-8">
          <div className="text-5xl font-extrabold text-primary mb-2">{correct}/{activeAssignment.questions.length}</div>
          <p className="text-muted-foreground mb-6">{correct === activeAssignment.questions.length ? "Perfect score! ⭐" : "Submitted!"}</p>
          <Button onClick={() => setActiveAssignment(null)} className="rounded-xl">Back to Class</Button>
        </CardContent></Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">My Classes</h1>
          <p className="text-muted-foreground mt-1">Your enrolled classes, assignments, and chats</p>
        </div>
        <div className="flex gap-2">
          <Input placeholder="Enter class code..." value={joinCode} onChange={e => setJoinCode(e.target.value)} className="rounded-xl w-40" onKeyDown={e => e.key === "Enter" && joinClass()} />
          <Button onClick={joinClass} disabled={!joinCode || joining} className="rounded-xl">
            {joining ? <Loader2 className="w-4 h-4 animate-spin" /> : "Join Class"}
          </Button>
        </div>
      </div>

      {myClasses.length === 0 ? (
        <Card className="border-0 shadow-sm"><CardContent className="p-12 text-center">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-bold mb-2">No classes yet</h3>
          <p className="text-sm text-muted-foreground">Enter a class code from your teacher to join</p>
        </CardContent></Card>
      ) : (
        <div className="flex flex-col md:flex-row gap-6">
          <div className="md:w-56 flex-shrink-0">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Your Classes</p>
            <div className="space-y-2">
              {myClasses.map(cls => (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClass(cls)}
                  className={`w-full text-left p-3 rounded-xl text-sm font-medium transition-all border ${
                    selectedClass?.id === cls.id ? "bg-primary text-primary-foreground border-primary shadow" : "bg-card border-border hover:bg-secondary"
                  }`}
                >
                  <div className="font-bold truncate">{cls.class_name}</div>
                  <div className={`text-xs mt-0.5 ${selectedClass?.id === cls.id ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    {cls.student_emails?.length || 0} students
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedClass && (
            <div className="flex-1 min-w-0">
              <Tabs defaultValue="assignments">
                <TabsList className="bg-secondary rounded-xl p-1 mb-6 w-full">
                  <TabsTrigger value="assignments" className="rounded-lg flex-1 text-xs"><ClipboardList className="w-3.5 h-3.5 mr-1.5" />Assignments</TabsTrigger>
                  <TabsTrigger value="chat" className="rounded-lg flex-1 text-xs"><MessageCircle className="w-3.5 h-3.5 mr-1.5" />Class Chat</TabsTrigger>
                  <TabsTrigger value="classmates" className="rounded-lg flex-1 text-xs"><Users className="w-3.5 h-3.5 mr-1.5" />Classmates</TabsTrigger>
                </TabsList>

                <TabsContent value="assignments">
                  {assignments.length === 0 ? (
                    <Card className="border-0 shadow-sm"><CardContent className="p-10 text-center text-muted-foreground text-sm">No assignments yet in this class.</CardContent></Card>
                  ) : (
                    <div className="space-y-3">
                      {assignments.map(assign => {
                        const sub = submissions.find(s => s.assignment_id === assign.id);
                        return (
                          <Card key={assign.id} className="border-0 shadow-sm">
                            <CardContent className="p-5">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-bold">{assign.title}</h3>
                                  <p className="text-sm text-muted-foreground mt-0.5">{assign.topic_name}</p>
                                  {assign.description && <p className="text-xs text-muted-foreground mt-1">{assign.description}</p>}
                                  {assign.file_url && (
                                    <a href={assign.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2">
                                      <FileText className="w-3.5 h-3.5" />{assign.file_name || "View file"}<ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                                <div className="flex-shrink-0">
                                  {sub?.submitted ? (
                                    <div className="text-right">
                                      <Badge className="bg-emerald-50 text-emerald-600 border-0">
                                        <CheckCircle2 className="w-3 h-3 mr-1" />{sub.score}/{sub.total}
                                      </Badge>
                                    </div>
                                  ) : assign.questions?.length > 0 ? (
                                    <Button onClick={() => startAssignment(assign)} size="sm" className="rounded-xl">
                                      Start <ArrowRight className="w-4 h-4 ml-1" />
                                    </Button>
                                  ) : (
                                    <Badge variant="secondary" className="text-xs">Task</Badge>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="chat">
                  <Card className="border-0 shadow-sm">
                    <CardContent className="p-0 flex flex-col" style={{ height: 480 }}>
                      <div className="flex-1 overflow-y-auto p-5 space-y-3">
                        {chatMessages.map(msg => (
                          <div key={msg.id} className={`flex flex-col ${msg.sender_email === profile.user_email ? "items-end" : "items-start"}`}>
                            <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                              msg.sender_email === profile.user_email ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-secondary text-foreground rounded-bl-sm"
                            }`}>{msg.message}</div>
                          </div>
                        ))}
                        <div ref={chatBottomRef} />
                      </div>
                      <div className="p-4 border-t flex gap-2">
                        <input
                          value={chatInput}
                          onChange={e => setChatInput(e.target.value)}
                          onKeyDown={e => { if (e.key === "Enter") sendChat(); }}
                          placeholder="Message..."
                          className="flex-1 h-10 px-4 rounded-xl border border-input bg-transparent text-sm"
                        />
                        <Button size="icon" className="h-10 w-10 rounded-xl" onClick={sendChat}>
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="classmates">
                   <div className="space-y-2">
                    {selectedClass.student_emails?.map(email => (
                      <Card key={email} className="border-0 shadow-sm">
                        <CardContent className="p-4 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                            {email[0].toUpperCase()}
                          </div>
                          <span className="text-sm font-medium">{email}</span>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      )}
    </div>
  );
}