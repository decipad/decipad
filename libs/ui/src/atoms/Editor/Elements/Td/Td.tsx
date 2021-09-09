import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';

const tdStyles = css({
  border: '1px solid #ECF0F6',
  borderCollapse: 'collapse',
  padding: '0 12px',
  '> p': {
    fontSize: '14px',
    padding: '6px 0',
  },
});

export const TdElement: PlatePluginComponent = ({
  attributes,
  nodeProps,
  children,
}) => {
  return (
    <td css={tdStyles} {...attributes} {...nodeProps}>
      {children}
    </td>
  );
};
