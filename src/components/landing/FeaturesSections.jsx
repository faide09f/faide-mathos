import { motion } from "framer-motion";
import {
  GraduationCap, Video, Brain, Trophy,
  Users, BarChart3, Target, Zap
} from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Personalized Learning Path",
    description: "Get a custom study plan based on your skill level and goals. Start where you are, go where you want.",
    color: "bg-blue-50 text-blue-600"
  },
  {
    icon: Video,
    title: "Video Lessons",
    description: "Watch curated video tutorials for every topic. Visual learning makes complex math concepts click.",
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    icon: Brain,
    title: "Interactive Quizzes",
    description: "Test your understanding with smart quizzes after each lesson. Get instant feedback and advice.",
    color: "bg-purple-50 text-purple-600"
  },
  {
    icon: Trophy,
    title: "Stars & Mastery Points",
    description: "Earn stars for perfect scores and track your mastery. Stay motivated as you level up.",
    color: "bg-amber-50 text-amber-600"
  },
  {
    icon: Zap,
    title: "Practice Tasks",
    description: "Solve problems from easy to hard. Build real confidence with progressive difficulty.",
    color: "bg-rose-50 text-rose-600"
  },
  {
    icon: Users,
    title: "Teacher Dashboard",
    description: "Teachers can create classes, assign tasks, track student progress, and give feedback.",
    color: "bg-cyan-50 text-cyan-600"
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    description: "See exactly where you stand. Know what to improve and celebrate your achievements.",
    color: "bg-indigo-50 text-indigo-600"
  },
  {
    icon: GraduationCap,
    title: "All Topics Covered",
    description: "From basic algebra to trigonometry — every topic you need for math success.",
    color: "bg-teal-50 text-teal-600"
  }
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-card">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-extrabold">
            Everything you need to{" "}
            <span className="text-primary">master math</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Mathos gives you all the tools for a complete math learning experience —
            whether you're a student or a teacher.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group p-6 rounded-2xl border bg-background hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}