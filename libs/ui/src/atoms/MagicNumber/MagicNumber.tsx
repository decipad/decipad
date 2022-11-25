import { Result } from '@decipad/computer';
import { useComputer, useEditorBubblesContext } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import {
  FC,
  MouseEvent,
  ReactNode,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import { nanoid } from 'nanoid';
import { Loading } from '../../icons';
import { CodeResult } from '../../organisms';
import { cssVar } from '../../primitives';
import { Tooltip } from '../Tooltip/Tooltip';
import { useMouseEventNoEffect } from '../../utils/useMouseEventNoEffect';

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

const highlightStyles = css({
  color: cssVar('magicNumberTextColor'),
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
  result,
  loadingState = false,
  readOnly = false,
  onClick = noop,
  expression,
}: MagicNumberProps): ReturnType<React.FC> => {
  const computer = useComputer();
  const hasResult = !!result && !loadingState;

  const numberTempId = useRef(`m:${nanoid()}`).current;

  const shadow = useShadowCodeLine(numberTempId);

  return (
    <span
      onClick={useMouseEventNoEffect(() => {
        if (!expression) return onClick();

        const blockId = computer.getVarBlockId(expression.trim());
        if (!blockId) return onClick();

        shadow.editSource(blockId);
      })}
      css={[wrapperStyles]}
      ref={shadow.numberRef}
      data-number-id={numberTempId}
    >
      <span
        title={result ? result.value?.toString() : 'Loading'}
        contentEditable={false}
      >
        <IntrospectMagicNumber expression={expression} readOnly={readOnly}>
          {hasResult ? (
            <span css={!readOnly && highlightStyles}>
              <CodeResult tooltip={false} variant="inline" {...result} />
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
      {shadow.portal}
    </span>
  );
};

const useShadowCodeLine = (elementId: string) => {
  const numberRef = useRef<HTMLSpanElement>(null);
  const portalRef = useRef<HTMLSpanElement>(null);

  const { setPortal, openEditor, editing } = useEditorBubblesContext();

  const isEditing = elementId === editing?.numberId;

  const editSource = useCallback(
    (calcId: string) => {
      if (isEditing) return;

      openEditor({
        codeLineId: calcId,
        numberId: elementId,
      });
    },
    [isEditing, openEditor, elementId]
  );

  useEffect(() => {
    if (!isEditing) return;

    if (portalRef.current) {
      const number = numberRef.current || { offsetTop: 0, offsetHeight: 0 };

      setPortal({
        element: portalRef.current,
        offsetY: number.offsetTop + number.offsetHeight,
      });
    }
  }, [isEditing, setPortal, portalRef]);

  const portal = (
    <span
      ref={portalRef}
      css={{ display: isEditing ? undefined : 'none' }}
      contentEditable={true}
    />
  );

  return { portal, editSource, numberRef };
};
