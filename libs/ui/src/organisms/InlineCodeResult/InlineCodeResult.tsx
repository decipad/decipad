import { css } from '@emotion/react';
import { InBlockResult, isLiteralValueOrAssignment } from '@decipad/language';
import { cssVar, p12Regular, setCssVar } from '../../primitives';
import { CodeResult } from '..';
import { useComputer } from '../../lib/Contexts';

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
  readonly blockId: string;
  readonly statementIndex: number;
  readonly value: InBlockResult['value'];
  readonly type: InBlockResult['valueType'];
}

export const InlineCodeResult = ({
  blockId,
  statementIndex,
  value,
  type,
}: InlineCodeResultProps): ReturnType<React.FC> => {
  const computer = useComputer();

  const statement = computer.getStatement(blockId, statementIndex);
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
