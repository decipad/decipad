import { types } from '@decipad/editor-config';
import { atoms } from '@decipad/ui';

export const CodeVariable: types.PlateComponent = ({
  attributes,
  children,
  leaf,
}) => {
  const varName = { text: leaf?.text || '' };
  return (
    <span {...attributes}>
      <atoms.CodeVariable {...varName}>{children}</atoms.CodeVariable>
    </span>
  );
};
