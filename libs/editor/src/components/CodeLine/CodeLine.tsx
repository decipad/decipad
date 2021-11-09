import { atoms } from '@decipad/ui';
import { PlatePluginComponent } from '@udecode/plate';

export const CodeLine: PlatePluginComponent = ({
  attributes,
  children,
  // element,
}) => {
  return <atoms.CodeLine slateAttrs={attributes}>{children}</atoms.CodeLine>;
};
