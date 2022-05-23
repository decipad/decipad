import { css } from '@emotion/react';
import { Label } from '../../atoms';
import { cssVar, p12Medium } from '../../primitives';

const selectFontStyles = css(p12Medium);

const selectStyles = css({
  backgroundColor: cssVar('highlightColor'),
});

interface LabeledSelectProps {
  label: string;
  options: string[];
  value?: string;
  onChange: (newSelected: string) => void;
}

export const LabeledSelect = ({
  label,
  options,
  value,
  onChange,
}: LabeledSelectProps) => {
  return (
    <Label
      renderContent={(id) => (
        <select
          css={[selectFontStyles, selectStyles]}
          id={id}
          onChange={(ev) => {
            onChange(ev.target.value);
          }}
          value={value}
        >
          {options.map((text, index) => (
            <option key={index} value={text} />
          ))}
        </select>
      )}
    >
      <span css={selectFontStyles}>{label}:</span>
    </Label>
  );
};
