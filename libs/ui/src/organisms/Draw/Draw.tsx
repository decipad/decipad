import { DrawElement, MyElement, PlateComponent } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { ExcalidrawElement } from '@udecode/plate-ui-excalidraw';
import { ComponentProps, FC, ReactNode } from 'react';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';
import { draggableStyles } from '../MediaEmbed/styles';

const outerDrawStyles = css({ maxHeight: '100px' });

export const drawStyles = css({
  display: 'block',
  paddingLeft: '0',
  paddingRight: '0',
  width: '100%',
  maxWidth: '100%',
  cursor: 'pointer',
  objectFit: 'cover',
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

export const Draw: DrawComponent = ({
  draggableBlock: Draggable,
  readOnly,
  ...props
}) => {
  const { children, element } = props;

  // ExcalidrawProps for all the configuration options
  return (
    <div css={outerDrawStyles}>
      <Draggable
        blockKind="media"
        element={element as DrawElement}
        draggableCss={draggableStyles}
      >
        <ExcalidrawElement
          excalidrawProps={{
            gridModeEnabled: !readOnly,
            zenModeEnabled: true,
            viewModeEnabled: readOnly,
          }}
          {...(props as any)}
        />
        {children}
      </Draggable>
    </div>
  );
};
