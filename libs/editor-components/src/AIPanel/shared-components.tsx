import {
  Button,
  ErrorMessage,
  InputField,
  Spinner,
  grey100,
  grey200,
  grey500,
  p13Medium,
  p16Regular,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { Close, Sparkles } from 'libs/ui/src/icons';
import { ReactNode } from 'react';
import { RemoteData } from './hooks';

export const logoLhsOffset = 26;

const container = css({
  border: `solid 1px ${grey200.rgb}`,
  padding: 16,
  borderRadius: 10,
  boxShadow: `0px 2px 24px -4px rgba(36, 36, 41, 0.06)`,
  marginBottom: 16,
});

export const Container = ({
  children,
  toggle,
}: {
  children: ReactNode;
  toggle: () => void;
}) => {
  return (
    <div css={container}>
      <button
        onClick={toggle}
        css={css({
          width: 16,
          float: 'right',
          marginTop: -6,
        })}
      >
        <Close />
      </button>
      {children}
    </div>
  );
};
export const Suggestion = ({
  completionRd,
  useSuggestion,
  regenerate,
}: {
  completionRd: RemoteData<{ completion: string }>;
  useSuggestion: (s: string) => void;
  regenerate?: () => void;
}) => {
  switch (completionRd.status) {
    case 'success': {
      return (
        <div contentEditable={false} css={css({ marginLeft: logoLhsOffset })}>
          <div
            css={css({
              ...p16Regular,
              background: grey100.rgb,
              borderRadius: 5,
              marginBottom: 8,
              padding: 8,
            })}
          >
            {completionRd.result.completion}
          </div>
          <div
            css={css({
              display: 'flex',
              gridGap: 8,
              button: {
                flex: 'none',
                background: grey100.rgb,
              },
            })}
          >
            <Button
              onClick={() => {
                useSuggestion(completionRd.result.completion);
              }}
              size="extraExtraSlim"
            >
              Use this
            </Button>
            {regenerate && (
              <Button size="extraExtraSlim" onClick={regenerate}>
                Regenerate
              </Button>
            )}
          </div>
        </div>
      );
    }
    case 'error': {
      return <ErrorMessage error={completionRd.error} />;
    }
    case 'loading': {
      return <Loading />;
    }
    case 'not asked': {
      return null;
    }
  }
};

export const Title = ({ children }: { children: string }) => {
  return (
    <div
      css={css({
        ...p13Medium,
        display: 'flex',
        gridGap: 6,
        alignItems: 'flex-end',
      })}
    >
      <div
        css={css({
          width: 20,
          height: 20,
          background: grey200.rgb,
          display: 'flex',
          justifyContent: 'center',
          borderRadius: 4,
          svg: {
            width: 16,
            fill: grey500.rgb,
            stroke: grey500.rgb,
          },
        })}
      >
        <Sparkles />
      </div>
      {children}
    </div>
  );
};

export const Form = ({
  handleSubmit,
  prompt,
  setPrompt,
  disabled,
  placeholder,
}: {
  placeholder?: string;
  handleSubmit: () => void;
  prompt: string;
  setPrompt: (s: string) => void;
  disabled: boolean;
}) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      css={css({ marginBottom: 16, marginLeft: logoLhsOffset })}
      contentEditable={false}
    >
      <fieldset disabled={disabled}>
        <InputField
          type="text"
          placeholder={placeholder}
          value={prompt}
          onChange={(s) => setPrompt(s)}
          autoFocus
        />
      </fieldset>
    </form>
  );
};

export const Loading = () => {
  return (
    <div css={css({ marginLeft: logoLhsOffset })}>
      <Spinner />
    </div>
  );
};
