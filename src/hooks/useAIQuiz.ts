import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export function useAIQuiz(topicName: string) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getQuiz() {
      setLoading(true);

      // 1. Try to get existing questions first (to save money/time)
      const { data } = await supabase
        .from('question_bank')
        .select('*')
        .eq('topic', topicName)
        .limit(5);

      if (data && data.length > 0) {
        setQuestions(data);
      } else {
        // 2. If empty, call your Edge Function to generate them
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-math`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic: topicName })
        });
        const newQuestions = await response.json();
        setQuestions(newQuestions);
      }
      setLoading(false);
    }

    if (topicName) getQuiz();
  }, [topicName]);

  return { questions, loading };
}