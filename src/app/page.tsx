
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { generateTest } from '@/ai/flows/generate-test';
import type { Question as PopulatedQuestion, UserAnswer, AIQuestion, UserStats, TestSession, GenerateTestInput } from '@/types';
import { getTodayDateString, shuffleArray } from '@/lib/utils';
import useUserStats from '@/hooks/useUserStats';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, PlayCircle, Book, Code } from 'lucide-react';
import QuestionDisplay from '@/components/QuestionDisplay';
import TestProgress from '@/components/TestProgress';
import DailyTestControls from '@/components/DailyTestControls';
import TestResults from '@/components/TestResults';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const NUM_QUESTIONS = 20;

const CATEGORIES = [
  { value: "Aptitude", label: "Aptitude", icon: Book },
  { value: "Programming", label: "Programming", icon: Code },
];

const APTITUDE_TOPICS = [
  { value: "General", label: "General Aptitude" },
  { value: "Quantitative", label: "Quantitative Reasoning" },
  { value: "Logical", label: "Logical Reasoning" },
  { value: "Verbal", label: "Verbal Ability" },
  { value: "Data Interpretation", label: "Data Interpretation" },
];

const PROGRAMMING_LANGUAGES = [
  { value: "General", label: "General Programming" },
  { value: "Pseudocode", label: "Pseudocode" },
  { value: "Python", label: "Python" },
  { value: "Java", label: "Java" },
  { value: "C", label: "C" },
  { value: "C++", label: "C++" },
  { value: "JavaScript", label: "JavaScript" },
];

const PROGRAMMING_DIFFICULTY = [
  { value: "Easy", label: "Easy" },
  { value: "Medium", label: "Medium" },
  { value: "Hard", label: "Hard" },
];

const LOADING_MESSAGES = [
  "Fetching your questions...",
  "Setting up your quiz...",
  "Get ready...",
  "Please wait while we prepare your questions...",
  "Assembling the challenge...",
  "Warming up the AI...",
  "Crafting tough questions...",
];

