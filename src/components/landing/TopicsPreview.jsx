import { motion } from "framer-motion";
import { CATEGORIES } from "@/lib/topicsData";
import {
  Variable, TrendingUp, Sigma, BarChart3,
  Percent, Triangle, Hexagon, Waves
} from "lucide-react";

const iconMap = {
  Variable, TrendingUp, Sigma, BarChart3,
  Percent, Triangle, Hexagon, Waves
};

export default function TopicsPreview() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-extrabold">
            Topics we <span className="text-primary">cover</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive curriculum from basic concepts to advanced mathematics
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((cat, i) => {
            const Icon = iconMap[cat.icon] || Variable;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br ${cat.color} text-white shadow-lg hover:shadow-xl transition-all hover:-translate-y-1`}
              >
                <Icon className="w-10 h-10 mb-4 opacity-90" />
                <h3 className="font-bold text-lg mb-1">{cat.name}</h3>
                <p className="text-white/80 text-sm">{cat.description}</p>
                <div className="mt-3 text-xs text-white/70">
                  {cat.topics.length} topics
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}