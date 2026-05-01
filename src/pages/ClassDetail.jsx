import React, { useState, useEffect, useRef } from "react";
import { useOutletContext, useParams, Link } from "react-router-dom";
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Users, ClipboardList, Plus, Copy, ArrowLeft,
  Loader2, Star, MessageSquare, Send, MessageCircle, Trash2, UserPlus, X
} from "lucide-react";
import { toast } from "sonner";
import { getAllTopics } from "@/lib/topicsData";
import { generateAssignmentQuestions } from "@/lib/aiContent";

export default function ClassDetail() {
  const { classId } = useParams();
  const { profile } = useOutletContext();
  const [classroom, setClassroom] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignDialog, setAssignDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const chatBottomRef = useRef(null);
  const [form, setForm] = useState({ title: "", topic_id: "", description: "", due_date: "", difficulty: "medium", question_count: "5" });
  const [testMode, setTestMode] = useState("ai");
  const [manualQuestions, setManualQuestions] = useState([{ question: "", options: ["", "", "", ""], correct_answer: "" }]);
  const [studentEmail, setStudentEmail] = useState("");
  const [savingStudent, setSavingStudent] = useState(false);

  const allTopics = getAllTopics();
  const isTeacher = profile?.role === "teacher" || profile?.role === "admin";

  useEffect(() => {
    if (classId) loadAll();
  }, [classId]);

  useEffect(() => {
    if (!classId) return;

    const fetchChat = async () => {
      const { data } = await supabase
        .from('chatmessage')
        .select('*')
        .eq('classroom_id', classId)
        .order('created_at', { ascending: true })
        .limit(60);
      if (data) setChatMessages(data);
    };

    fetchChat();

    const channel = supabase
      .channel(`classroom-chat-${classId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chatmessage', filter: `classroom_id=eq.${classId}` },
        (payload) => {
          setChatMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [classId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatSending) return;
    setChatSending(true);
    const text = chatInput.trim();
    setChatInput("");

    const { error } = await supabase
      .from('chatmessage')
      .insert([{
        classroom_id: classId,
        sender_email: profile.user_email,
        sender_name: profile.full_name || profile.user_email.split("@")[0],
        message: text,
      }]);

    if (error) toast.error("Message failed to send");
    setChatSending(false);
  };

  const loadAll = async () => {
    setLoading(true);

    const { data: cls } = await supabase.from('classroom').select('*').eq('id', classId).single();
    setClassroom(cls);

    const { data: assigns } = await supabase.from('assignment').select('*').eq('classroom_id', classId);
    setAssignments(assigns || []);

    if (assigns && assigns.length > 0) {
      const assignIds = assigns.map(a => a.id);
      const { data: subs } = await supabase
        .from('assignmentsubmission')
        .select('*')
        .in('assignment_id', assignIds);
      setSubmissions(subs || []);
    }

    setLoading(false);
  };

  const createAssignment = async () => {
    if (!form.title || !form.topic_id || !form.due_date) {
      toast.error("Fill title, topic and due date.");
      return;
    }
    setCreating(true);
    const topic = allTopics.find(t => t.id === form.topic_id);

    let questions = [];
    if (testMode === "manual") {
      questions = manualQuestions.filter(q => q.question.trim() && q.correct_answer.trim());
    } else {
      questions = await generateAssignmentQuestions(
        topic || { id: form.topic_id, name: form.topic_id, category: "Math" },
        form.difficulty,
        Number.parseInt(form.question_count, 10) || 5
      );
      toast.success("Questions generated.");
    }

    if (questions.length === 0) {
      toast.error("Add at least one valid question.");
      setCreating(false);
      return;
    }

    const { error } = await supabase
      .from('assignment')
      .insert([{
        classroom_id: classId,
        teacher_email: profile.user_email,
        title: form.title,
        topic_id: form.topic_id,
        topic_name: topic?.name || "",
        description: form.description,
        due_date: form.due_date,
        questions: questions,
      }]);

    if (error) {
      toast.error(error.message);
    } else {
      setForm({ title: "", topic_id: "", description: "", due_date: "", difficulty: "medium", question_count: "5" });
      setAssignDialog(false);
      await loadAll();
      toast.success("Assignment created!");
    }
    setCreating(false);
  };

  const deleteAssignment = async (id) => {
    const { error } = await supabase.from("assignment").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Assignment deleted");
    await loadAll();
  };

  const addStudent = async () => {
    const email = studentEmail.trim().toLowerCase();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid student email.");
      return;
    }
    if ((classroom.student_emails || []).includes(email)) {
      toast.error("That student is already in this class.");
      return;
    }

    setSavingStudent(true);
    const nextStudents = [...(classroom.student_emails || []), email];
    const { error } = await supabase
      .from("classroom")
      .update({ student_emails: nextStudents })
      .eq("id", classId);

    if (error) {
      toast.error(error.message);
    } else {
      setClassroom((prev) => ({ ...prev, student_emails: nextStudents }));
      setStudentEmail("");
      toast.success("Student added to class.");
    }
    setSavingStudent(false);
  };

  const removeStudent = async (email) => {
    const nextStudents = (classroom.student_emails || []).filter((item) => item !== email);
    const { error } = await supabase
      .from("classroom")
      .update({ student_emails: nextStudents })
      .eq("id", classId);

    if (error) {
      toast.error(error.message);
    } else {
      setClassroom((prev) => ({ ...prev, student_emails: nextStudents }));
      toast.success("Student removed.");
    }
  };

  const giveFeedback = async (subId, feedback, stars) => {
    const { error } = await supabase
      .from('assignmentsubmission')
      .update({ teacher_feedback: feedback, teacher_stars: stars })
      .eq('id', subId);

    if (!error) {
      await loadAll();
      toast.success("Feedback sent!");
    }
  };

  const addManualQuestion = () => setManualQuestions([...manualQuestions, { question: "", options: ["", "", "", ""], correct_answer: "" }]);
  const updateManualQuestion = (idx, field, value) => {
    const next = [...manualQuestions];
    next[idx][field] = value;
    setManualQuestions(next);
  };
  const updateManualOption = (qIdx, oIdx, value) => {
    const next = [...manualQuestions];
    next[qIdx].options[oIdx] = value;
    setManualQuestions(next);
  };
  const removeManualQuestion = (idx) => setManualQuestions(manualQuestions.filter((_, i) => i !== idx));

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>;
  if (!classroom) return <div className="p-8">Class not found.</div>;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <Link to="/my-classes" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />Back to Classes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">{classroom.class_name}</h1>
          <p className="text-muted-foreground mt-1">{classroom.description}</p>
          <div className="flex items-center gap-3 mt-3">
            <Badge variant="secondary" className="text-xs">
              <Users className="w-3 h-3 mr-1" />
              {classroom.student_emails?.length || 0} students
            </Badge>
            <button
              onClick={() => { navigator.clipboard.writeText(classroom.class_code); toast.success("Code copied!"); }}
              className="flex items-center gap-1 text-xs px-3 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <Copy className="w-3 h-3" />Code: {classroom.class_code}
            </button>
          </div>
        </div>

        {isTeacher && (
        <Dialog open={assignDialog} onOpenChange={setAssignDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-1" />
              New Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Assignment</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Algebra Test 1" />
              </div>
              <div className="space-y-2">
                <Label>Topic</Label>
                <Select value={form.topic_id} onValueChange={(value) => setForm((p) => ({ ...p, topic_id: value }))}>
                  <SelectTrigger><SelectValue placeholder="Select topic" /></SelectTrigger>
                  <SelectContent>
                    {allTopics.map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Due date</Label>
                <Input type="date" value={form.due_date} onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Question mode</Label>
                <div className="flex gap-2">
                  <Button type="button" variant={testMode === "ai" ? "default" : "outline"} onClick={() => setTestMode("ai")}>Template AI</Button>
                  <Button type="button" variant={testMode === "manual" ? "default" : "outline"} onClick={() => setTestMode("manual")}>Manual</Button>
                </div>
              </div>

              {testMode === "manual" && (
                <div className="space-y-3">
                  {manualQuestions.map((q, idx) => (
                    <div key={idx} className="p-3 border rounded-xl space-y-2">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium">Question {idx + 1}</p>
                        <button type="button" onClick={() => removeManualQuestion(idx)} className="text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <Input value={q.question} onChange={(e) => updateManualQuestion(idx, "question", e.target.value)} placeholder="Enter question" />
                      {q.options.map((opt, oIdx) => (
                        <Input key={oIdx} value={opt} onChange={(e) => updateManualOption(idx, oIdx, e.target.value)} placeholder={`Option ${String.fromCharCode(65 + oIdx)}`} />
                      ))}
                      <Input value={q.correct_answer} onChange={(e) => updateManualQuestion(idx, "correct_answer", e.target.value)} placeholder="Correct answer text exactly as option" />
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={addManualQuestion}>Add question</Button>
                </div>
              )}

              <Button onClick={createAssignment} disabled={creating} className="w-full">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Assignment"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        )}
      </div>

      <Tabs defaultValue="assignments">
        <TabsList className="w-full bg-secondary rounded-xl p-1 mb-6">
          <TabsTrigger value="assignments" className="flex-1"><ClipboardList className="w-4 h-4 mr-1" />Assignments</TabsTrigger>
          <TabsTrigger value="submissions" className="flex-1"><MessageSquare className="w-4 h-4 mr-1" />Submissions</TabsTrigger>
          <TabsTrigger value="chat" className="flex-1"><MessageCircle className="w-4 h-4 mr-1" />Class Chat</TabsTrigger>
          <TabsTrigger value="students" className="flex-1"><Users className="w-4 h-4 mr-1" />Students</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments">
          {assignments.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No assignments yet.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {assignments.map((assign) => (
                <Card key={assign.id}>
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">{assign.title}</h3>
                      <p className="text-sm text-muted-foreground">{assign.topic_name || "Topic not set"}</p>
                      <p className="text-xs text-muted-foreground">Due: {assign.due_date || "No due date"}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => deleteAssignment(assign.id)}>Delete</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="submissions">
          {submissions.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-muted-foreground">No submissions yet.</CardContent></Card>
          ) : (
            <div className="space-y-3">
              {submissions.map((sub) => (
                <StudentSubmission key={sub.id} sub={sub} onFeedback={giveFeedback} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="chat">
          <Card>
            <CardContent className="p-0 flex flex-col" style={{ height: 420 }}>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender_email === profile.user_email ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] px-3 py-2 rounded-xl text-sm ${msg.sender_email === profile.user_email ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                      {msg.message}
                    </div>
                  </div>
                ))}
                <div ref={chatBottomRef} />
              </div>
              <div className="p-3 border-t flex gap-2">
                <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendChatMessage()} placeholder="Type message..." />
                <Button onClick={sendChatMessage} disabled={chatSending}>
                  {chatSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <div className="space-y-2">
            {isTeacher && (
              <Card>
                <CardContent className="p-4">
                  <Label className="text-sm font-semibold">Add student by email</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addStudent()}
                      placeholder="student@example.com"
                    />
                    <Button onClick={addStudent} disabled={savingStudent || !studentEmail.trim()}>
                      {savingStudent ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Students must sign up with this email to access the class.
                  </p>
                </CardContent>
              </Card>
            )}
            {(classroom.student_emails || []).map((email) => (
              <Card key={email}>
                <CardContent className="p-3 flex items-center justify-between gap-3">
                  <span>{email}</span>
                  {isTeacher && (
                    <Button variant="ghost" size="icon" onClick={() => removeStudent(email)} aria-label="Remove student">
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
            {(classroom.student_emails || []).length === 0 && (
              <Card><CardContent className="p-6 text-center text-muted-foreground">No students yet.</CardContent></Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Subcomponent
function StudentSubmission({ sub, onFeedback }) {
  const [feedback, setFeedback] = useState(sub.teacher_feedback || "");
  const [stars, setStars] = useState(sub.teacher_stars || 0);
  const [open, setOpen] = useState(false);

  return (
    <div className="p-3 bg-secondary rounded-xl mt-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{sub.student_email}</span>
          <Badge variant="secondary" className="text-xs">
            {sub.score}/{sub.total} correct
          </Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setOpen(!open)}>
          <MessageSquare className="w-4 h-4 mr-1" />Feedback
        </Button>
      </div>
      {open && (
        <div className="mt-3 space-y-2">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} onClick={() => setStars(s)}>
                <Star className={`w-5 h-5 ${s <= stars ? "text-amber-400 fill-amber-400" : "text-muted-foreground"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Input value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Write feedback..." />
            <Button size="sm" onClick={() => { onFeedback(sub.id, feedback, stars); setOpen(false); }}>Send</Button>
          </div>
        </div>
      )}
    </div>
  );
}
