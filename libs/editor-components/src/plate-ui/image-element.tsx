import type {
  ImageElement as ImageElementType,
  MyElement,
  PlateComponent,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { PlateElement, withHOC } from '@udecode/plate-common';
import {
  useCallback,
  type ComponentProps,
  type FC,
  type ReactNode,
  useMemo,
} from 'react';
import type { DraggableBlock } from '@decipad/ui';
import { cn, componentCssVars, cssVar, p14Regular } from '@decipad/ui';
import { MediaPopover } from './media-popover';
import {
  ELEMENT_IMAGE,
  Image as ImagePrimitive,
  useMediaState,
} from '@udecode/plate-media';
import { ResizableProvider, useResizableStore } from '@udecode/plate-resizable';
import {
  mediaResizeHandleVariants,
  Resizable,
  ResizeHandle,
} from './resizable';
import { Caption, CaptionTextarea } from './caption';
import { assertElementType } from '@decipad/editor-utils';
import {
  useGetNotebookByIdQuery,
  useRemoveFileFromNotebookMutation,
} from '@decipad/graphql-client';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';

export const draggableStyles = css({
  paddingTop: 8,
});

const imagePlaceholderStyles = css({
  background: `
  radial-gradient(
    ellipse at center,
    ${cssVar('backgroundSubdued')} 0%,
    transparent 100%
  ),
  linear-gradient(
    180deg, ${cssVar('backgroundDefault')} 30.41%, ${cssVar(
    'backgroundHeavy'
  )} 100%
  )
`,
});

const resizableImagePlaceholderStyles = css({
  background: `no-repeat center ${componentCssVars(
    'TableSelectionBackgroundColor'
  )}`,
});

type ImageComponent = PlateComponent<{
  draggableBlock: FC<
    ComponentProps<typeof DraggableBlock> & {
      readonly element: MyElement;
      readonly children: ReactNode;
    }
  >;
  readOnly?: boolean;
  accept?: any;
  getAxis?: any;
  onDrop?: any;
}>;

type UseDeleteImage = (_url: string) => { onDeleteImage: () => void };

const useDeleteImage: UseDeleteImage = (url) => {
  const { notebook } = useRouteParams(notebooks({}).notebook);

  const [{ data }] = useGetNotebookByIdQuery({
    variables: { id: notebook.id },
  });

  const [, removeAttachment] = useRemoveFileFromNotebookMutation();

  const attachment = useMemo(
    () => data?.getPadById?.attachments.find((a) => a.url === url),
    [data?.getPadById?.attachments, url]
  );

  const onDeleteImage = useCallback(() => {
    if (attachment == null) {
      throw new Error('Cannot find attachment');
    }

    removeAttachment({ attachmentId: attachment.id });
  }, [attachment, removeAttachment]);

  return { onDeleteImage };
};

export const ImageElement: ImageComponent = withHOC(
  ResizableProvider,
  ({
    draggableBlock: Draggable,
    readOnly,
    accept,
    getAxis,
    onDrop,
    className,
    ...props
  }) => {
    const { children, element } = props;
    assertElementType(element, ELEMENT_IMAGE);

    const { focused, selected, align = 'center' } = useMediaState();
    const width = useResizableStore().get.width();
    const isSelected = !readOnly && focused && selected;

    const { onDeleteImage } = useDeleteImage(element.url);

    return (
      <MediaPopover pluginKey={ELEMENT_IMAGE} onDelete={onDeleteImage}>
        <PlateElement className={cn('py-2.5', className)} {...(props as any)}>
          <Draggable
            blockKind="media"
            element={element as ImageElementType}
            draggableCss={draggableStyles}
            accept={accept}
            getAxis={getAxis}
            onDrop={onDrop}
            onDelete={onDeleteImage}
          >
            <figure
              className="block-figure group relative m-0"
              aria-roledescription="column-content"
              contentEditable={false}
              data-testid="notebook-image-block"
            >
              <Resizable
                css={[
                  imagePlaceholderStyles,
                  isSelected && resizableImagePlaceholderStyles,
                ]}
                align={align}
                options={{
                  align,
                  readOnly,
                  minWidth: 200,
                }}
              >
                {!readOnly && (
                  <ResizeHandle
                    options={{ direction: 'left' }}
                    className={mediaResizeHandleVariants({ direction: 'left' })}
                  />
                )}

                <ImagePrimitive
                  className={cn(
                    'block w-full max-w-full cursor-pointer object-cover px-0 rounded-sm'
                  )}
                  onError={(e) => {
                    const event = e as unknown as {
                      target: { style: { display: string } };
                    };
                    // eslint-disable-next-line no-param-reassign
                    event.target.style.display = 'none';
                  }}
                />

                {!readOnly && (
                  <ResizeHandle
                    options={{ direction: 'right' }}
                    className={mediaResizeHandleVariants({
                      direction: 'right',
                    })}
                  />
                )}
              </Resizable>

              <Caption readOnly={readOnly} align={align} style={{ width }}>
                <CaptionTextarea
                  readOnly={readOnly}
                  placeholder="Description of your image..."
                  css={[p14Regular]}
                  data-testid="notebook-image-caption"
                />
              </Caption>
            </figure>

            {children}
          </Draggable>
        </PlateElement>
      </MediaPopover>
    );
  }
);
