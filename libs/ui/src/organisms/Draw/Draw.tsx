import {
  DrawElement,
  ExcalidrawData,
  MyElement,
  PlateComponent,
} from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { THEME } from '@excalidraw/excalidraw';
import { ExcalidrawElement } from '@udecode/plate-ui-excalidraw';
import _ from 'lodash';
import { ComponentProps, FC, ReactNode } from 'react';
import { delay, fromEvent, map } from 'rxjs';
import { useObservable } from 'rxjs-hooks';
import { blue200, blue300, cssVar } from '../../primitives';
import { ALLOW_DARK_THEME_LOCAL_STORAGE_KEY } from '../../utils';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';

const drawStyles = css({
  display: 'block',
  width: '100%',
  maxWidth: '100%',
  cursor: 'pointer',
  borderRadius: 8,
  border: 0,
});

const allowDarkTheme = () =>
  window.localStorage.getItem(ALLOW_DARK_THEME_LOCAL_STORAGE_KEY) === 'true';

type DrawComponent = PlateComponent<{
  draggableBlock: FC<
    ComponentProps<typeof DraggableBlock> & {
      readonly element: MyElement;
      readonly children: ReactNode;
    }
  >;
  readOnly?: boolean;
  saveSketch?: (state: ExcalidrawData) => void;
}>;

const excalidrawContainerStyles = css({
  '& > div > div': {
    height: '400px',
  },
  '.excalidraw': {
    '--color-primary': blue300.rgb,
    '--icon-fill-color': cssVar('normalTextColor'),
    '--button-gray-1': cssVar('highlightColor'),
    '--button-gray-2': blue200.rgb,
    '--theme-filter': 'none',
  },
  '.excalidraw.theme--dark': {
    '--theme-filter': 'invert(1) hue-rotate(180deg)',
    canvas: {
      'mix-blend-mode': 'screen',
    },
  },
});

const excalidrawReadOnlyStyles = css({
  '.excalidraw': {
    pointerEvents: 'none',
  },
});

//
// this is a hack, we only write if we get new elements
// if a user changes an element and that's the last thing
// the user does, it will not be changed
//
// reason for this is that excalidraw is very noisy with updates
// i suspect its because it doesnt expect so much to be happening
// around it (i.e. a full editor) but didnt dig in
//
let numberOfElements = 0;

const storeChange =
  (saveSketch: (state: ExcalidrawData) => void) =>
  (elements: any[], appState: any) => {
    if (elements.length !== numberOfElements) {
      numberOfElements = elements.length;
      saveSketch({ elements, state: appState });
    }
  };

export const Draw: DrawComponent = ({
  draggableBlock: Draggable,
  readOnly,
  saveSketch = noop,
  ...props
}) => {
  const { children, element } = props;
  const initialState = element && element.data;

  const darkTheme = useObservable(
    () => fromEvent(window, 'storage').pipe(delay(0), map(allowDarkTheme)),
    allowDarkTheme()
  );

  // ExcalidrawProps for all the configuration options
  return (
    <Draggable
      blockKind="draw"
      element={element as DrawElement}
      draggableCss={drawStyles}
    >
      <ExcalidrawElement
        css={[excalidrawContainerStyles, readOnly && excalidrawReadOnlyStyles]}
        excalidrawProps={{
          onChange: readOnly
            ? noop
            : _.debounce(storeChange(saveSketch), 1_000),
          gridModeEnabled: !readOnly,
          zenModeEnabled: true,
          viewModeEnabled: readOnly,
          initialData: initialState,
          theme: darkTheme ? THEME.DARK : THEME.LIGHT,
          UIOptions: {
            canvasActions: {
              export: false,
              clearCanvas: false,
              loadScene: false,
              saveToActiveFile: false,
              saveAsImage: false,
              changeViewBackgroundColor: true,
              theme: !darkTheme,
            },
          },
        }}
        {...(props as any)}
      />
      {children}
    </Draggable>
  );
};
