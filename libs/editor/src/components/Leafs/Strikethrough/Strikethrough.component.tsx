import styled from '@emotion/styled';
import { PlatePluginComponent } from '@udecode/plate';

const Leaf = styled('span')({
  textDecoration: 'line-through',
});

export const Strikethrough: PlatePluginComponent = ({
  attributes,
  children,
}) => {
  return <Leaf {...attributes}>{children}</Leaf>;
};