export default function DailyTestPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isTestScreenActive, setIsTestScreenActive] = useState(false);
  const [isClient, setIsClient] = useState(false);
  
  // Test configuration state
  const [selectedCategory, setSelectedCategory] = useState<GenerateTestInput['category'] | undefined>(undefined);
  const [selectedAptitudeTopic, setSelectedAptitudeTopic] = useState<string | undefined>(undefined);
  const [selectedLanguage, setSelectedLanguage] = useState<GenerateTestInput['language'] | undefined>(undefined);
  const [selectedDifficulty, setSelectedDifficulty] = useState<GenerateTestInput['difficulty'] | undefined>(undefined);

  const [testQuestions, setTestQuestions] = useState<PopulatedQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);
  const [showFeedbackForCurrent, setShowFeedbackForCurrent] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);

  const [userStats, setUserStats, isStatsLoading] = useUserStats();
  const { user, loading: isAuthLoading } = useAuth();
  const router = useRouter();

  const { toast } = useToast();
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login');
    }
  }, [user, isAuthLoading, router]);

  useEffect(() => {
    const today = getTodayDateString();
    if (userStats.completedToday && userStats.lastCompletionDate === today && userStats.todayTestSession) {
      setTestQuestions(userStats.todayTestSession.questions);
      setUserAnswers(userStats.todayTestSession.userAnswers);
      setSelectedCategory(userStats.todayTestSession.category || 'Aptitude');
      setSelectedAptitudeTopic(userStats.todayTestSession.topic);
      setSelectedLanguage(userStats.todayTestSession.language);
      setSelectedDifficulty(userStats.todayTestSession.difficulty);
      setIsTestScreenActive(true);
      setIsLoading(false);
    }
  }, [
      userStats.completedToday, 
      userStats.lastCompletionDate, 
      userStats.todayTestSession,
    ]);

  // Effect for rotating loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading && isTestScreenActive) {
      interval = setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = LOADING_MESSAGES.indexOf(prev);
          const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
          return LOADING_MESSAGES[nextIndex];
        });
      }, 2500); // Change message every 2.5 seconds
    }
    return () => clearInterval(interval);
  }, [isLoading, isTestScreenActive]);


  const loadTest = useCallback(async (params: GenerateTestInput) => {
    setIsLoading(true);
    setTestQuestions([]);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setSelectedOption(undefined);
    setShowFeedbackForCurrent(false);

    try {
      const aiOutput = await generateTest(params);
      if (!aiOutput.questions || aiOutput.questions.length === 0) {
        throw new Error("AI returned no questions.");
      }
      const populatedQuestions = aiOutput.questions.map((q: AIQuestion, index: number) => ({
        ...q,
        id: `q-${getTodayDateString()}-${params.category}-${params.topic || params.language}-${index}`,
        options: shuffleArray(q.options),
      }));
      setTestQuestions(shuffleArray(populatedQuestions));
    } catch (error) {
      console.error("Failed to generate test:", error);
      toast({
        title: "Error",
        description: `Could not load the test. Please try again. Reason: ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      });
      setIsTestScreenActive(false);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);
  
  const handleStartTestClick = () => {
    let params: GenerateTestInput;

    if (selectedCategory === 'Aptitude') {
        if (!selectedAptitudeTopic) {
            toast({ title: "No Topic Selected", description: "Please select an aptitude topic.", variant: "destructive" });
            return;
        }
        params = {
            numberOfQuestions: NUM_QUESTIONS,
            category: 'Aptitude',
            topic: selectedAptitudeTopic,
        };
    } else if (selectedCategory === 'Programming') {
        if (!selectedLanguage || !selectedDifficulty) {
            toast({ title: "Missing Information", description: "Please select both a language and a difficulty.", variant: "destructive" });
            return;
        }
        params = {
            numberOfQuestions: NUM_QUESTIONS,
            category: 'Programming',
            language: selectedLanguage,
            difficulty: selectedDifficulty,
        };
    } else {
        toast({ title: "No Category Selected", description: "Please select a category to start.", variant: "destructive" });
        return;
    }

    setIsTestScreenActive(true);
    loadTest(params);
  };


  const handleOptionSelect = (option: string) => {
    if (showFeedbackForCurrent) return;
    setSelectedOption(option);
  };

  const processAnswer = () => {
    if (!selectedOption) {
      toast({ title: "No Answer", description: "Please select an option.", variant: "destructive" });
      return false;
    }
    const currentQuestion = testQuestions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    if (!userAnswers.find(ua => ua.questionId === currentQuestion.id)) {
        setUserAnswers(prev => [...prev, {
            questionId: currentQuestion.id,
            selectedAnswer: selectedOption,
            isCorrect,
        }]);
    } else {
        setUserAnswers(prev => prev.map(ua =>
            ua.questionId === currentQuestion.id ? {...ua, selectedAnswer: selectedOption, isCorrect } : ua
        ));
    }
    return true;
  };

  const handleRevealAnswer = () => {
    if (!selectedOption) {
       toast({ title: "Select an Option", description: "Please select an option before revealing the answer.", variant: "destructive" });
       return;
    }
    if (!processAnswer()) return;
    setShowFeedbackForCurrent(true);
  };

  const handleNextOrFinish = () => {
    if (!showFeedbackForCurrent) {
      if (!processAnswer()) return;
    }

    const currentAnswers = userAnswers; 

    if (currentQuestionIndex < testQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(undefined);
      setShowFeedbackForCurrent(false);
    } else {
      const score = (currentAnswers.filter(ua => ua.isCorrect).length / testQuestions.length) * 100;
      const today = getTodayDateString();
      const newCurrentStreak = userStats.currentStreak;
      const newBestStreak = Math.max(userStats.bestStreak, newCurrentStreak);
      
      const topicIdentifier = selectedCategory === 'Aptitude' ? selectedAptitudeTopic : `${selectedLanguage} (${selectedDifficulty})`;
      const newDailyScore = { date: today, score, topic: topicIdentifier, category: selectedCategory! };

      const updatedDailyScores = [...userStats.dailyScores, newDailyScore];

      const newTestSession: TestSession = {
        date: today,
        questions: testQuestions,
        userAnswers: currentAnswers, 
        score: score,
        category: selectedCategory!,
        topic: selectedCategory === 'Aptitude' ? selectedAptitudeTopic! : null,
        language: selectedCategory === 'Programming' ? selectedLanguage! : null,
        difficulty: selectedCategory === 'Programming' ? selectedDifficulty! : null,
      };

      setUserStats({
        ...userStats,
        dailyScores: updatedDailyScores,
        currentStreak: newCurrentStreak,
        bestStreak: newBestStreak,
        lastCompletionDate: today,
        completedToday: true,
        todayTestSession: newTestSession,
      });

      toast({ title: "Test Complete!", description: `Your score: ${score.toFixed(0)}% for ${topicIdentifier}` });
    }
  };

  const resetTestState = () => {
    setIsTestScreenActive(false);
    setTestQuestions([]);
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setSelectedOption(undefined);
    setShowFeedbackForCurrent(false);
    setSelectedCategory(undefined);
    setSelectedAptitudeTopic(undefined);
    setSelectedLanguage(undefined);
    setSelectedDifficulty(undefined);
    setIsLoading(false);
  }

  const handleStartNewTestSetup = () => {
    setUserStats(prev => ({
        ...prev,
        todayTestSession: null,
        completedToday: false, 
    }));
    resetTestState();
  };
  
  const handleCancelTest = () => {
    resetTestState();
    toast({ title: "Test Cancelled", description: "You have returned to the main menu." });
  }
  
  if (isAuthLoading || isStatsLoading) {
     return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl text-muted-foreground">Loading your profile...</p>
      </div>
    );
  }

  if (isLoading && isTestScreenActive) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl text-muted-foreground">{loadingMessage}</p>
      </div>
    );
  }

  if (isTestScreenActive && userStats.completedToday && userStats.todayTestSession && userStats.lastCompletionDate === getTodayDateString()) {
    return (
      <div className="flex flex-col items-center">
        <TestResults
          testSession={userStats.todayTestSession}
          onStartNewTestSetup={handleStartNewTestSetup}
        />
      </div>
    );
  }

  if (isTestScreenActive && testQuestions.length > 0) {
    const currentQuestion = testQuestions[currentQuestionIndex];
     if (!currentQuestion) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
                <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
                <p className="text-xl text-muted-foreground">Preparing question...</p>
            </div>
        );
    }
    const isLastQuestion = currentQuestionIndex === testQuestions.length - 1;
    const currentQuestionRevealed = showFeedbackForCurrent;

    return (
      <div className="flex flex-col items-center w-full">
        <TestProgress current={currentQuestionIndex} total={testQuestions.length} />
        <QuestionDisplay
          question={currentQuestion}
          userAnswer={selectedOption}
          onOptionSelect={handleOptionSelect}
          showFeedback={showFeedbackForCurrent}
          isSelectionDisabled={showFeedbackForCurrent}
        />
        <DailyTestControls
          onNextOrFinish={handleNextOrFinish}
          onRevealAnswer={handleRevealAnswer}
          onCancelTest={handleCancelTest}
          isLastQuestion={isLastQuestion}
          revealDisabled={showFeedbackForCurrent || !selectedOption}
          nextDisabled={!showFeedbackForCurrent}
          questionAnswered={currentQuestionRevealed}
        />
      </div>
    );
  }
  
  if (isTestScreenActive && !isLoading && testQuestions.length === 0) {
     return (
      <Card className="w-full max-w-md mx-auto mt-10 text-center">
        <CardHeader>
          <CardTitle className="text-2xl text-destructive">Test Not Available</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>
            We couldn't load the test for the selected options. This might be due to an issue with the question generation service. Please try different options or try again later.
          </CardDescription>
          <Button onClick={handleStartNewTestSetup} className="mt-6">
            Go Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  const isStartDisabled = isLoading || !selectedCategory || (selectedCategory === 'Aptitude' && !selectedAptitudeTopic) || (selectedCategory === 'Programming' && (!selectedLanguage || !selectedDifficulty));

  // Topic Selection Screen
  return (
    <div className="flex flex-col items-center justify-center pt-10 w-full max-w-md mx-auto">
      <Card className="w-full shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-primary text-center">Choose Your Challenge</CardTitle>
          <CardDescription className="text-center">Select a category and options for your test.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="category-select" className="text-base font-medium">Category</Label>
                <Select
                  value={selectedCategory}
                  onValueChange={(value) => {
                    setSelectedCategory(value as GenerateTestInput['category']);
                    // Reset sub-options when category changes
                    setSelectedAptitudeTopic(undefined);
                    setSelectedLanguage(undefined);
                    setSelectedDifficulty(undefined);
                  }}
                >
                  <SelectTrigger id="category-select" className="w-full text-base py-3 h-auto">
                    <SelectValue placeholder="Select a category..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value} className="text-base py-2">
                         <div className="flex items-center gap-2">
                            <cat.icon className="h-5 w-5" />
                            <span>{cat.label}</span>
                         </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </div>

            {selectedCategory === 'Aptitude' && (
                 <div className="space-y-2 animate-in fade-in">
                    <Label htmlFor="aptitude-topic-select" className="text-base font-medium">Aptitude Topic</Label>
                    <Select value={selectedAptitudeTopic} onValueChange={setSelectedAptitudeTopic}>
                      <SelectTrigger id="aptitude-topic-select" className="w-full text-base py-3 h-auto">
                        <SelectValue placeholder="Select a topic..." />
                      </SelectTrigger>
                      <SelectContent>
                        {APTITUDE_TOPICS.map((topic) => (
                          <SelectItem key={topic.value} value={topic.value} className="text-base py-2">
                            {topic.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                </div>
            )}

            {selectedCategory === 'Programming' && (
                <div className="space-y-4 animate-in fade-in">
                    <div className="space-y-2">
                        <Label htmlFor="language-select" className="text-base font-medium">Language</Label>
                        <Select value={selectedLanguage} onValueChange={value => setSelectedLanguage(value as GenerateTestInput['language'])}>
                          <SelectTrigger id="language-select" className="w-full text-base py-3 h-auto">
                            <SelectValue placeholder="Select a language..." />
                          </SelectTrigger>
                          <SelectContent>
                            {PROGRAMMING_LANGUAGES.map((lang) => (
                              <SelectItem key={lang.value} value={lang.value} className="text-base py-2">
                                {lang.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="difficulty-select" className="text-base font-medium">Difficulty</Label>
                        <Select value={selectedDifficulty} onValueChange={value => setSelectedDifficulty(value as GenerateTestInput['difficulty'])}>
                          <SelectTrigger id="difficulty-select" className="w-full text-base py-3 h-auto">
                            <SelectValue placeholder="Select a difficulty..." />
                          </SelectTrigger>
                          <SelectContent>
                            {PROGRAMMING_DIFFICULTY.map((level) => (
                              <SelectItem key={level.value} value={level.value} className="text-base py-2">
                                {level.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                </div>
            )}


          <Button onClick={handleStartTestClick} disabled={isStartDisabled} className="w-full py-3 text-lg">
            {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <PlayCircle className="mr-2 h-5 w-5" />}
            Start Test
          </Button>
        </CardContent>
      </Card>
      {isClient && (
        <p className="text-sm text-muted-foreground mt-8 text-center">
            Current Streak: {userStats.currentStreak} | Best Streak: {userStats.bestStreak}
        </p>
      )}
    </div>
  );
}
