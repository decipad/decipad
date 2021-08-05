import styled from '@emotion/styled';
import { PlatePluginComponent } from '@udecode/plate';

const Leaf = styled('span')({
  textDecoration: 'underline',
});

export const Underline: PlatePluginComponent = ({ attributes, children }) => {
  return <Leaf {...attributes}>{children}</Leaf>;
};
