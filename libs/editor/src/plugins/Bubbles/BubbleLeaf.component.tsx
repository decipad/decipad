import { PlatePluginComponent } from '@udecode/plate';
import { Bubble } from './Bubble.component';

interface Bubbly {
  bubble: unknown;
}

export const BubbleLeaf: PlatePluginComponent = (props) => {
  let { children } = props;
  const { children: _, ...attributes } = props;

  // TODO make safe or at least cast to a proper leaf type
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((props as Bubbly).bubble) {
    children = <Bubble {...props} />;
  }

  return <span {...attributes}>{children}</span>;
};
