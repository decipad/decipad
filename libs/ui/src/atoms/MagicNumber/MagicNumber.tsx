import { Result } from '@decipad/computer';
import { AnyElement } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, MouseEvent, ReactNode, useCallback } from 'react';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';
import { cssVar } from '../../primitives';
import { useEventNoEffect } from '../../utils/useEventNoEffect';
import { Tooltip } from '../Tooltip/Tooltip';

type MagicNumberProps = {
  readonly tempId?: string;
  readonly result?: Result.Result | undefined;
  readonly loadingState?: boolean;
  readOnly?: boolean;
  readonly onClick?: () => void;
  readonly setPointyStyles?: boolean;
  readonly expression?: string;
  readonly element?: AnyElement;
};

const wrapperStyles = css({
  display: 'inline-flex',
  cursor: 'pointer',
});

const highlightStyles = css({
  color: cssVar('magicNumberTextColor'),
  display: 'inline-block',
  borderBottom: `1px dashed ${cssVar('magicNumberTextColor')}`,
});

interface ExprRefLinkProps {
  expression: string;
}

const ExprRefLink: FC<ExprRefLinkProps> = ({ expression }) => {
  const computer = useComputer();
  const blockId = computer.getVarBlockId$.use(expression);

  const onClick = useCallback(
    (ev: MouseEvent) => {
      if (typeof blockId === 'string') {
        const el = document.getElementById(blockId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus();
        ev.preventDefault();
        ev.stopPropagation();
      }
    },
    [blockId]
  );

  return (
    (blockId && (
      <a href={`#${blockId}`} onClick={onClick}>
        Go to definition &rarr;
      </a>
    )) ||
    null
  );
};

interface ResultResultProps {
  children?: ReactNode;
  readOnly: boolean;
  expression?: string;
}

const IntrospectMagicNumber: FC<ResultResultProps> = ({
  expression,
  readOnly,
  children,
}) => {
  if (expression?.startsWith('exprRef_')) {
    return <span>{children}</span>;
  }

  return (
    <Tooltip trigger={<span>{children}</span>}>
      {expression?.startsWith('exprRef_') && !readOnly ? (
        <ExprRefLink expression={expression} />
      ) : readOnly ? (
        `Live Result`
      ) : (
        <span>
          Formula: <pre>{expression}</pre>
        </span>
      )}
    </Tooltip>
  );
};

export const MagicNumber = ({
  tempId,
  result,
  loadingState = false,
  readOnly = false,
  onClick = noop,
  expression,
  element,
}: MagicNumberProps): ReturnType<React.FC> => {
  const hasResult = !!result && !loadingState;

  return (
    <span
      onClick={useEventNoEffect(onClick)}
      css={[wrapperStyles]}
      data-number-id={tempId}
      data-testid="magic-number"
    >
      <span
        title={result ? result.value?.toString() : 'Loading'}
        contentEditable={false}
      >
        <IntrospectMagicNumber expression={expression} readOnly={readOnly}>
          {hasResult ? (
            <span
              css={
                readOnly
                  ? css([
                      highlightStyles,
                      {
                        borderRadius: 6,
                        color: cssVar('magicNumberTextColor'),
                        border: '1px solid hsla(0, 0%, 0%, 0.1)',
                        backgroundColor: cssVar('backgroundColor'),
                        filter: 'drop-shadow(0px 2px 0px rgba(0, 0, 0, 0.1))',
                        padding: 2,
                        '@media print': {
                          backgroundColor: 'unset',
                          color: 'unset',
                          borderBottom: 'unset',
                          padding: 0,
                        },
                      },
                    ])
                  : highlightStyles
              }
            >
              <CodeResult
                tooltip={false}
                variant="inline"
                {...result}
                element={element}
              />
            </span>
          ) : (
            <span
              css={css({
                paddingTop: '3px',
                minHeight: '19px',
                display: 'inline-block',
                margin: 'auto',
                '> svg': { height: '16px', display: 'block', margin: '0 auto' },
              })}
            >
              <Loading />
            </span>
          )}
        </IntrospectMagicNumber>
      </span>
    </span>
  );
};
