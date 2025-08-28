
import { Brain } from 'lucide-react';
import type React from 'react';

const QuizVerseLogo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("flex items-center gap-2 text-primary", className)}>
      <Brain size={32} strokeWidth={2.5} />
      <span className="text-2xl font-headline font-semibold">QuizVerse</span>
    </div>
  );
};

// cn utility function if not globally available (it should be via utils)
const cn = (...inputs: (string | undefined | null | false)[]) => inputs.filter(Boolean).join(' ');

export default QuizVerseLogo;
