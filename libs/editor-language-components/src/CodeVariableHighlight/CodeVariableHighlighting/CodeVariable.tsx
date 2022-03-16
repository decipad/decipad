import { atoms } from '@decipad/ui';
import { types } from '@decipad/editor-bits';

export const CodeVariable: types.PlateComponent = ({
  attributes,
  children,
}) => {
  return (
    <span {...attributes}>
      <atoms.CodeVariable>{children}</atoms.CodeVariable>
    </span>
  );
};
