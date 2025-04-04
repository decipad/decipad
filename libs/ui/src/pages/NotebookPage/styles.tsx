import { SidebarComponent } from '@decipad/react-contexts';
import styled from '@emotion/styled';
import {
  cssVar,
  mediumShadow,
  smallScreenQuery,
  tabletScreenQuery,
} from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { deciOverflowYStyles } from '../../styles/scrollbars';
import clsx from 'clsx';
import React from 'react';

// needed for screenshot testing
const isE2E = 'navigator' in globalThis && navigator.webdriver;

export const ANNOTATIONS_WIDTH = 320;
export const SIDEBAR_WIDTH = '320px';
const NAVIGATION_SIDEBAR_WIDTH = '222px';
const ASSISTANT_WIDTH = '640px';
const HEADER_HEIGHT = '64px';

/**
 * Used to wrap everything inside the app.
 */
export const AppWrapper = styled.div<{ isEmbed: boolean }>((props) => ({
  width: '100%',
  height: '100vh',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: cssVar('backgroundAccent'),

  ...(!isE2E &&
    props.isEmbed && {
      border: `1px solid ${cssVar('borderDefault')}`,
    }),

  // This is because Percy is funny with the snapshots.
  ...(isE2E && {
    height: 'unset',
  }),

  '& > header': {
    height: HEADER_HEIGHT,
    width: '100%',
    padding: '0px 24px',
    display: 'flex',
    alignItems: 'center',

    [smallScreenQuery]: {
      padding: '4px 8px 0px',
    },
  },

  '@media print': {
    '& > header': hideOnPrint,

    height: 'unset',
  },
}));

interface MainWrapperProps {
  isEmbed: boolean;
  hasTabs: boolean;
  children: React.ReactNode;
}

export const MainWrapper: React.FC<MainWrapperProps> = ({ children }) => {
  const baseClasses = [
    'relative min-h-0 h-full w-full flex justify-end gap-0',
    `md:gap-2`,
    'print:p-0',
  ];

  return <main className={clsx(baseClasses)}>{children}</main>;
};

export const MainPaddingWrapper: React.FC<MainWrapperProps> = ({
  hasTabs,
  children,
}) => {
  const baseClasses = [
    'px-6 py-4 gap-0 md:p-4 sm:px-2 sm:pt-2',

    hasTabs ? `sm:pb-2` : `sm:pb-4`,
    'print:p-0',
  ];

  return <main className={clsx(baseClasses)}>{children}</main>;
};

type ArticleWrapperProps = {
  isEmbed: boolean;
};

const ComponentWidths: Record<
  SidebarComponent['type'],
  { default: string; tablet?: string; mobile?: string }
> = {
  'default-sidebar': { default: SIDEBAR_WIDTH },
  publishing: { default: SIDEBAR_WIDTH },
  ai: { default: ASSISTANT_WIDTH },
  closed: { default: '0px' },
  annotations: { default: '0px', tablet: '0px' },
  'navigation-sidebar': { default: NAVIGATION_SIDEBAR_WIDTH },
  'formula-helper': { default: SIDEBAR_WIDTH },
};

export const ArticleWrapper = styled.article<ArticleWrapperProps>((props) => ({
  position: 'relative',
  minWidth: '0px',
  // min-width: 0 is very important
  // See: https://stackoverflow.com/questions/30861247/flexbox-children-does-not-respect-height-of-parent-with-flex-direction-column
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  padding: '6px 12px 12px 12px',

  [tabletScreenQuery]: {
    width: '100%',
  },

  /* Embed conditional styles */
  ...(props.isEmbed && {
    margin: '0px',
  }),
}));

const MIN_DATA_DRAWER_HEIGHT = 160;

