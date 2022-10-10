import { PlateComponent } from '@decipad/editor-types';
import { useDelayedTrue } from '@decipad/react-utils';
import { cssVar } from '@decipad/ui';
import { CSSObject } from '@emotion/react';

export const highlightStyles: CSSObject = {
  textDecoration: 'underline',
  textDecorationStyle: 'dashed',
  textDecorationColor: '#777E89',
  textDecorationThickness: 1,
  color: cssVar('strongTextColor')
};

export const PotentialFormulaHighlight: PlateComponent = ({ attributes,children }) => {
  const potentialFormulaVisible = useDelayedTrue(true);

  return (
    <span {...attributes} css={potentialFormulaVisible && highlightStyles}>
      {children}
    </span>
  );
};
