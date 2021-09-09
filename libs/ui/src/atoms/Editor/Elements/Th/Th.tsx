import { PlatePluginComponent } from '@udecode/plate';

export const ThElement: PlatePluginComponent = ({
  attributes,
  nodeProps,
  children,
  element,
}) => {
  const title = !!element.attributes.title;
  return (
    <th
      css={{
        fontWeight: title ? 'bold' : 'normal',
        padding: title ? '12px' : '6px 12px',
        textAlign: 'left',
        border: title ? '1px solid #fff' : '1px solid #ECF0F6',
        borderBottom: title ? 'none' : '1px solid #ECF0F6',
        background: title ? '#fff' : '#F5F7FA',
        fontSize: title ? '20px' : '14px',
        color: title ? '#161E2C' : '#4D5664',
      }}
      {...attributes}
      {...nodeProps}
    >
      {children}
    </th>
  );
};
