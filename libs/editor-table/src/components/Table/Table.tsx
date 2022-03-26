import { ELEMENT_TABLE, PlateComponent } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { useTableColSizes } from '@udecode/plate';

const tableStyles = css({
  border: '1px solid red',
});

export const Table: PlateComponent = ({ attributes, children, element }) => {
  if (element?.type !== ELEMENT_TABLE) {
    throw new Error('Table is meant to render table elements');
  }
  const colSizes = useTableColSizes(element);
  console.log('Table', element);

  return (
    <table {...attributes} css={tableStyles}>
      <colgroup>
        {colSizes.map((width, index) => (
          <col key={index} style={width ? { width } : undefined} />
        ))}
      </colgroup>
      <tbody>{children}</tbody>
    </table>
  );
};
