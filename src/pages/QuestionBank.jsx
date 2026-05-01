import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getAllTopics } from "@/lib/topicsData";
import { CalendarDays, ClipboardList, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

const emptyQuestion = {
  content_type: "daily_challenge",
  question: "2x+7=19",
  options: ["5", "6", "2", "7"],
  correct_answer: "6",
  hint: "2x=12",
  explanation: "we should first subtract 7 from 19 to get 12 then divide both sides by 2",
  topic_id: "Expressions",
  topic_name: "Expressions",
  difficulty: "easy",
  active_on: new Date().toISOString().slice(0, 10),
  is_active: true,
};

export default function QuestionBank() {
  const { profile } = useOutletContext();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyQuestion);
  const topics = useMemo(() => getAllTopics(), []);
  const isManager = profile?.role === "teacher" || profile?.role === "admin";

  useEffect(() => {
    if (profile) loadQuestions();
  }, [profile]);

  const loadQuestions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("questionbank")
      .select("*")
      .order("active_on", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) toast.error(error.message);
    setQuestions(data || []);
    setLoading(false);
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyQuestion, active_on: new Date().toISOString().slice(0, 10) });
    setDialogOpen(true);
  };

  const openEdit = (question) => {
    setEditingId(question.id);
    setForm({
      ...emptyQuestion,
      ...question,
      options: Array.isArray(question.options) ? question.options : ["", "", "", ""],
      active_on: question.active_on || "",
    });
    setDialogOpen(true);
  };

  const updateTopic = (topicId) => {
    const topic = topics.find((item) => item.id === topicId);
    setForm((prev) => ({
      ...prev,
      topic_id: topicId,
      topic_name: topic?.name || "",
    }));
  };

  const updateOption = (index, value) => {
    const next = [...form.options];
    next[index] = value;
    setForm((prev) => ({ ...prev, options: next }));
  };

  const saveQuestion = async () => {
    if (!form.question.trim() || !form.correct_answer.trim()) {
      toast.error("Question and correct answer are required.");
      return;
    }

    const cleanOptions = form.options.map((option) => option.trim()).filter(Boolean);
    if (cleanOptions.length > 0 && !cleanOptions.includes(form.correct_answer.trim())) {
      toast.error("Correct answer must match one option exactly.");
      return;
    }

    setSaving(true);
    const payload = {
      content_type: form.content_type,
      question: form.question.trim(),
      options: cleanOptions,
      correct_answer: form.correct_answer.trim(),
      hint: form.hint?.trim() || null,
      explanation: form.explanation?.trim() || null,
      topic_id: form.topic_id || null,
      topic_name: form.topic_name || null,
      difficulty: form.difficulty,
      active_on: form.active_on || null,
      is_active: form.is_active,
      created_by_email: editingId ? form.created_by_email : profile.user_email,
      created_by_role: editingId ? form.created_by_role : profile.role,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase.from("questionbank").update(payload).eq("id", editingId)
      : await supabase.from("questionbank").insert([payload]);

    if (result.error) {
      toast.error(result.error.message);
    } else {
      toast.success(editingId ? "Question updated." : "Question created.");
      setDialogOpen(false);
      await loadQuestions();
    }
    setSaving(false);
  };

  const deleteQuestion = async (id) => {
    const { error } = await supabase.from("questionbank").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Question deleted.");
    await loadQuestions();
  };

  if (!isManager) {
    return (
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            Only teacher and admin accounts can manage questions.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">Question Bank</h1>
          <p className="text-muted-foreground mt-1">Create the daily challenges and reusable topic questions students see.</p>
        </div>
        <Button onClick={openNew} className="rounded-xl">
          <Plus className="w-4 h-4 mr-2" />
          Add Question
        </Button>
      </div>

      {loading ? (
        <div className="p-8 flex justify-center">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : questions.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">No questions yet</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Add your first manual daily challenge or topic question.
            </p>
            <Button onClick={openNew} variant="outline">Create first question</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {questions.map((item) => (
            <Card key={item.id} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant={item.is_active ? "default" : "secondary"}>
                        {item.is_active ? "Active" : "Hidden"}
                      </Badge>
                      <Badge variant="outline">{item.content_type.replace("_", " ")}</Badge>
                      {item.topic_name && <Badge variant="secondary">{item.topic_name}</Badge>}
                    </div>
                    <h3 className="font-bold text-base leading-snug">{item.question}</h3>
                    <p className="text-sm text-muted-foreground mt-2">
                      Answer: <span className="font-medium text-foreground">{item.correct_answer}</span>
                    </p>
                    {item.active_on && (
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        Shows from {item.active_on}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(item)} aria-label="Edit question">
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteQuestion(item.id)} aria-label="Delete question">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Question" : "Add Question"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.content_type} onValueChange={(value) => setForm((prev) => ({ ...prev, content_type: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily_challenge">Daily challenge</SelectItem>
                    <SelectItem value="topic_quiz">Topic quiz</SelectItem>
                    <SelectItem value="assignment">Assignment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select value={form.difficulty} onValueChange={(value) => setForm((prev) => ({ ...prev, difficulty: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Question</Label>
              <Textarea value={form.question} onChange={(e) => setForm((prev) => ({ ...prev, question: e.target.value }))} rows={3} />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {form.options.map((option, index) => (
                <div key={index} className="space-y-2">
                  <Label>Option {String.fromCharCode(65 + index)}</Label>
                  <Input value={option} onChange={(e) => updateOption(index, e.target.value)} />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label>Correct answer</Label>
              <Input value={form.correct_answer} onChange={(e) => setForm((prev) => ({ ...prev, correct_answer: e.target.value }))} />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Topic</Label>
                <Select value={form.topic_id || "none"} onValueChange={(value) => updateTopic(value === "none" ? "" : value)}>
                  <SelectTrigger><SelectValue placeholder="Optional topic" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No topic</SelectItem>
                    {topics.map((topic) => (
                      <SelectItem key={topic.id} value={topic.id}>{topic.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Show from date</Label>
                <Input type="date" value={form.active_on || ""} onChange={(e) => setForm((prev) => ({ ...prev, active_on: e.target.value }))} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Hint</Label>
              <Input value={form.hint || ""} onChange={(e) => setForm((prev) => ({ ...prev, hint: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Explanation</Label>
              <Textarea value={form.explanation || ""} onChange={(e) => setForm((prev) => ({ ...prev, explanation: e.target.value }))} rows={2} />
            </div>

            <div className="flex items-center justify-between rounded-xl border p-3">
              <div>
                <p className="text-sm font-semibold">Visible to students</p>
                <p className="text-xs text-muted-foreground">Turn off to save as a draft.</p>
              </div>
              <Switch checked={form.is_active} onCheckedChange={(checked) => setForm((prev) => ({ ...prev, is_active: checked }))} />
            </div>

            <Button onClick={saveQuestion} disabled={saving} className="w-full rounded-xl">
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Question
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
