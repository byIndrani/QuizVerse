
"use client";

import type React from 'react';
import { type Question } from '@/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import CodeBlock from './CodeBlock';

interface QuestionDisplayProps {
  question: Question;
  userAnswer?: string;
  onOptionSelect: (option: string) => void;
  showFeedback: boolean;
  isSelectionDisabled: boolean;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  userAnswer,
  onOptionSelect,
  showFeedback,
  isSelectionDisabled,
}) => {
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl font-headline text-primary">
          <CodeBlock text={question.problem} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={userAnswer}
          onValueChange={onOptionSelect}
          className="space-y-3"
          aria-label="Choose an answer"
          disabled={isSelectionDisabled}
        >
          {question.options.map((option, index) => {
            const isSelected = userAnswer === option;
            const isCorrect = option === question.correctAnswer;
            let optionStyle = "border-border hover:border-primary";
            let IconComponent = null;

            if (showFeedback) {
              if (isCorrect) {
                optionStyle = "border-green-500 bg-green-50 text-green-700";
                IconComponent = <CheckCircle className="text-green-500" />;
              } else if (isSelected && !isCorrect) {
                optionStyle = "border-red-500 bg-red-50 text-red-700";
                IconComponent = <XCircle className="text-red-500" />;
              } else {
                 optionStyle = "border-border";
              }
            } else if (isSelected) {
              optionStyle = "border-primary ring-2 ring-primary";
            }
            
            return (
              <Label
                key={index}
                htmlFor={`option-${question.id}-${index}`}
                className={cn(
                  "flex items-center space-x-3 p-4 border rounded-lg cursor-pointer transition-all duration-150 ease-in-out",
                  optionStyle,
                  isSelectionDisabled && "cursor-not-allowed opacity-70"
                )}
              >
                <RadioGroupItem
                  value={option}
                  id={`option-${question.id}-${index}`}
                  className="sr-only" 
                  disabled={isSelectionDisabled}
                  aria-labelledby={`option-label-${question.id}-${index}`}
                />
                <span id={`option-label-${question.id}-${index}`} className="flex-grow text-base">{option}</span>
                {IconComponent && <div className="ml-auto">{IconComponent}</div>}
              </Label>
            );
          })}
        </RadioGroup>
      </CardContent>
      {showFeedback && (
        <CardFooter className="flex-col items-start gap-2 pt-4 border-t">
          <div className="flex items-center text-primary font-semibold">
            <Lightbulb className="mr-2 h-5 w-5" />
            Explanation:
          </div>
          <div className="text-sm text-foreground/80">
            <CodeBlock text={question.explanation} className="text-sm" />
          </div>
        </CardFooter>
      )}
    </Card>
  );
};

export default QuestionDisplay;