export const EditorAndTabWrapper = styled.div({
  width: '100%',
  height: '100%',
  maxWidth: '920px',
  margin: '0 auto',

  minHeight: MIN_DATA_DRAWER_HEIGHT * 2,

  display: 'flex',
  flexDirection: 'column',

  borderRadius: '16px',
  border: `1px solid ${cssVar('borderDefault')}`,
  overflow: 'hidden',
  '@media print': {
    overflow: 'visible',
  },
});

export const TabWrapper = styled.div<{ isInEditorSidebar: boolean }>(
  (props) => ({
    display: 'flex',
    width: props.isInEditorSidebar
      ? `calc(100% - ${ANNOTATIONS_WIDTH}px - 32px)`
      : '100%',

    [tabletScreenQuery]: {
      width: '100%',
    },
  })
);

export const NotebookSpacingWrapper = styled.div([
  deciOverflowYStyles,
  {
    height: '100%',
    overflowX: 'hidden',
    overflowY: 'scroll',

    width: '100%',

    [tabletScreenQuery]: {
      width: '100%',
    },

    '&::-webkit-scrollbar-track': {
      backgroundColor: cssVar('backgroundMain'),
    },

    '@media print': {
      overflowX: 'visible',
      overflowY: 'visible',
    },
  },
]);

export const OverflowingEditor = styled.div({
  minHeight: '100%',
  width: '100%',
  display: 'flex',
  position: 'relative',
});

export const PaddingEditor = styled.div({
  width: '100%',

  backgroundColor: cssVar('backgroundMain'),
  paddingTop: '64px',
  paddingBottom: '200px',

  position: 'relative',

  '@media (max-width: 475px)': {
    paddingRight: '16px',
    paddingLeft: '16px',
  },
});

export const InEditorSidebar = styled.div({
  flexGrow: 0,
  minHeight: '100%',
  position: 'relative',
  zIndex: 100,

  [tabletScreenQuery]: {
    position: 'absolute',
    right: 0,
    width: '1px',
  },
});

interface AsideWrapperProps {
  readonly sidebarComponent: SidebarComponent;
  readonly position?: 'left' | 'right';
  readonly isDataDrawerOpen: boolean;
}

export const AsideWrapper = styled.aside<AsideWrapperProps>(
  hideOnPrint,
  ({ position = 'right', sidebarComponent, isDataDrawerOpen }) => ({
    position: 'relative',
    display: 'flex',
    justifyContent: 'flex-end',
    overflowY: 'auto',
    flexShrink: 0,
    width: `calc(${ComponentWidths[sidebarComponent.type].default} + 16px)`,
    borderRadius: '16px',
    zIndex: 40,
    overflow: 'visible',
    // this is needed to fix the left side bar for reader mode (hidden)
    marginLeft: '-8px',
    padding: '6px 16px 16px 0',

    '& > :first-child': {
      borderRadius: '8px',
      width: ComponentWidths[sidebarComponent.type].default,
      height:
        sidebarComponent.type === 'publishing'
          ? undefined
          : 'calc(100vh - 80px)',

      [tabletScreenQuery]: {
        height:
          sidebarComponent.type === 'publishing'
            ? undefined
            : isDataDrawerOpen
            ? `max(calc(100vh - 80px - ${cssVar('dataDrawerHeight')}), ${
                MIN_DATA_DRAWER_HEIGHT * 2
              }px)`
            : 'calc(100vh - 80px)',
      },
    },

    [smallScreenQuery]: {
      display: 'none',
    },

    [tabletScreenQuery]:
      position === 'right'
        ? {
            position: 'absolute',
            top: 6,
            right: 8,
            bottom: 16,
            overflow: 'hidden',
            background: cssVar('backgroundMain'),
            ...(ComponentWidths[sidebarComponent.type].tablet && {
              width: ComponentWidths[sidebarComponent.type].tablet,
            }),

            borderRight: 'none',
            boxShadow: `0px 2px 24px -4px ${mediumShadow.rgba}`,
          }
        : {
            display: 'none',
          },

    ...(position === 'left' && {
      order: -1,
      borderRight: 'none',
    }),
  })
);
