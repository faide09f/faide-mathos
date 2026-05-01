import React, { useState, useEffect } from "react";
import { useOutletContext, Link } from "react-router-dom";
// 1. Swap the import
import { supabase } from "@/supabaseClient";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import { Plus, Users, Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function MyClasses() {
  const { profile } = useOutletContext();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ class_name: "", description: "" });

  useEffect(() => {
    if (profile) loadClasses();
  }, [profile]);

  // 2. Fetch classes where user is the teacher
  const loadClasses = async () => {
    const { data, error } = await supabase
      .from('classroom')
      .select('*')
      .eq('teacher_email', profile.user_email)
      .order('created_at', { ascending: false });

    if (data) setClasses(data);
    setLoading(false);
  };

  // 3. Create a new classroom entry
  const createClass = async () => {
    setCreating(true);
    // Generate a simple 6-char code
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { error } = await supabase
      .from('classroom')
      .insert([{
        teacher_email: profile.user_email,
        class_name: form.class_name,
        class_code: code,
        description: form.description,
        student_emails: [], // Initialize empty student array
      }]);

    if (!error) {
      toast.success(`Class "${form.class_name}" created!`);
      setForm({ class_name: "", description: "" });
      setDialogOpen(false);
      loadClasses();
    } else {
      toast.error("Error creating class: " + error.message);
    }
    setCreating(false);
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success("Class code copied!");
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">My Classes</h1>
          <p className="text-muted-foreground mt-1">Create and manage your classrooms</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl">
              <Plus className="w-4 h-4 mr-2" />
              Create Class
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-2xl">
            <DialogHeader>
              <DialogTitle>Create a New Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="className">Class Name</Label>
                <Input
                  id="className"
                  value={form.class_name}
                  onChange={e => setForm({ ...form, class_name: e.target.value })}
                  placeholder="e.g., Algebra 101"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description of the class"
                  className="rounded-xl"
                />
              </div>
              <Button
                onClick={createClass}
                disabled={!form.class_name || creating}
                className="w-full rounded-xl"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Class"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {classes.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">No classes yet</h3>
            <p className="text-sm text-muted-foreground mb-6">Create your first class to start managing students</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls, i) => (
            <motion.div
              key={cls.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link to={`/class/${cls.id}`}>
                <Card className="border-0 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                  <CardContent className="p-5">
                    <h3 className="font-bold text-lg mb-1">{cls.class_name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{cls.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="w-4 h-4" />
                        {cls.student_emails?.length || 0} students
                      </div>
                      <button
                        onClick={e => {
                          e.preventDefault();
                          e.stopPropagation(); // Prevent Link trigger
                          copyCode(cls.class_code);
                        }}
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        {cls.class_code}
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}