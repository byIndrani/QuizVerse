
"use client";

import type React from 'react';
import Link from 'next/link';
import { type Question, type UserAnswer, type TestSession } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle, XCircle, Lightbulb, BarChart3, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import CodeBlock from './CodeBlock';

interface TestResultsProps {
  testSession: TestSession;
  onStartNewTestSetup?: () => void;
}

const TestResults: React.FC<TestResultsProps> = ({ testSession, onStartNewTestSetup }) => {
  const { questions, userAnswers, score, category, topic, language, difficulty } = testSession;
  
  let title = `Today's ${category} Test Completed!`;
  let topicDisplay = "";
  if (category === 'Aptitude' && topic) {
    topicDisplay = ` on ${topic}`;
  } else if (category === 'Programming' && language && difficulty) {
    topicDisplay = ` on ${language} (${difficulty})`;
  }
  title = `Test Results${topicDisplay}`;


  return (
    <Card className="w-full max-w-3xl mx-auto shadow-xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline text-primary">
          {title}
        </CardTitle>
        <CardDescription className="text-lg">
          Your Score: <span className="font-bold text-accent">{score.toFixed(0)}%</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <h3 className="text-xl font-semibold mb-4 text-center">Detailed Review</h3>
        <Accordion type="single" collapsible className="w-full">
          {questions.map((question, index) => {
            const userAnswer = userAnswers.find(ua => ua.questionId === question.id);
            const isCorrect = userAnswer?.isCorrect ?? false;
            
            const questionText = question.problem.replace(/```[\s\S]*?```/g, '[Code Snippet]').trim();

            return (
              <AccordionItem value={`item-${index}`} key={question.id}>
                <AccordionTrigger className={cn(
                  "text-base hover:no-underline text-left",
                  isCorrect ? "text-green-600" : "text-red-600"
                )}>
                  <div className="flex items-start">
                    {isCorrect ? <CheckCircle className="mr-2 h-5 w-5 mt-1 flex-shrink-0" /> : <XCircle className="mr-2 h-5 w-5 mt-1 flex-shrink-0" />}
                    <span className="flex-1">Question {index + 1}: {questionText.length > 60 ? questionText.substring(0,57) + "..." : questionText}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-3 p-4 bg-muted/30 rounded-md">
                   <div className="font-medium">
                      <strong>Question:</strong>
                      <CodeBlock text={question.problem} />
                   </div>
                  <p className="font-medium"><strong>Your Answer:</strong> {userAnswer?.selectedAnswer || "Not answered"}</p>
                  {!isCorrect && <p className="text-green-700 font-medium"><strong>Correct Answer:</strong> {question.correctAnswer}</p>}
                   <div className="flex items-start text-primary/80 mt-2">
                      <Lightbulb className="mr-2 h-5 w-5 flex-shrink-0 mt-1" />
                      <div>
                        <strong>Explanation:</strong>
                        <CodeBlock text={question.explanation} />
                      </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-center gap-4 pt-6 border-t">
        {onStartNewTestSetup && (
           <Button variant="outline" onClick={onStartNewTestSetup}>
            <PlayCircle className="mr-2 h-4 w-4" /> Start a Different Test
          </Button>
        )}
        <Button variant="secondary" asChild>
          <Link href="/stats">
            <span className="inline-flex items-center">
              <BarChart3 className="mr-2 h-4 w-4" /> View Stats
            </span>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TestResults;
