import React, { useState, useEffect } from "react";
// 1. Updated Import
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2, Trash2,
  Zap, Users
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { generateAssignmentQuestions } from "@/lib/aiContent";

export default function TeacherTopicPanel({ topic, profile }) {
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    classroom_id: "",
    title: "",
    description: "",
    due_date: "",
    difficulty: "medium",
    question_count: "5",
  });

  useEffect(() => {
    if (profile && topic) loadData();
  }, [topic, profile]);

  const loadData = async () => {
    setLoading(true);
    try {
      // 2. Fetch Classrooms and Assignments from Supabase
      const [clsRes, assignRes] = await Promise.all([
        supabase
          .from('classroom')
          .select('*')
          .eq('teacher_email', profile.user_email),
        supabase
          .from('assignment')
          .select('*')
          .eq('topic_id', topic.id)
      ]);

      if (clsRes.data) setClasses(clsRes.data);

      // Filter assignments to only show those belonging to the teacher's classes
      if (assignRes.data && clsRes.data) {
        const classIds = new Set(clsRes.data.map(c => c.id));
        setAssignments(assignRes.data.filter(a => classIds.has(a.classroom_id)));
      }
    } catch (err) {
      console.error("Error loading teacher data:", err);
    } finally {
      setLoading(false);
    }
  };

  const createAssignment = async () => {
    if (!form.classroom_id || !form.title) return;
    setCreating(true);

    const mockQuestions = await generateAssignmentQuestions(
      topic,
      form.difficulty,
      Number.parseInt(form.question_count, 10) || 5
    );

    // 3. Supabase: Create Assignment
    const { error } = await supabase
      .from('assignment')
      .insert([{
        classroom_id: form.classroom_id,
        teacher_email: profile.user_email,
        title: form.title,
        topic_id: topic.id,
        topic_name: topic.name,
        description: form.description,
        due_date: form.due_date,
        questions: mockQuestions, // Store as JSONB
      }]);

    if (!error) {
      setForm({ classroom_id: "", title: "", description: "", due_date: "", difficulty: "medium", question_count: "5" });
      await loadData();
      toast.success("Assignment created and sent to class!");
    } else {
      toast.error("Failed to create assignment.");
    }
    setCreating(false);
  };

  const deleteAssignment = async (id) => {
    // 4. Supabase: Delete Assignment
    const { error } = await supabase
      .from('assignment')
      .delete()
      .eq('id', id);

    if (!error) {
      await loadData();
      toast.success("Assignment deleted.");
    } else {
      toast.error("Could not delete assignment.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  const getClassName = (id) => classes.find(c => c.id === id)?.class_name || id;

  return (
    <div className="space-y-6">
      {/* UI Code (Labels, Inputs, Buttons) remains exactly the same as your version */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Plus className="w-4 h-4 text-primary" />
            </div>
            <h3 className="font-bold text-base">Create New Assignment</h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Classroom Selection */}
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Assign to Class *</Label>
              {classes.length === 0 ? (
                <p className="text-sm text-muted-foreground bg-secondary rounded-xl p-3">
                  No classes yet. <a href="/my-classes" className="text-primary underline">Create a class first.</a>
                </p>
              ) : (
                <Select value={form.classroom_id} onValueChange={v => setForm({ ...form, classroom_id: v })}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select class" /></SelectTrigger>
                  <SelectContent>
                    {classes.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        <div className="flex items-center gap-2">
                          <Users className="w-3 h-3" />
                          {c.class_name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Assignment Title *</Label>
              <Input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder={`e.g., ${topic.name} Practice`}
                className="rounded-xl"
              />
            </div>

            {/* Difficulty & Count buttons */}
            {/* ... same as your code ... */}

            <div className="sm:col-span-2">
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Instructions</Label>
              <Textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Special notes..."
                className="rounded-xl"
                rows={2}
              />
            </div>

            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Due Date</Label>
              <Input
                type="date"
                value={form.due_date}
                onChange={e => setForm({ ...form, due_date: e.target.value })}
                className="rounded-xl"
              />
            </div>
          </div>

          <Button
            onClick={createAssignment}
            disabled={!form.classroom_id || !form.title || creating || classes.length === 0}
            className="mt-5 rounded-xl w-full"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
            {creating ? "Generating Questions..." : "Generate & Assign to Class"}
          </Button>
        </CardContent>
      </Card>

      {/* List existing assignments */}
      {assignments.map((a, i) => (
        <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="border-0 shadow-sm mb-3">
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold text-sm">{a.title}</p>
                <p className="text-xs text-muted-foreground">{getClassName(a.classroom_id)}</p>
              </div>
              <button onClick={() => deleteAssignment(a.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}