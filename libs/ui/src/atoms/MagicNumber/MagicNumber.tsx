import { Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { getDefined, noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { switchMap } from 'rxjs';
import { useObservable } from 'rxjs-hooks';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';
import { cssVar } from '../../primitives';
import { Tooltip } from '../Tooltip/Tooltip';

type MagicNumberProps = {
  readonly result?: Result.Result | undefined;
  readonly loadingState?: boolean;
  readOnly?: boolean;
  readonly onClick?: () => void;
  readonly setPointyStyles?: boolean;
  readonly expression?: string;
};

const wrapperStyles = css({
  display: 'inline-flex',
  cursor: 'pointer',
});

const baseCreatorStyles = css({
  color: cssVar('variableHighlightTextColor'),
});

interface ExprRefLinkProps {
  expression: string;
}

const ExprRefLink: FC<ExprRefLinkProps> = ({ expression }) => {
  const computer = useComputer();
  const blockId = useObservable<string | undefined>(
    (input$) =>
      input$.pipe(switchMap((expr) => computer.getBlockId$(getDefined(expr)))),
    expression
  );
  return (
    (blockId && <a href={`#${blockId}`}>Go to definition &rarr;</a>) || null
  );
};

interface ResultResultProps {
  children?: ReactNode;
  expression?: string;
}

const IntrospectMagicNumber: FC<ResultResultProps> = ({
  expression,
  children,
}) => {
  return (
    <Tooltip trigger={<span>{children}</span>}>
      {expression?.startsWith('exprRef_') ? (
        <ExprRefLink expression={expression} />
      ) : (
        <span>
          expression: <pre>{expression}</pre>
        </span>
      )}
    </Tooltip>
  );
};

export const MagicNumber = ({
  result,
  loadingState = false,
  readOnly = false,
  onClick = noop,
  expression,
}: MagicNumberProps): ReturnType<React.FC> => {
  const hasResult = !!result && !loadingState;
  return (
    <span
      onClick={onClick}
      css={[wrapperStyles, !readOnly && baseCreatorStyles]}
    >
      <span
        title={result ? result.value?.toString() : 'Loading'}
        contentEditable={false}
      >
        <IntrospectMagicNumber expression={expression}>
          {hasResult ? (
            <CodeResult tooltip={false} variant="inline" {...result} />
          ) : (
            <span
              css={css({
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
