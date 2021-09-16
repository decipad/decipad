import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';

const titleStyles = css({
  fontWeight: 'bold',
  padding: '12px',
  border: '1px solid #fff',
  borderBottom: 'none',
  background: '#fff',
  fontSize: '18px',
  color: '#161e2c',
});

const columnStyles = css({
  fontWeight: 'normal',
  padding: '12px',
  textAlign: 'left',
  border: '1px solid #ECF0F6',
  backgroundColor: '#F5F7FA',
  fontSize: '14px',
  color: '#4D5664',
});

export const ThElement: PlatePluginComponent = ({
  attributes,
  nodeProps,
  children,
  element,
}) => {
  const title = !!(element && element.attributes && element.attributes.title);
  return (
    <th
      css={[columnStyles, title && titleStyles]}
      {...attributes}
      {...nodeProps}
    >
      {children}
    </th>
  );
};
