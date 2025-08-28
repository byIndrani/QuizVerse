
import type React from 'react';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  text: string;
  className?: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ text, className }) => {
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className={cn('text-base', className)}>
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const code = part.substring(3, part.length - 3).trim();
          return (
            <pre key={index} className="bg-gray-900/80 text-white font-code p-4 rounded-md my-4 overflow-x-auto text-sm">
              <code>{code}</code>
            </pre>
          );
        }
        return (
          <span key={index} className="inline-block whitespace-pre-wrap">
            {part}
          </span>
        );
      })}
    </div>
  );
};

export default CodeBlock;
