import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { Table as TableIcon } from '../../icons';
import { CellInput } from '../../atoms/CellInput/CellInput';
import { h2 } from '../../primitives';

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  padding: '12px 0',
});

const tableIconSizeStyles = css({
  width: '16px',
  height: '16px',
});

const titleStyles = css(h2);

const alwaysValid = () => true;

type EditableTableCaptionProps = Omit<
  ComponentProps<typeof CellInput>,
  'className' | 'validate' | 'placeholder'
>;

export const EditableTableCaption = ({
  onChange,
  value,
}: EditableTableCaptionProps): ReturnType<FC> => {
  return (
    <caption>
      <div css={tableTitleWrapper}>
        <div css={tableIconSizeStyles}>
          <TableIcon />
        </div>
        <CellInput
          css={titleStyles}
          onChange={onChange}
          placeholder="Table name"
          value={value}
          validate={alwaysValid}
        />
      </div>
    </caption>
  );
};
