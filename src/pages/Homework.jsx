import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  BookMarked, Plus, CheckCircle2, Clock, Circle,
  Trash2, Calendar, Loader2, Sparkles, X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORIES } from "@/lib/topicsData";
import { toast } from "sonner"; // Assuming you use sonner for notifications
import { generateHomeworkDraft } from "@/lib/aiContent";

const STATUS_LABELS = { pending: "To Do", in_progress: "In Progress", completed: "Done" };

export default function Homework() {
  const { profile } = useOutletContext();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", due_date: "", topic_id: "", topic_name: "", category: "" });

  const allTopics = CATEGORIES.flatMap(c => c.topics.map(t => ({ ...t, category: c.name })));

  useEffect(() => {
    if (profile) load();
  }, [profile]);

  // 2. Read from Supabase
  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('homework')
      .select('*')
      .eq('user_email', profile.user_email)
      .order('created_at', { ascending: false });

    if (data) setItems(data);
    setLoading(false);
  };

  const handleTopicSelect = (e) => {
    const topicId = e.target.value;
    const topic = allTopics.find(t => t.id === topicId);
    setForm(f => ({ ...f, topic_id: topicId, topic_name: topic?.name || "", category: topic?.category || "" }));
  };

  const generateFromAI = async () => {
    if (!form.topic_id) return;
    setGenerating(true);
    const topic = allTopics.find(t => t.id === form.topic_id);
    const draft = await generateHomeworkDraft(topic);

    setForm(f => ({
      ...f,
      title: draft.title,
      description: draft.description
    }));
    toast.success("Task draft generated.");
    setGenerating(false);
  };

  // 3. Create in Supabase
  const handleCreate = async () => {
    const { error } = await supabase
      .from('homework')
      .insert([{
        user_email: profile.user_email,
        ...form,
        status: "pending",
      }]);

    if (!error) {
      setForm({ title: "", description: "", due_date: "", topic_id: "", topic_name: "", category: "" });
      setShowForm(false);
      load();
      toast.success("Task added!");
    }
  };

  // 4. Update in Supabase
  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from('homework')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setItems(prev => prev.map(i => i.id === id ? { ...i, status } : i));
    }
  };

  // 5. Delete in Supabase
  const deleteItem = async (id) => {
    const { error } = await supabase
      .from('homework')
      .delete()
      .eq('id', id);

    if (!error) {
      setItems(prev => prev.filter(i => i.id !== id));
      toast.success("Task deleted");
    }
  };

  const statusIcon = (status) => {
    if (status === "completed") return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    if (status === "in_progress") return <Clock className="w-5 h-5 text-blue-500" />;
    return <Circle className="w-5 h-5 text-slate-400" />;
  };

  const grouped = {
    pending: items.filter(i => i.status === "pending"),
    in_progress: items.filter(i => i.status === "in_progress"),
    completed: items.filter(i => i.status === "completed"),
  };

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
              <BookMarked className="w-6 h-6 text-indigo-500" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">Homework</h1>
              <p className="text-sm text-muted-foreground">Your assignments & study tasks</p>
            </div>
          </div>
          <Button onClick={() => setShowForm(true)} className="rounded-xl gap-2">
            <Plus className="w-4 h-4" /> Add Task
          </Button>
        </div>

        {/* Create form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Card className="mb-6 border-primary/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">New Homework Task</CardTitle>
                    <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Topic (optional)</label>
                    <div className="flex gap-2">
                      <select
                        className="flex-1 rounded-lg border border-input bg-transparent px-3 py-2 text-sm"
                        value={form.topic_id}
                        onChange={handleTopicSelect}
                      >
                        <option value="">Select a topic...</option>
                        {CATEGORIES.map(cat => (
                          <optgroup key={cat.id} label={cat.name}>
                            {cat.topics.map(t => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                      {form.topic_id && (
                        <Button size="sm" variant="outline" onClick={generateFromAI} disabled={generating} className="gap-1.5 whitespace-nowrap">
                          {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          AI Generate
                        </Button>
                      )}
                    </div>
                  </div>
                  <Input placeholder="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="rounded-lg" />
                  <textarea
                    placeholder="Description / tasks to complete..."
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm min-h-[80px] resize-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Due date (optional)</label>
                    <Input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} className="rounded-lg" />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button onClick={handleCreate} disabled={!form.title} className="rounded-lg flex-1">Save Task</Button>
                    <Button variant="outline" onClick={() => setShowForm(false)} className="rounded-lg">Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-20 bg-secondary animate-pulse rounded-xl" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="font-medium">No homework yet</p>
            <p className="text-sm mt-1">Add tasks to track what you need to study</p>
          </div>
        ) : (
          <div className="space-y-6">
            {["pending", "in_progress", "completed"].map(status => (
              grouped[status]?.length > 0 && (
                <div key={status}>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">{STATUS_LABELS[status]}</h3>
                  <div className="space-y-2">
                    {grouped[status].map(item => (
                      <motion.div key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <Card className={`border-0 shadow-sm ${status === "completed" ? "opacity-60" : ""}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <button onClick={() => updateStatus(item.id, status === "pending" ? "in_progress" : status === "in_progress" ? "completed" : "pending")} className="mt-0.5 flex-shrink-0">
                                {statusIcon(item.status)}
                              </button>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className={`font-semibold text-sm ${status === "completed" ? "line-through text-muted-foreground" : ""}`}>{item.title}</p>
                                  <button onClick={() => deleteItem(item.id)} className="text-muted-foreground hover:text-destructive flex-shrink-0">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                {item.topic_name && <Badge variant="secondary" className="text-xs mt-1">{item.topic_name}</Badge>}
                                {item.description && <p className="text-xs text-muted-foreground mt-1.5 whitespace-pre-wrap">{item.description}</p>}
                                {item.due_date && (
                                  <div className={`flex items-center gap-1 mt-2 text-xs ${new Date(item.due_date + "T00:00:00") < new Date() && item.status !== "completed" ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                                    <Calendar className="w-3 h-3" />
                                    Due {new Date(item.due_date + "T00:00:00").toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}