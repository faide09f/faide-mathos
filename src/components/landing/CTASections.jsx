import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/supabaseClient"; // 1. Swap the import

export default function CTASection() {
  const { user, isAuthenticated } = useAuth(); // Assuming useAuth provides the user object
  const navigate = useNavigate();

  const handleStart = async () => {
    if (isAuthenticated && user) {
      // 2. Fetch profile from Supabase
      const { data: profiles, error } = await supabase
        .from('userprofile')
        .select('onboarding_complete')
        .eq('user_email', user.email);

      if (profiles && profiles.length > 0 && profiles[0].onboarding_complete) {
        navigate("/dashboard");
      } else {
        navigate("/onboarding");
      }
    } else {
      // 3. Navigate to your custom login page
      navigate("/login");
    }
  };

  return (
    <section className="py-24 bg-card">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-700 p-12 md:p-20 text-center text-white"
        >
          {/* Decorative Background Circles */}
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute bottom-10 right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          </div>

          <div className="relative z-10">
            <div className="flex justify-center mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 text-yellow-300 fill-yellow-300" />
              ))}
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
              Ready to master mathematics?
            </h2>
            <p className="text-lg text-white/80 max-w-xl mx-auto mb-10">
              Join Mathos today and start your personalized math journey.
              It's free to begin — no credit card needed.
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={handleStart}
              className="text-lg px-10 py-6 rounded-xl font-bold shadow-xl hover:scale-105 transition-transform"
            >
              Start Learning Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}