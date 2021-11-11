import { css } from '@emotion/react';
import { InBlockResult, isLiteralValueOrAssignment } from '@decipad/language';
import { cssVar, p12Regular, setCssVar } from '../../primitives';
import { useComputer } from '../../lib/Contexts';
import { NumberResult } from '../../lib/Editor/Blocks/Result/NumberResult';
import { DateResult } from '../../lib/Editor/Blocks/Result/DateResult';
import { RangeResult } from '../../lib/Editor/Blocks/Result/RangeResult';
import { TimeUnitsResult } from '../../lib/Editor/Blocks/Result/TimeUnitsResult';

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

interface MatcherValues {
  readonly value: InBlockResult['value'];
  readonly type: InBlockResult['valueType'];
}

interface TypeMatcher {
  match: (props: MatcherValues) => boolean;
  component: (props: MatcherValues) => ReturnType<React.FC>; // TODO
}

const resultTypes: TypeMatcher[] = [
  {
    match: ({ type }) => type.type === 'number',
    component: NumberResult,
  },
  {
    match: ({ type }) => type.type === 'boolean' || type.type === 'string',
    component: ({ value }) => <>{String(value)}</>,
  },
  {
    match: ({ type }) => !!type.date,
    component: DateResult,
  },
  // TODO
  {
    match: ({ type, value }) => type.columnSize != null && Array.isArray(value),
    component: ({ value }) => {
      return value.join(', ');
    },
  },

  {
    match: ({ type }) => !!type.timeUnits,
    component: TimeUnitsResult,
  },
  {
    match: ({ type }) => !!type.rangeOf,
    component: RangeResult,
  },
];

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

  const resultType = resultTypes.find(({ match }) => match({ type, value }));
  if (resultType === undefined) {
    // throw new Error('Unexpected result type.');
    return <Empty />;
  }

  const { component: TypeResult } = resultType;

  const statement = computer.getStatement(blockId, statementIndex);
  if (statement == null) {
    return <Empty />;
  }

  if (isLiteralValueOrAssignment(statement)) {
    return <Empty />;
  }

  return (
    <div
      css={[styles, getRowStyles(statement.start?.line, statement.end?.line)]}
      contentEditable={false}
    >
      <TypeResult type={type} value={value} />
    </div>
  );
};

const Empty = () => <div css={styles} contentEditable={false} />;

// function unitsToString(units: InlineCodeResultProps['units']) {
//   if (units == null) {
//     return '';
//   }

//   return units.map(({ unit }) => unit).join('/');
// }
