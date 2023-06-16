/* eslint decipad/css-prop-named-variable: 0 */
import { Result } from '@decipad/language';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { ComponentProps, FC, ReactNode, useCallback } from 'react';
import { noop } from '@decipad/utils';
import { LiveCode, SegmentButtons, TextAndIconButton } from '../../atoms';
import { CodeResult } from '../../organisms';
import { cssVar, p12Medium } from '../../primitives';
import {
  hideOnPrint,
  integrationBlockStyles,
} from '../../styles/editor-layout';
import { ImportTableRowControls } from '..';

interface IntegrationButton {
  readonly onClick: () => void;
  readonly text: string;
  readonly icon?: ReactNode;
}

type IntegrationBlockProps = {
  readonly children: ReactNode;
  readonly actionButton?: IntegrationButton;
  readonly displayResults: boolean;
  readonly error?: string;
  readonly result?: Result.Result;
  readonly integrationChildren?: ReactNode;
  readonly isFirstRowHeaderRow?: boolean;
  readonly setIsFirstRowHeader?: (isFirstRowHeader: boolean) => void;
} & LiveCodePartialProps &
  SegmentButtonsProps;

type LiveCodePartialProps = Pick<
  ComponentProps<typeof LiveCode>,
  'type' | 'text' | 'meta'
>;

type SegmentButtonsProps = Pick<
  ComponentProps<typeof SegmentButtons>,
  'buttons'
>;

export const IntegrationBlock: FC<IntegrationBlockProps> = ({
  children,
  meta,
  integrationChildren,
  type,
  error,
  text,
  buttons,
  actionButton,
  displayResults,
  result,
  isFirstRowHeaderRow = false,
  setIsFirstRowHeader = noop,
}) => {
  const readOnly = useIsEditorReadOnly();

  const toggleFirstRowIsHeader = useCallback(() => {
    setIsFirstRowHeader(!isFirstRowHeaderRow);
  }, [isFirstRowHeaderRow, setIsFirstRowHeader]);

  return (
    <div css={integrationBlockStyles}>
      <div css={css({ display: 'flex', alignItems: 'center' })}>
        <LiveCode
          meta={meta}
          error={typeof error === 'string' ? new Error(error) : undefined}
          type={type}
          text={text}
        >
          {children}
        </LiveCode>
        <div contentEditable={false}>{integrationChildren}</div>

        <div contentEditable={false} css={controlStyles}>
          {readOnly || !actionButton ? (
            <div css={{ visibility: 'hidden' }} />
          ) : (
            <TextAndIconButton
              text={actionButton.text}
              iconPosition="left"
              onClick={actionButton.onClick}
            >
              {actionButton.icon}
            </TextAndIconButton>
          )}
          <SegmentButtons buttons={buttons} />
        </div>
      </div>

      <div contentEditable={false} css={codeResultStyles}>
        {displayResults && result && (
          <CodeResult
            value={result.value}
            type={result.type}
            isLiveResult
            firstTableRowControls={
              <ImportTableRowControls
                isFirstRow={!isFirstRowHeaderRow}
                toggleFirstRowIsHeader={toggleFirstRowIsHeader}
              />
            }
          />
        )}
      </div>
    </div>
  );
};

const controlStyles = css(p12Medium, hideOnPrint, {
  // Shifts whole div to the right.
  marginLeft: 'auto',
  display: 'flex',
  cursor: 'pointer',
  gap: '6px',
  color: cssVar('normalTextColor'),
});

const codeResultStyles = css({
  display: 'flex',
});
