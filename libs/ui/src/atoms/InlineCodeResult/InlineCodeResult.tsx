import { css } from '@emotion/react';
import { InBlockResult } from '@decipad/language';
import { cssVar, p12Regular, setCssVar } from '../../primitives';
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

interface TypeMatcher {
  match: (props: InlineCodeResultProps) => boolean;
  component: (props: InlineCodeResultProps) => ReturnType<React.FC>; // TODO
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
  readonly value: InBlockResult['value'];
  readonly type: InBlockResult['valueType'];
}

export const InlineCodeResult = ({
  value,
  type,
}: InlineCodeResultProps): ReturnType<React.FC> => {
  const resultType = resultTypes.find(({ match }) => match({ type, value }));

  if (resultType === undefined) {
    return <div css={styles} contentEditable={false}></div>;
  }

  const { component: TypeResult } = resultType;

  return (
    <div css={styles} contentEditable={false}>
      <TypeResult type={type} value={value} />
    </div>
  );
};

// function unitsToString(units: InlineCodeResultProps['units']) {
//   if (units == null) {
//     return '';
//   }

//   return units.map(({ unit }) => unit).join('/');
// }
