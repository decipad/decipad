import { PlateComponent, RichText } from '@decipad/editor-types';
import { blue600, brand600, orange600, yellow600 } from '@decipad/ui';
import { css } from '@emotion/react';

const numberStyles = css({
  color: brand600.rgb
});
const unitStyles = css({
  color: orange600.rgb
});
const varNameStyles = css({
  color: yellow600.rgb
});
const limitStyles = css({
  color: blue600.rgb
});

interface VariableComponent {
  type: 'number' | 'unit' | 'name' | 'lowerLimit' | 'upperLimit',
};

type InlineVariableComponentLeaf = PlateComponent<{
  leaf: RichText & VariableComponent
}>;


export const InlineVariableComponent: InlineVariableComponentLeaf = ({attributes, children, leaf: {type}}) => {
   const styles = type === 'number' ? numberStyles :
                  type === 'unit' ? unitStyles :
                  type === 'name' ? varNameStyles :
                  type === 'lowerLimit' ? limitStyles :
                  type === 'upperLimit' ? limitStyles : {};
  return (
    <span css={styles} {...attributes}>
    {children}
    </span>
  );
};

