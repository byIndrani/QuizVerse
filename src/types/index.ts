
export interface AIQuestion {
  problem: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Question extends AIQuestion {
  id: string;
}

export interface UserAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
}

export type GenerateTestInput = {
    numberOfQuestions: number;
    category: 'Aptitude' | 'Programming';
    topic?: string;
    language?: 'Python' | 'Java' | 'C' | 'C++' | 'JavaScript' | 'Pseudocode' | 'General';
    difficulty?: 'Easy' | 'Medium' | 'Hard';
};

export interface TestSession {
  date: string; // YYYY-MM-DD
  questions: Question[];
  userAnswers: UserAnswer[];
  score: number;
  category: GenerateTestInput['category'];
  topic: string | null;
  language: GenerateTestInput['language'] | null;
  difficulty: GenerateTestInput['difficulty'] | null;
}

export interface UserStats {
  dailyScores: { 
    date: string; 
    score: number; 
    topic?: string, // This will store Aptitude topic OR a composite string like "Python (Hard)"
    category: GenerateTestInput['category'];
  }[];
  currentStreak: number;
  bestStreak: number;
  lastCompletionDate: string | null; // YYYY-MM-DD
  completedToday: boolean; // True if any test for current day is completed
  todayTestSession: TestSession | null; // Store today's session to show results
}
