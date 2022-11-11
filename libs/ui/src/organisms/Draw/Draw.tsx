import {
  DrawElement,
  ExcalidrawData,
  ExcalidrawElements,
  ExcalidrawState,
  MyElement,
  PlateComponent,
} from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ExcalidrawElement } from '@udecode/plate-ui-excalidraw';
import { ComponentProps, FC, ReactNode, useCallback } from 'react';
import { blue100, blue300, cssVar } from '../../primitives';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';

export const drawStyles = css({
  display: 'block',
  width: '100%',
  maxWidth: '100%',
  cursor: 'pointer',
  borderRadius: 8,
  border: 0,
});

type DrawComponent = PlateComponent<{
  draggableBlock: FC<
    ComponentProps<typeof DraggableBlock> & {
      readonly element: MyElement;
      readonly children: ReactNode;
    }
  >;
  readOnly?: boolean;
  onChange?: (state: ExcalidrawData) => void;
}>;

const exalidrawContainerStyles = css({
  '& > div > div': {
    height: '400px',
  },
  '.excalidraw': {
    '--color-primary': blue300.rgb,
    '--icon-fill-color': cssVar('normalTextColor'),
    '--button-gray-1': cssVar('highlightColor'),
    '--button-gray-2': blue100.rgb,
  },
});

const excalidrawReadOnlyStyles = css({
  '.excalidraw': {
    pointerEvents: 'none',
  },
});

export const Draw: DrawComponent = ({
  draggableBlock: Draggable,
  readOnly,
  onChange = noop,
  ...props
}) => {
  const { children, element } = props;
  const initialState = element && element.data;

  const onExcalidrawChange = useCallback(
    (elements: ExcalidrawElements, appState: ExcalidrawState) => {
      onChange({
        elements,
        state: appState,
      });
    },
    [onChange]
  );

  // ExcalidrawProps for all the configuration options
  return (
    <Draggable
      blockKind="draw"
      element={element as DrawElement}
      draggableCss={drawStyles}
    >
      <ExcalidrawElement
        css={[exalidrawContainerStyles, readOnly && excalidrawReadOnlyStyles]}
        excalidrawProps={{
          onChange: readOnly ? noop : onExcalidrawChange,
          gridModeEnabled: !readOnly,
          zenModeEnabled: true,
          viewModeEnabled: readOnly,
          initialData: initialState,
          UIOptions: {
            canvasActions: {
              export: false,
              clearCanvas: false,
              loadScene: false,
              saveToActiveFile: false,
              saveAsImage: false,
              changeViewBackgroundColor: false,
              theme: false,
            },
          },
        }}
        {...(props as any)}
      />
      {children}
    </Draggable>
  );
};
