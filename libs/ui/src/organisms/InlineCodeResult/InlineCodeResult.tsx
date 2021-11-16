import { css } from '@emotion/react';
import { AST, InBlockResult } from '@decipad/language';
import { cssVar, p12Regular, setCssVar } from '../../primitives';
import { CodeResult } from '..';

const styles = css(p12Regular, {
  ...setCssVar('normalTextColor', cssVar('weakTextColor')),

  lineHeight: '125%',
  justifySelf: 'end',
  padding: '8.5px 0',

  // Truncates text
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  maxWidth: '100%', // guarantees cell contents don't bleed.
});

function getRowStyles(
  startRow: number | undefined,
  endRow: number | undefined
) {
  if (startRow == null && endRow == null) {
    return null;
  }
  return css({
    gridRow: `${startRow} / ${endRow}`,
  });
}

interface InlineCodeResultProps {
  readonly statement: AST.Statement | null;
  readonly value: InBlockResult['value'];
  readonly type: InBlockResult['valueType'];
}

export const InlineCodeResult = ({
  statement,
  value,
  type,
}: InlineCodeResultProps): ReturnType<React.FC> => {
  if (statement == null) {
    return <Empty />;
  }

  if (isLiteralValueOrAssignment(statement)) {
    return <Empty />;
  }

  let result;
  try {
    result = <CodeResult value={value} variant="inline" type={type} />;
  } catch {
    return <Empty />;
  }

  return (
    <div
      css={[styles, getRowStyles(statement.start?.line, statement.end?.line)]}
      contentEditable={false}
    >
      {result}
    </div>
  );
};

const Empty = () => <div css={styles} contentEditable={false} />;

function isLiteralValueOrAssignment(stmt: AST.Statement): boolean {
  return (
    stmt?.type === 'literal' ||
    (stmt?.type === 'assign' && stmt.args[1].type === 'literal')
  );
}
