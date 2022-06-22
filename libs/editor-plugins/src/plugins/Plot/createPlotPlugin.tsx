import { ComponentProps, FC, lazy, Suspense } from 'react';
import {
  createTPluginFactory,
  ELEMENT_PLOT,
  PlateComponent,
} from '@decipad/editor-types';
import { LoadingIndicator } from '@decipad/ui';
import { useLockEditorWriting } from '@decipad/react-contexts';

// TODO generalize
// TODO infrastructure to make everything read only until loaded

const Plot = lazy(() => import('./Plot'));

const EditorElementPlaceholder: PlateComponent = (props) => {
  useLockEditorWriting();
  return (
    <div {...props.attributes}>
      <div contentEditable={false}>
        <LoadingIndicator />
        {props.children}
      </div>
    </div>
  );
};

const PlotWrapper: FC<ComponentProps<typeof Plot>> = (props) => {
  return (
    <Suspense fallback={<EditorElementPlaceholder {...props} />}>
      <Plot {...props} />
    </Suspense>
  );
};

export const createPlotPlugin = createTPluginFactory({
  key: ELEMENT_PLOT,
  isElement: true,
  component: PlotWrapper,
});
