import { DrawElement, MyElement, PlateComponent } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { ExcalidrawElement } from '@udecode/plate-ui-excalidraw';
import { ComponentProps, FC, ReactNode } from 'react';
import { blue300, setCssVar } from '../../primitives';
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
}>;

const exalidrawContainerStyles = css({
  '& > div > div': {
    height: '400px',
  },
  '.excalidraw': {
    '--color-primary': blue300.rgb,
  },
});

export const Draw: DrawComponent = ({
  draggableBlock: Draggable,
  readOnly,
  ...props
}) => {
  const { children, element } = props;

  // ExcalidrawProps for all the configuration options
  return (
    <Draggable
      blockKind="draw"
      element={element as DrawElement}
      draggableCss={drawStyles}
    >
      <ExcalidrawElement
        css={exalidrawContainerStyles}
        excalidrawProps={{
          gridModeEnabled: !readOnly,
          zenModeEnabled: true,
          viewModeEnabled: readOnly,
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
