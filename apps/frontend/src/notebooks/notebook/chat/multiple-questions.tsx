import { cn } from '@decipad/ui';
import { Card } from 'libs/ui/src/ui/card';
import { Button } from 'libs/ui/src/ui/button';
import { ChatMessageContent } from 'libs/ui/src/ui/chat-message';
import { Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Checkbox } from 'libs/ui/src/ui/checkbox';
import { RadioGroup, RadioGroupItem } from 'libs/ui/src/ui/radio-group';
import { motion } from 'framer-motion';

type MultipleQuestionsUIProps = {
  questions: Array<{
    id: string;
    question: string;
    options: Array<string>;
    allowMultiple?: boolean;
  }>;
  toolCallId: string;
  onSubmit: (params: { toolCallId: string; result: any }) => void;
  onFormChange: (toolCallId: string, result: any) => void;
  readOnly?: boolean;
  result?: any;
};

export function MultipleQuestionsUI({
  questions,
  toolCallId,
  onSubmit,
  readOnly = false,
  result,
  onFormChange,
}: MultipleQuestionsUIProps) {
  // Create state for tracking all question responses
  const [responses, setResponses] = useState<{
    [questionId: string]: {
      selectedOptions: string[];
      customAnswer?: string;
    };
  }>({});

  // Initialize responses
  useEffect(() => {
    if (readOnly && result) {
      // If in readonly mode with results, use the provided results
      if (Array.isArray(result) && result.length > 0) {
        const resultResponses = result.reduce((acc: any, item: any) => {
          if (item && item.id) {
            acc[item.id] = {
              selectedOptions: item.selectedOptions || [],
              customAnswer: item.customAnswer || '',
            };
          }
          return acc;
        }, {});
        setResponses(resultResponses);
      } else {
        // If results are empty, initialize with empty responses
        const initialResponses = questions.reduce((acc, question) => {
          acc[question.id] = {
            selectedOptions: [],
            customAnswer: '',
          };
          return acc;
        }, {} as any);

        setResponses(initialResponses);
      }
    } else {
      // Otherwise initialize empty responses
      const initialResponses = questions.reduce((acc, question) => {
        acc[question.id] = {
          selectedOptions: [],
          customAnswer: '',
        };
        return acc;
      }, {} as any);

      setResponses(initialResponses);
    }
  }, [questions, readOnly, result]);

  const handleOptionToggle = (
    questionId: string,
    option: string,
    allowMultiple: boolean = true
  ) => {
    if (readOnly) return;

    setResponses((prev) => {
      const currentSelections = prev[questionId]?.selectedOptions || [];
      let newSelections: string[];

      if (allowMultiple) {
        newSelections = currentSelections.includes(option)
          ? currentSelections.filter((v) => v !== option)
          : [...currentSelections, option];
      } else {
        newSelections = [option];
      }

      const newResponses = {
        ...prev,
        [questionId]: {
          ...prev[questionId],
          selectedOptions: newSelections,
        },
      };

      // Call onFormChange with the updated responses
      const results = questions.map((question) => ({
        id: question.id,
        selectedOptions: responses[question.id]?.selectedOptions || [],
        customAnswer: responses[question.id]?.customAnswer,
      }));

      // Call onFormChange with the updated responses
      onFormChange(toolCallId, results);

      return newResponses;
    });
  };

  const handleCustomAnswerChange = (questionId: string, value: string) => {
    if (readOnly) return;

    setResponses((prev) => {
      const newResponses = {
        ...prev,
        [questionId]: {
          ...prev[questionId],
          customAnswer: value,
        },
      };

      const results = questions.map((question) => ({
        id: question.id,
        selectedOptions: responses[question.id]?.selectedOptions || [],
        customAnswer: responses[question.id]?.customAnswer,
      }));

      // Call onFormChange with the updated responses
      onFormChange(toolCallId, results);

      return newResponses;
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const results = questions.map((question) => ({
      id: question.id,
      selectedOptions: responses[question.id]?.selectedOptions || [],
      customAnswer: responses[question.id]?.customAnswer,
    }));

    onSubmit({
      toolCallId,
      result: results,
    });
  };

  // Add a helper to check if all questions are answered
  const allAnswered = questions.every((question) => {
    const response = responses[question.id];
    if (!response) return false;
    // If custom answer is allowed, either an option or custom answer must be filled
    if (response.customAnswer) {
      return (
        (response.selectedOptions && response.selectedOptions.length > 0) ||
        (response.customAnswer && response.customAnswer.trim() !== '')
      );
    }
    // Otherwise, at least one option must be selected
    return response.selectedOptions && response.selectedOptions.length > 0;
  });

  return (
    <Card
      className={cn(
        'flex flex-col gap-6 p-4 mb-2 rounded-md',
        readOnly ? 'bg-gray-50/50 border-gray-100' : 'bg-gray-50'
      )}
      asChild
    >
      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (
            e.key === 'Enter' &&
            !e.shiftKey &&
            !readOnly &&
            allAnswered &&
            (e.target as HTMLElement).tagName !== 'TEXTAREA'
          ) {
            // Only submit if all are answered and not in textarea
            handleSubmit(e as any);
          } else if (e.key === 'Enter' && !allAnswered) {
            e.preventDefault();
          }
        }}
      >
        {questions.map((question) => {
          const optionCount = question.options.length;
          const totalOptionChars = question.options.reduce(
            (acc, opt) => acc + opt.length,
            0
          );
          const useHorizontal = optionCount > 0 && totalOptionChars <= 32;

          const { allowMultiple } = question;

          return (
            <div key={question.id} className="flex flex-col gap-2 items-start">
              <div className={cn('font-medium', readOnly && 'text-sm')}>
                <ChatMessageContent content={question.question} />
              </div>
              <div className="flex flex-col gap-2">
                {readOnly ? (
                  // In read-only mode, only show selected options
                  responses[question.id]?.selectedOptions?.length > 0 ? (
                    question.options
                      .filter((option) =>
                        responses[question.id]?.selectedOptions?.includes(
                          option
                        )
                      )
                      .map((option) => (
                        <div
                          key={option}
                          className="flex items-center gap-2 text-sm py-1"
                        >
                          <div className="size-5 bg-primary rounded-full flex items-center justify-center">
                            <Check className="size-3 min-w-3" />
                          </div>
                          {option}
                        </div>
                      ))
                  ) : responses[question.id]?.selectedOptions?.length > 0 ? (
                    <div className="text-sm text-muted-foreground italic px-3 py-2">
                      No option selected
                    </div>
                  ) : null
                ) : allowMultiple ? (
                  // Multiple select: use Checkbox
                  question.options.map((option) => (
                    <label
                      key={option}
                      style={{ opacity: readOnly ? 0.5 : 1 }}
                      className={cn(
                        'flex items-center gap-2 cursor-pointer pl-2 pr-4 py-1.5 rounded-md transition-colors',
                        responses[question.id]?.selectedOptions?.includes(
                          option
                        )
                          ? 'bg-primary/40 text-primary-foreground'
                          : 'bg-white hover:bg-primary/20 shadow-xs'
                      )}
                    >
                      <Checkbox
                        checked={responses[
                          question.id
                        ]?.selectedOptions?.includes(option)}
                        onCheckedChange={() =>
                          handleOptionToggle(question.id, option, true)
                        }
                        disabled={readOnly}
                      />
                      {option}
                    </label>
                  ))
                ) : (
                  // Single select: use RadioGroup
                  <RadioGroup
                    value={responses[question.id]?.selectedOptions[0] || ''}
                    onValueChange={(value) =>
                      handleOptionToggle(question.id, value, false)
                    }
                    disabled={readOnly}
                    className={cn(
                      'gap-1',
                      useHorizontal ? 'flex flex-row' : 'flex flex-col'
                    )}
                  >
                    {question.options.map((option) => (
                      <label
                        key={option}
                        className={cn(
                          'flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-md cursor-pointer',
                          responses[question.id]?.selectedOptions?.includes(
                            option
                          )
                            ? 'bg-primary/40 text-primary-foreground'
                            : 'bg-white hover:bg-primary/20 shadow-xs'
                        )}
                      >
                        <RadioGroupItem value={option} />
                        {option}
                      </label>
                    ))}
                  </RadioGroup>
                )}
              </div>

              <div className="mt-2 w-full">
                {readOnly && responses[question.id]?.customAnswer ? (
                  <div className="text-sm text-foreground p-2 border border-gray-200 bg-gray-100 rounded-md">
                    {responses[question.id]?.customAnswer}
                  </div>
                ) : !readOnly ? (
                  <motion.input
                    type="text"
                    layout
                    initial={{ width: 180 }}
                    whileFocus={{ width: '100%' }}
                    className="bg-white/40 focus:bg-white w-auto w-12 p-2 px-3 border rounded-md min-w-[180px]"
                    placeholder="Other (please specify)"
                    value={responses[question.id]?.customAnswer || ''}
                    onChange={(e) => {
                      return handleCustomAnswerChange(
                        question.id,
                        e.target.value
                      );
                    }}
                    disabled={readOnly}
                  />
                ) : null}
              </div>
            </div>
          );
        })}

        {!readOnly && (
          <div className="flex justify-end gap-2 mt-2">
            <Button type="submit" disabled={!allAnswered}>
              Save
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}
