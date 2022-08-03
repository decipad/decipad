import { PlateComponent, RichText } from '@decipad/editor-types';
import { brand600, orange600, purple400, teal600 } from '@decipad/ui';
import { css } from '@emotion/react';
import { NormalizedNumber } from '@decipad/computer';
import { atoms } from '@decipad/ui';

const numberStyles = css({
  color: brand600.rgb,
});
const unitStyles = css({
  color: orange600.rgb,
});
const varNameStyles = css({
  color: purple400.rgb,
});
const limitStyles = css({
  color: teal600.rgb,
});


type NumberComponent = {
  type: 'number' | 'lowerLimit' | 'upperLimit';
} & NormalizedNumber;
type VariableComponent = { type: 'unit' | 'name' } | NumberComponent;

type InlineVariableComponentLeaf = PlateComponent<{
  leaf: RichText & VariableComponent;
}>;

export const InlineVariableComponent: InlineVariableComponentLeaf = ({
  attributes,
  children,
  leaf,
}) => {
  const styles =
    leaf.type === 'number'
      ? numberStyles
      : leaf.type === 'unit'
      ? unitStyles
      : leaf.type === 'name'
      ? varNameStyles
      : leaf.type === 'lowerLimit'
      ? limitStyles
      : leaf.type === 'upperLimit'
      ? limitStyles
      : {};
  const tooltipText =
    leaf.type === 'number' ||
    leaf.type === 'lowerLimit' ||
    leaf.type === 'upperLimit'
      ? leaf.separators.unknown
        ? `Not sure what kind of separator ${leaf.separators.unknown} is.`
        : leaf.separators.tooManySepChars
        ? 'Could not understand number separators (too many)'
        : (!leaf.parsed || leaf?.formatted?.asString === null || leaf?.formatted?.asString === undefined)
        ? 'This looks like a number but we could not parse it.' 
        : leaf.formatted.asString
      : '';

  if (tooltipText) {
    return (
      <atoms.Tooltip
        trigger={
          <span css={styles} {...attributes}>
            {children}
          </span>
        }
      >
        {tooltipText}
      </atoms.Tooltip>
    );
  }

  return (
    <span css={styles} {...attributes}>
      {children}
    </span>
  );
};
