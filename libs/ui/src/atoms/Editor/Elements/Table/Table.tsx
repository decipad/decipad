import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';

const tableStyles = css({
  width: '100%',
  margin: '16px 0',
  borderCollapse: 'collapse',
  borderRadius: '6px',
});

export const TableElement: PlatePluginComponent = ({
  attributes,
  children,
  nodeProps,
}) => {
  return (
    <table css={tableStyles} {...attributes} {...nodeProps}>
      <tbody>{children}</tbody>
    </table>
  );
};
