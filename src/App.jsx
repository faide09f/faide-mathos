import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Topics from './pages/Topics';
import TopicDetail from './pages/TopicDetail';
import Progress from './pages/Progress';
import MyClasses from './pages/MyClasses';
import ClassDetail from './pages/ClassDetail';
import MyAssignments from './pages/MyAssignments';
import Leaderboard from './pages/Leaderboard';
import Homework from './pages/Homework';
import AppLayout from './components/layout/AppLayout';
import Statistics from './pages/Statistics';
import Lessons from './pages/Lessons';
import QuestionBank from './pages/QuestionBank';

const AuthenticatedApp = () => {
  const { isLoadingAuth, authError } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
    // You can add handling for other auth errors here if needed
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/topics" element={<Topics />} />
        <Route path="/topic/:topicId" element={<TopicDetail />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/my-classes" element={<MyClasses />} />
        <Route path="/class/:classId" element={<ClassDetail />} />
        <Route path="/my-assignments" element={<MyAssignments />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/homework" element={<Homework />} />
        <Route path="/question-bank" element={<QuestionBank />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster position="top-center" richColors />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App;
