import { cn } from '@decipad/ui';
import { Card } from 'libs/ui/src/ui/card';
import { Button } from 'libs/ui/src/ui/button';
import { ChatMessageContent } from 'libs/ui/src/ui/chat-message';
import {
  Check,
  SquareCheckBigIcon,
  CircleCheckBigIcon,
  Square,
  Circle,
} from 'lucide-react';
import { useState, useEffect } from 'react';

export function MultipleQuestionsUI({
  questions,
  toolCallId,
  addToolResult,
  readOnly = false,
  result,
}: {
  questions: Array<{
    id: string;
    question: string;
    options: Array<string>;
    allowMultiple?: boolean;
    allowCustom?: boolean;
  }>;
  toolCallId: string;
  addToolResult: (params: { toolCallId: string; result: any }) => void;
  readOnly?: boolean;
  result?: any;
}) {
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
    allowMultiple?: boolean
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

      return {
        ...prev,
        [questionId]: {
          ...prev[questionId],
          selectedOptions: newSelections,
        },
      };
    });
  };

  const handleCustomAnswerChange = (questionId: string, value: string) => {
    if (readOnly) return;

    setResponses((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        customAnswer: value,
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const results = questions.map((question) => ({
      id: question.id,
      selectedOptions: responses[question.id]?.selectedOptions || [],
      customAnswer:
        question.allowCustom && (responses[question.id]?.customAnswer ?? true), // set default to true when not provided
    }));

    addToolResult({
      toolCallId,
      result: results,
    });
  };

  return (
    <Card
      className={cn(
        'flex flex-col gap-4 p-4 mb-2 rounded-md',
        readOnly ? 'bg-gray-50/50 border-gray-100' : 'bg-gray-50'
      )}
    >
      <form onSubmit={handleSubmit}>
        {questions.map((question) => (
          <div key={question.id} className="flex flex-col gap-2">
            <div className={cn('font-medium', readOnly && 'text-sm')}>
              <ChatMessageContent content={question.question} />
            </div>
            <div className="flex flex-col gap-1">
              {readOnly ? (
                // In read-only mode, only show selected options
                responses[question.id]?.selectedOptions?.length > 0 ? (
                  question.options
                    .filter((option) =>
                      responses[question.id]?.selectedOptions?.includes(option)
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
                ) : (
                  <div className="text-sm text-muted-foreground italic px-3 py-2">
                    No option selected
                  </div>
                )
              ) : (
                // In interactive mode, show all options
                question.options.map((option) => (
                  <Button
                    key={option}
                    variant={
                      responses[question.id]?.selectedOptions?.includes(option)
                        ? 'default'
                        : 'outline'
                    }
                    className="justify-start text-left"
                    onClick={(e) => {
                      e.preventDefault();
                      handleOptionToggle(
                        question.id,
                        option,
                        question.allowMultiple
                      );
                    }}
                  >
                    {responses[question.id]?.selectedOptions?.includes(
                      option
                    ) ? (
                      question.allowMultiple ? (
                        <SquareCheckBigIcon className="size-3 min-w-3 mr-0" />
                      ) : (
                        <CircleCheckBigIcon className="size-3 min-w-3 mr-0" />
                      )
                    ) : question.allowMultiple ? (
                      <Square className="size-3 min-w-3 mr-0" />
                    ) : (
                      <Circle className="size-3 min-w-3 mr-0" />
                    )}
                    {option}
                  </Button>
                ))
              )}
            </div>
            {question.allowCustom && (
              <div className="mt-2">
                {readOnly && responses[question.id]?.customAnswer ? (
                  <div className="text-sm text-foreground p-2 border border-gray-200 bg-gray-100 rounded-md">
                    {responses[question.id]?.customAnswer}
                  </div>
                ) : !readOnly ? (
                  <input
                    type="text"
                    className="w-full p-2 border rounded-md"
                    placeholder="Other (please specify)"
                    value={responses[question.id]?.customAnswer || ''}
                    onChange={(e) =>
                      handleCustomAnswerChange(question.id, e.target.value)
                    }
                    disabled={readOnly}
                  />
                ) : null}
              </div>
            )}
          </div>
        ))}
        {!readOnly && (
          <div className="flex justify-end gap-2 mt-2">
            <Button type="submit">Submit</Button>
          </div>
        )}
      </form>
    </Card>
  );
}
