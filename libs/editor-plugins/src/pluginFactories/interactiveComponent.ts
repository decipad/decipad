import {
  PlatePlugin,
  PlatePluginComponent,
  TDescendant,
  PlateEditor,
} from '@udecode/plate';
import { NodeEntry, Range } from 'slate';
import { Computer } from '@decipad/language';
import { Editor } from '@decipad/editor-types';
import type { ResultsContextItem } from '@decipad/react-contexts';

export interface Environment {
  computer: Computer;
  editor: Editor;
  results: ResultsContextItem;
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

type InteractiveComponentFactory = (props: Environment) => PlatePlugin;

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
