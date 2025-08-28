
"use client";
import type React from 'react';
import { Progress } from "@/components/ui/progress";

interface TestProgressProps {
  current: number;
  total: number;
}

const TestProgress: React.FC<TestProgressProps> = ({ current, total }) => {
  const progressPercentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="w-full max-w-2xl mx-auto my-4">
      <div className="flex justify-between mb-1 text-sm font-medium text-muted-foreground">
        <span>Question {Math.min(current + 1, total)} of {total}</span>
        <span>{Math.round(progressPercentage)}%</span>
      </div>
      <Progress value={progressPercentage} aria-label={`Test progress: ${current + 1} of ${total} questions completed`} />
    </div>
  );
};

export default TestProgress;
