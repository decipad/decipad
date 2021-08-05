import styled from '@emotion/styled';
import { PlatePluginComponent } from '@udecode/plate';

const Element = styled('h3')({
  fontSize: '20px',
  margin: 0,
  padding: '1rem 0 0.5rem 0',
  fontWeight: 'bold',
  color: '#121214',
  '& ::selection': {
    backgroundColor: 'rgba(196, 202, 251, 0.5)',
  },
});

export const Subheading: PlatePluginComponent = ({ attributes, children }) => {
  return <Element {...attributes}>{children}</Element>;
};
