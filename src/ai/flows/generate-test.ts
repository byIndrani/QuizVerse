'use server';
/**
 * @fileOverview Generates a quiz based on a selected category (Aptitude or Programming).
 *
 * - generateTest - A function that generates a test.
 * - GenerateTestInput - The input type for the generateTest function.
 * - GenerateTestOutput - The return type for the generateTest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AptitudeQuestionSchema = z.object({
  problem: z.string().describe('The aptitude problem text. If the question involves a code snippet, it must be included here, wrapped in markdown-style triple backticks (```).'),
  options: z.array(z.string()).length(4).describe('An array of exactly 4 distinct multiple-choice options. One of these must be the correct answer.'),
  correctAnswer: z.string().describe('The correct answer string, which must be one of the strings provided in the "options" array.'),
  explanation: z.string().describe('A clear explanation of why the "correctAnswer" is correct. This explanation MUST include the "correctAnswer" itself and the detailed steps or reasoning involved in solving the problem. Any code in the explanation should be wrapped in markdown-style triple backticks (```).'),
});

const GenerateTestOutputSchema = z.object({
  questions: z.array(AptitudeQuestionSchema).describe('An array of generated questions.'),
});
export type GenerateTestOutput = z.infer<typeof GenerateTestOutputSchema>;


const GenerateTestInputSchema = z.object({
    numberOfQuestions: z.number().min(1).max(20).describe('The number of questions for the test (1-20).'),
    category: z.enum(['Aptitude', 'Programming']).describe('The category of the test.'),
    topic: z.string().optional().describe('An optional topic for the aptitude test (e.g., "Quantitative Reasoning", "Logical Reasoning").'),
    language: z.enum(['Python', 'Java', 'C', 'C++', 'JavaScript', 'Pseudocode', 'General']).optional().describe('The programming language for the test.'),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().describe('The difficulty level for the programming test.'),
});
export type GenerateTestInput = z.infer<typeof GenerateTestInputSchema>;


export async function generateTest(
  input: GenerateTestInput
): Promise<GenerateTestOutput> {
  return generateTestFlow(input);
}

const generateTestPrompt = ai.definePrompt({
  name: 'generateTestPrompt',
  input: { schema: GenerateTestInputSchema },
  output: { schema: GenerateTestOutputSchema },
  prompt: `You are an AI assistant tasked with creating a {{category}} test.
Generate exactly {{{numberOfQuestions}}} unique questions.

For each question, provide:
1.  "problem": The question text. For programming questions, this MUST include a relevant code snippet wrapped in markdown-style triple backticks (\`\`\`).
2.  "options": An array of exactly 4 distinct multiple-choice options. One of these options must be the correct answer. Ensure the options are plausible and relevant to the question.
3.  "correctAnswer": The text of the correct option from the "options" array. This value must exactly match one of the strings in the "options" array.
4.  "explanation": A clear explanation of why the "correctAnswer" is correct, including any relevant code snippets or step-by-step reasoning. Any code within the explanation must also be wrapped in triple backticks.

The "correctAnswer" string must be one of the strings present in the "options" array.
Do not repeat questions. Each problem statement should be distinct.

{{#if topic}}
  The category for these questions is 'Aptitude'.
  {{#if isGeneralTopic}}
    The questions should cover a general mix of aptitude skills, including quantitative reasoning, logical reasoning, and verbal ability.
  {{else}}
    The questions should primarily focus on the topic of '{{{topic}}}'.
  {{/if}}
{{/if}}

{{#if language}}
  The category for these questions is 'Programming'.
  {{#if isGeneralLanguage}}
    The questions should be about general programming concepts, algorithms, data structures, or software development principles that are not specific to a single language. They may include pseudocode. The code snippet must be wrapped in triple backticks.
  {{else if isPseudocode}}
    The questions MUST contain a code snippet written in language-agnostic pseudocode, wrapped in triple backticks. The user will be asked to analyze, interpret, or debug this snippet.
  {{else}}
    The questions must be about the programming language '{{{language}}}' and include a code snippet in that language, wrapped in triple backticks.
  {{/if}}
  
  The difficulty level should be '{{{difficulty}}}'.

  - For 'Easy' questions, focus on basic syntax, data types, and fundamental concepts.
  - For 'Medium' questions, cover topics like object-oriented principles, standard library functions, and common algorithms.
  - For 'Hard' questions, delve into advanced topics, language-specific nuances, performance considerations, and complex problem-solving.
{{/if}}

Output the result as a single JSON object that strictly matches the provided output schema.
`,
});

const generateTestFlow = ai.defineFlow(
  {
    name: 'generateTestFlow',
    inputSchema: GenerateTestInputSchema,
    outputSchema: GenerateTestOutputSchema,
  },
  async (input) => {
    // Add boolean flags to the input for simpler Handlebars logic, avoiding custom helpers.
    const augmentedInput = {
      ...input,
      isGeneralTopic: input.topic === 'General',
      isGeneralLanguage: input.language === 'General',
      isPseudocode: input.language === 'Pseudocode',
    };
    
    const { output } = await generateTestPrompt(augmentedInput);
    if (!output || !output.questions || output.questions.length === 0) {
      console.error('AI failed to generate questions or returned an empty set.');
      throw new Error('Failed to generate test questions from AI.');
    }
    if (output.questions.length !== input.numberOfQuestions) {
        console.warn(`AI generated ${output.questions.length} questions, but ${input.numberOfQuestions} were requested. Using the generated set.`);
    }
    // Validate that each question has 4 options and correctAnswer is one of them
    output.questions.forEach(q => {
      if (q.options.length !== 4) {
        throw new Error(`AI generated a question with ${q.options.length} options instead of 4. Problem: ${q.problem}`);
      }
      if (!q.options.includes(q.correctAnswer)) {
        throw new Error(`AI generated a question where correctAnswer ("${q.correctAnswer}") is not in options list [${q.options.join(', ')}]. Problem: ${q.problem}`);
      }
    });
    return output;
  }
);
