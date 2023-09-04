/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { Check } from '../../icons/Check/Check';

interface SnapshotIndividualColourProps {
  colourHex: string;
  selected: boolean;
  onClick: () => void;
}

export const SnapshotIndividualColour: React.FC<
  SnapshotIndividualColourProps
> = ({ colourHex, selected, onClick }) => {
  return (
    <div css={colourStyles(colourHex)} onClick={onClick}>
      {selected && <Check />}
    </div>
  );
};

const colourStyles = (colourHex: string) =>
  css({
    backgroundColor: colourHex,
    height: '16px',
    width: '16px',
    borderRadius: '4px',
    display: 'inline-block',
  });
