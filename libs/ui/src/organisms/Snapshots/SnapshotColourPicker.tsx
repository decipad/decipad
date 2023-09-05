import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useState } from 'react';
import { Caret } from '../../icons';
import { componentCssVars, cssVar, p14Medium } from '../../primitives';
import { SnapshotIndividualColour } from './SnapshotIndividualColour';

interface SnapshotColourPickerProps {
  onSelectSnapshotColour: (colorHex: string) => void;
  selectedColour: string;
}

const snapshotColours: { [key: string]: string } = {
  grey: componentCssVars('SnapshotColourGrey'),
  green: componentCssVars('SnapshotColourGreen'),
  blue: componentCssVars('SnapshotColourBlue'),
  teal: componentCssVars('SnapshotColourTeal'),
  purple: componentCssVars('SnapshotColourPurple'),
  red: componentCssVars('SnapshotColourRed'),
  orange: componentCssVars('SnapshotColourOrange'),
  yellow: componentCssVars('SnapshotColourYellow'),
};

export const SnapshotColourPicker: React.FC<SnapshotColourPickerProps> = ({
  onSelectSnapshotColour,
  selectedColour,
}) => {
  const [openColourMenu, setOpenColourMenu] = useState(false);

  const onClickSnapshotColour = (hexColour: string) => {
    onSelectSnapshotColour(hexColour);
    setOpenColourMenu(false);
  };

  return (
    <>
      <div css={colourMenuStyles}>
        <SnapshotIndividualColour
          selected={false}
          colourHex={selectedColour}
          onClick={noop}
        />
        <div
          onClick={() => setOpenColourMenu(!openColourMenu)}
          css={caretWrapperStyles}
        >
          <Caret variant={openColourMenu ? 'up' : 'down'} color="normal" />
        </div>
      </div>
      {openColourMenu && (
        <div css={colourPaletteWrapper}>
          <p css={colourPaletteTitle}>Choose snapshot color</p>
          <div css={colourPalette}>
            {Object.keys(snapshotColours).map((colour) => {
              const hexColour: string = snapshotColours[colour];
              return (
                <SnapshotIndividualColour
                  selected={selectedColour === hexColour}
                  colourHex={hexColour}
                  onClick={() => onClickSnapshotColour(hexColour)}
                  key={colour}
                />
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
const colourPalette = css({
  display: 'flex',
  gap: '4px',
  justifyContent: 'center',
});

const colourPaletteTitle = css(p14Medium, {
  padding: '6px',
});

const colourPaletteWrapper = css({
  width: '180px',
  borderRadius: '8px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  position: 'absolute',
  right: '0',
  backgroundColor: cssVar('backgroundMain'),
  padding: '6px 6px 12px 6px',
});

const caretWrapperStyles = css({
  width: '16px',
  height: '16px',
  display: 'inline-block',
});

const colourMenuStyles = css({
  display: 'flex',
  position: 'absolute',
  right: '5px',
  top: '10px',
});
