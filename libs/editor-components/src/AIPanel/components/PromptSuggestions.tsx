import { cssVar } from '@decipad/ui';
import { css } from '@emotion/react';
import { ReactNode } from 'react';

export type AiParaOp = 'replace' | 'below';

export type PromptSuggestion = {
  icon?: ReactNode;
  name: string;
  prompt: string;
  primary: AiParaOp;
};

type PromptSuggestionsProps = {
  prompts: PromptSuggestion[];
  runPrompt: (prompt: PromptSuggestion) => void;
  disabled: boolean;
};

const buttonCss = css({
  display: 'flex',
  gridGap: 5.5,
  background: cssVar('backgroundDefault'),
  padding: '6px 12px 6px 9px',
  borderRadius: 6,
  fontSize: 12,
  '&:hover': {
    background: cssVar('backgroundHeavy'),
  },
  svg: {
    width: 13,
    height: 13,
  },
});

const aiSuggestionsContainerCss = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'start',
  gridGap: 8,
  marginBottom: 8,
  button: {},
});

export const PromptSuggestions = ({
  prompts,
  runPrompt,
  disabled,
}: PromptSuggestionsProps) => {
  return (
    <div css={aiSuggestionsContainerCss} contentEditable={false}>
      {prompts.map((props) => {
        const { icon, name } = props;
        return (
          <button
            css={buttonCss}
            disabled={disabled}
            onClick={() => runPrompt(props)}
            type="button"
          >
            {icon || null}
            {name}
          </button>
        );
      })}
    </div>
  );
};
