import { Sigma } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
// 1. Swap to Supabase
import { supabase } from "@/supabaseClient";
import { useEffect } from "react";
// src/pages/Landing.jsx

import HeroSection from "@/components/landing/HeroSection";
import FeaturesSection from "@/components/landing/FeaturesSections"; // Added lowercase 'l' and extra 's'
import TopicsPreview from "@/components/landing/TopicsPreview";
import CTASection from "@/components/landing/CTASections";           // Added lowercase 'l' and extra 's'
import Footer from "@/components/landing/Footer";

export default function Landing() {
  const { isAuthenticated, user } = useAuth(); // Assuming useAuth provides the user object
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    // Check localStorage cache for instant redirect
    const cached = localStorage.getItem("mathos_onboarded");
    if (cached === "true") {
      navigate("/dashboard");
      return;
    }

    // 2. Fall back to Supabase DB check
    const checkOnboarding = async () => {
      const { data: profiles, error } = await supabase
        .from('userprofile')
        .select('onboarding_complete')
        .eq('user_email', user.email);

      if (profiles && profiles.length > 0 && profiles[0].onboarding_complete) {
        localStorage.setItem("mathos_onboarded", "true");
        navigate("/dashboard");
      } else {
        navigate("/onboarding");
      }
    };

    checkOnboarding();
  }, [isAuthenticated, user, navigate]);

  const handleGetStarted = async () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      // 3. Supabase Google Login
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
         options: {
           redirectTo: window.location.origin + "/"
         }
      });
      if (error) console.error("Login error:", error.message);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sigma className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-extrabold">Mathos</span>
          </div>
          <div className="flex items-center gap-3">
            <Button className="rounded-xl font-medium gap-2" onClick={handleGetStarted}>
              {/* Google Icon SVG */}
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {isAuthenticated ? "Go to Dashboard" : "Continue with Google"}
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-16">
        <HeroSection />
        <FeaturesSection />
        <TopicsPreview />
        <CTASection />
        <Footer />
      </div>
    </div>
  );
}