import {
  Button,
  ErrorMessage,
  Spinner,
  grey100,
  p16Regular,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { RemoteData } from '../hooks';
import { logoLhsOffset } from './AIPanelContainer';

export const AIPanelSuggestion = ({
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
      return (
        <div css={css({ marginLeft: logoLhsOffset })}>
          <Spinner />
        </div>
      );
    }
    case 'not asked': {
      return null;
    }
  }
};
