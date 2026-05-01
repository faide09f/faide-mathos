import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
// Corrected path: assuming supabaseClient.js is in your src folder
import { supabase } from "@/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, BookOpen, FileText, Upload, Loader2, Trash2, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CATEGORIES, getAllTopics } from "@/lib/topicsData";

export default function Lessons() {
  const { profile } = useOutletContext();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", topic_id: "", lesson_type: "written", file_url: "", file_name: "" });
  const allTopics = getAllTopics();

  useEffect(() => {
    if (profile?.user_email) {
      load();
    }
  }, [profile]);

  // Load data from Supabase
  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('lesson') // Lowercase to match your Supabase table
        .select('*')
        .eq('teacher_email', profile.user_email)
        .order('id', { ascending: false });

      if (error) throw error;
      setLessons(data || []);
    } catch (error) {
      console.error(error);
      toast.error("Could not load lessons");
    } finally {
      setLoading(false);
    }
  };

  // Upload File to Supabase Storage
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `lesson-files/${fileName}`;

      let { error: uploadError } = await supabase.storage
        .from('lessons') // Ensure you created a bucket named 'lessons'
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('lessons')
        .getPublicUrl(filePath);

      setForm(f => ({ ...f, file_url: publicUrl, file_name: file.name }));
      toast.success("File uploaded!");
    } catch (error) {
      toast.error("Upload failed: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  // Create Lesson in Supabase Table
  const createLesson = async () => {
    if (!form.title) return;
    setCreating(true);
    const topic = allTopics.find(t => t.id === form.topic_id);

    try {
      const { error } = await supabase
        .from('lesson')
        .insert([{
          teacher_email: profile.user_email,
          title: form.title,
          content: form.content,
          topic_id: form.topic_id,
          topic_name: topic?.name || "",
          file_url: form.file_url,
          file_name: form.file_name,
          lesson_type: form.file_url && form.content ? "both" : form.file_url ? "file" : "written",
        }]);

      if (error) throw error;

      setForm({ title: "", content: "", topic_id: "", lesson_type: "written", file_url: "", file_name: "" });
      setDialogOpen(false);
      await load();
      toast.success("Lesson created!");
    } catch (error) {
      toast.error("Failed to create lesson: " + error.message);
    } finally {
      setCreating(false);
    }
  };

  // Delete Lesson
  const deleteLesson = async (id) => {
    try {
      const { error } = await supabase
        .from('lesson')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setLessons(prev => prev.filter(l => l.id !== id));
      toast.success("Lesson deleted");
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">My Lessons</h1>
              <p className="text-sm text-muted-foreground">Create and upload extra lesson materials</p>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl"><Plus className="w-4 h-4 mr-2" />New Lesson</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Create Lesson</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Title *</Label>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g., Intro to Algebra" className="rounded-xl mt-1" />
                </div>
                <div>
                  <Label>Topic</Label>
                  <Select value={form.topic_id} onValueChange={v => setForm(f => ({ ...f, topic_id: v }))}>
                    <SelectTrigger className="rounded-xl mt-1"><SelectValue placeholder="Select topic" /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        cat.topics.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Content</Label>
                  <Textarea
                    value={form.content}
                    onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                    placeholder="Lesson notes..."
                    className="rounded-xl mt-1 min-h-[120px]"
                  />
                </div>
                <div>
                  <Label>File Upload</Label>
                  <div className="mt-1">
                    {form.file_url ? (
                      <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                        <FileText className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span className="text-sm text-emerald-700 truncate flex-1">{form.file_name}</span>
                        <button onClick={() => setForm(f => ({ ...f, file_url: "", file_name: "" }))} className="text-xs text-destructive">Remove</button>
                      </div>
                    ) : (
                      <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed rounded-xl cursor-pointer hover:bg-primary/5 transition-all">
                        {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        <span className="text-sm">{uploading ? "Uploading..." : "Click to upload file"}</span>
                        <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                      </label>
                    )}
                  </div>
                </div>
                <Button onClick={createLesson} disabled={!form.title || creating || uploading} className="w-full rounded-xl">
                  {creating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : "Create Lesson"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-secondary animate-pulse rounded-xl" />)}</div>
        ) : lessons.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">No lessons yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {lessons.map((lesson, i) => (
              <Card key={lesson.id} className="border-0 shadow-sm hover:shadow-md transition-all">
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold">{lesson.title}</h3>
                    <button onClick={() => deleteLesson(lesson.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {lesson.topic_name && <Badge variant="secondary" className="mb-2">{lesson.topic_name}</Badge>}
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{lesson.content}</p>
                  {lesson.file_url && (
                    <a href={lesson.file_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <FileText className="w-3 h-3" /> {lesson.file_name || "View File"} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}