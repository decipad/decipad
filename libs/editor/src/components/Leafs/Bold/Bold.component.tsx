import styled from '@emotion/styled';
import { PlatePluginComponent } from '@udecode/plate';

const Leaf = styled('span')({
  fontWeight: 'bold',
});

export const Bold: PlatePluginComponent = ({ attributes, children }) => {
  return <Leaf {...attributes}>{children}</Leaf>;
};
