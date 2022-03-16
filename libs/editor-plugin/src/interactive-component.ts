import {
  PlatePlugin,
  PlatePluginComponent,
  TDescendant,
  PlateEditor,
} from '@udecode/plate';
import { NodeEntry, Range } from 'slate';
import { Computer } from '@decipad/language';
import { Editor } from '@decipad/editor-types';
import type { ResultsContextValue } from '@decipad/react-contexts';

interface Environment {
  computer: Computer;
  editor: Editor;
  results: ResultsContextValue;
}

type WithEnvironment<T> = (env: Environment) => T;

type InteractiveComponent = WithEnvironment<PlatePluginComponent>;

type Decorate = (entry: NodeEntry<TDescendant>) => Range[] | undefined;

interface InteractiveComponentProps {
  name: string;
  leaf: boolean;
  type: string;
  decorate?: WithEnvironment<Decorate>;
  component: InteractiveComponent;
}

export interface InteractiveComponentFactoryProps {
  computer: Computer;
  editor: Editor;
  results: ResultsContextValue;
}

type InteractiveComponentFactory = (
  props: InteractiveComponentFactoryProps
) => PlatePlugin;

export const createInteractiveComponentPluginFactory =
  ({
    name,
    leaf,
    type,
    component,
    decorate,
  }: InteractiveComponentProps): InteractiveComponentFactory =>
  (props) => ({
    key: name,
    type,
    isElement: !leaf,
    isLeaf: leaf,
    isVoid: true,
    decorate: decorate && ((_editor: PlateEditor) => decorate(props)),
    component: component(props),
  });
