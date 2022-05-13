import { PlateComponent } from '@decipad/editor-types';
import {
  PlatePlugin,
  createPlugins as plateCreatePlugins,
} from '@udecode/plate';
import { useIsEditorReadOnly } from '@decipad/react-contexts';

const MaybeReadOnly = (Comp: PlateComponent): PlateComponent =>
  function ReadOnlyWrapper(props) {
    const readOnly = useIsEditorReadOnly();
    return (
      <span contentEditable={!readOnly}>
        <Comp {...props}></Comp>
      </span>
    );
  };

const maybeReadOnly = (plugin: PlatePlugin): PlatePlugin => {
  const { component, ...rest } = plugin;
  if (!component) {
    return plugin;
  }
  return { ...rest, component: MaybeReadOnly(component) };
};

type Options = Parameters<typeof plateCreatePlugins>[1];

export const createPlugins = (
  plugins: PlatePlugin[],
  options: Options
): PlatePlugin[] => plateCreatePlugins(plugins, options).map(maybeReadOnly);
