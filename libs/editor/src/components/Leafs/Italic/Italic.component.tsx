import styled from '@emotion/styled';
import { PlatePluginComponent } from '@udecode/plate';

const Leaf = styled('span')({
  fontStyle: 'italic',
});

export const Italic: PlatePluginComponent = ({ attributes, children }) => {
  return <Leaf {...attributes}>{children}</Leaf>;
};
