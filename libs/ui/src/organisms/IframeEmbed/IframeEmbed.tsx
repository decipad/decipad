/* eslint decipad/css-prop-named-variable: 0 */
import {
  IframeEmbedElement,
  MyElement,
  PlateComponent,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { ComponentProps, FC, ReactNode } from 'react';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';
import { draggableStyles } from '../MediaEmbed/styles';

export const iframeStyles = css({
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

type IframeEmbedComponent = PlateComponent<{
  draggableBlock: FC<
    ComponentProps<typeof DraggableBlock> & {
      readonly element: MyElement;
      readonly children: ReactNode;
    }
  >;
  onDrop?: any;
}>;

export const IframeEmbed: IframeEmbedComponent = ({
  draggableBlock: Draggable,
  onDrop,
  ...props
}) => {
  const { children, element } = props;
  const { url } = element as IframeEmbedElement;

  return (
    <Draggable
      blockKind="media"
      element={element as IframeEmbedElement}
      draggableCss={draggableStyles}
      onDrop={onDrop}
    >
      <p>{url}</p>
      {children}
    </Draggable>
  );
};
