import { DraggableBlock } from '@decipad/editor-components';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import {
  ELEMENT_PLOT,
  useMyEditorRef,
  type PlateComponent,
  type PlotElement,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { PlotBlock } from '@decipad/ui';
import { useMemo, type ComponentProps } from 'react';
import { handleExportSVGUsingHtml2Canvas } from './utils/download-chart';
import { usePlot } from './utils/usePlot';

type PlotBlockProps = ComponentProps<typeof PlotBlock>;
type PlotParamsProps = PlotBlockProps['plotParams'];

const Plot: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_PLOT);
  const editor = useMyEditorRef();
  const readOnly = useIsEditorReadOnly();
  const plot = usePlot(element);
  const path = useNodePath(element);

  const onTitleChange = usePathMutatorCallback<PlotElement>(
    editor,
    path,
    'title',
    'Plot'
  );
  const result = useMemo(
    () =>
      (plot != null &&
        plot.data &&
        ({
          data: plot.data,
          ...element,
        } as PlotBlockProps['result'])) ||
      undefined,
    [element, plot]
  );

  const chartUuid = `chart-${element.id}-${new Date().toLocaleDateString(
    'de-DE' // de-DE use dots as separators which is convenient for file names
  )}`;

  const onDownloadChart = handleExportSVGUsingHtml2Canvas(chartUuid);

  // IMPORTANT NOTE: do not remove the children elements from rendering.
  // Even though they're one element with an empty text property, their absence triggers
  // an uncaught exception in slate-react.
  // Also, be careful with the element structure:
  // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
  return (
    <DraggableBlock
      element={element}
      blockKind="plot"
      onDownloadChart={onDownloadChart}
      {...attributes}
    >
      {plot != null && (
        <PlotBlock
          readOnly={readOnly}
          plotParams={plot.plotParams as unknown as PlotParamsProps}
          result={result}
          title={element.title}
          onTitleChange={onTitleChange}
          chartUuid={chartUuid}
        />
      )}
      {children}
    </DraggableBlock>
  );
};

export default Plot;
