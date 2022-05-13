import {
  ELEMENT_VARIABLE_DEF,
  ELEMENT_TABLE,
  PlateComponent,
} from '@decipad/editor-types';
import {
  PlatePlugin,
  createPlugins as plateCreatePlugins,
  useEditorRef,
} from '@udecode/plate';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { findPath } from '@decipad/editor-utils';

const alwaysWritableElementTypes = [ELEMENT_TABLE, ELEMENT_VARIABLE_DEF];

const MaybeReadOnly = (Comp: PlateComponent): PlateComponent =>
  function ReadOnlyWrapper(props) {
    const { element } = props;
    const editor = useEditorRef();
    const readOnly = useIsEditorReadOnly();
    const path = element && findPath(editor, element);
    if (
      path?.length === 1 &&
      (!element?.type || !alwaysWritableElementTypes.includes(element.type))
    ) {
      return (
        <div contentEditable={!readOnly}>
          <Comp {...props}></Comp>
        </div>
      );
    }
    return <Comp {...props}></Comp>;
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
): PlatePlugin[] => {
  const components = options?.components || {};
  for (const [key, component] of Object.entries(components)) {
    components[key] = MaybeReadOnly(component);
  }
  return plateCreatePlugins(plugins, {
    ...options,
    components,
  }).map(maybeReadOnly);
};
