
"use client";
import type React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, CheckSquare, Eye, X } from 'lucide-react';

interface DailyTestControlsProps {
  onNextOrFinish: () => void;
  onRevealAnswer: () => void;
  onCancelTest: () => void;
  isLastQuestion: boolean;
  revealDisabled: boolean;
  nextDisabled: boolean;
  questionAnswered: boolean;
}

const DailyTestControls: React.FC<DailyTestControlsProps> = ({
  onNextOrFinish,
  onRevealAnswer,
  onCancelTest,
  isLastQuestion,
  revealDisabled,
  nextDisabled,
  questionAnswered
}) => {
  return (
    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8 w-full max-w-2xl mx-auto">
       <Button
        onClick={onCancelTest}
        variant="destructive"
        className="w-full sm:w-auto order-3 sm:order-1"
        aria-label="Cancel the current test"
      >
        <X className="mr-2 h-4 w-4" />
        Cancel Test
      </Button>
      <div className="flex flex-col sm:flex-row justify-center items-center gap-4 w-full sm:w-auto order-1 sm:order-2">
        {!questionAnswered && (
          <Button
            onClick={onRevealAnswer}
            disabled={revealDisabled}
            variant="outline"
            className="w-full sm:w-auto"
            aria-label="Reveal answer for current question"
          >
            <Eye className="mr-2 h-4 w-4" />
            Reveal Answer
          </Button>
        )}
        <Button
          onClick={onNextOrFinish}
          disabled={nextDisabled}
          variant="secondary"
          className="w-full sm:w-auto"
          aria-label={isLastQuestion ? "Finish Test" : "Next Question"}
        >
          {isLastQuestion ? (
            <>
              Finish Test <CheckSquare className="ml-2 h-4 w-4" />
            </>
          ) : (
            <>
              Next Question <ChevronRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default DailyTestControls;
