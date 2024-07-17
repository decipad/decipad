import { SidebarComponent } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import {
  cssVar,
  mediumShadow,
  smallScreenQuery,
  tabletScreenQuery,
} from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { deciOverflowYStyles } from '../../styles/scrollbars';

// needed for screenshot testing
const isE2E = 'navigator' in globalThis && navigator.webdriver;

export const SIDEBAR_WIDTH = '320px';
const ASSISTANT_WIDTH = '640px';
const INTEGRATIONS_WIDTH = '600px';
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
}));

/**
 * Used to wrap the editor + sidebar
 */
export const MainWrapper = styled.main<{ isEmbed: boolean; hasTabs: boolean }>(
  (props) => ({
    // min-height: 0 is very important
    // See: https://stackoverflow.com/questions/30861247/flexbox-children-does-not-respect-height-of-parent-with-flex-direction-column
    minHeight: '0px',
    height: '100%',
    width: '100%',
    display: 'flex',
    justifyContent: 'flex-end',
    padding: '0px 24px 16px',
    gap: '24px',
    [tabletScreenQuery]: {
      gap: 0,
    },
    [smallScreenQuery]: {
      padding: '0px 4px 12px',
      ...(props.hasTabs && {
        paddingBottom: '0px',
      }),
    },
  })
);

type ArticleWrapperProps = {
  isEmbed: boolean;
};

const ComponentWidths: Record<
  SidebarComponent,
  { default: string; tablet?: string; mobile?: string }
> = {
  'default-sidebar': { default: SIDEBAR_WIDTH },
  publishing: { default: SIDEBAR_WIDTH },
  ai: { default: ASSISTANT_WIDTH },
  closed: { default: '0px' },
  annotations: { default: '0px', tablet: '0px' },
  integrations: { default: INTEGRATIONS_WIDTH },
  'edit-integration': { default: INTEGRATIONS_WIDTH },
};

export const ArticleWrapper = styled.article<ArticleWrapperProps>((props) => ({
  position: 'relative',
  minWidth: '0px',
  // min-width: 0 is very important
  // See: https://stackoverflow.com/questions/30861247/flexbox-children-does-not-respect-height-of-parent-with-flex-direction-column
  width: '100%',
  borderRadius: '16px',
  display: 'flex',

  [tabletScreenQuery]: {
    width: '100%',
  },

  /* Embed conditional styles */
  ...(props.isEmbed && {
    margin: '0px',
  }),

  '> :last-child': {
    borderBottomLeftRadius: '16px',
    borderBottomRightRadius: '16px',
  },
}));

// TODO: merge this one down.
export const NotebookSpacingWrapper = styled.div(deciOverflowYStyles, {
  // backgroundColor: cssVar('backgroundMain'),
  // paddingTop: '64px',
  // paddingBottom: '200px',
  width: '100%',
  height: '100%',
  overflowX: 'hidden',

  borderTopLeftRadius: '16px',
  borderTopRightRadius: '16px',

  [smallScreenQuery]: {
    padding: '16px',
  },
});

export const OverflowingEditor = styled.div<{ showGap: boolean }>(props => ({
  minHeight: '100%',
  width: '100%',
  display: 'flex',
  gap: props.showGap ? '16px' : '0px',
  position: 'relative'
}));

export const PaddingEditor = styled.div({
                    width: '100%',

                    backgroundColor: cssVar('backgroundMain'),
                    paddingTop: '64px',
                    paddingBottom: '200px',
                    borderRadius: '16px',
})

export const InEditorSidebar = styled.div({
                    flexGrow: 0,
                    minHeight: '100%',
                    position: 'relative',
                    [tabletScreenQuery]: {
                      position: 'absolute',
                      right: 0,
                      zIndex: 50,
}
});

interface AsideWrapperProps {
  readonly sidebarComponent: SidebarComponent;
}

export const AsideWrapper = styled.aside<AsideWrapperProps>(hideOnPrint, (props) => ({
    position: 'relative',
    display: 'flex',
    justifyContent: 'flex-end',
    overflowY: 'auto',
    flexShrink: 0,
    width: ComponentWidths[props.sidebarComponent].default,
    height: 'calc(100% - 12px)',
    borderRadius: '16px',
    zIndex: 40,
    overflow: 'visible',
    '& > :first-child': css({
      maxHeight: 'calc(100vh - 80px)',
      width: ComponentWidths[props.sidebarComponent].default,
      height: props.sidebarComponent === 'publishing' ? 'auto' : '100%',
    }),
    [smallScreenQuery]: {
      display: 'none',
    },
    [tabletScreenQuery]: {
      position: 'absolute',
      background: cssVar('backgroundMain'),
      ...(ComponentWidths[props.sidebarComponent].tablet && {
        width: ComponentWidths[props.sidebarComponent].tablet,
      }),

      height: 'fit-content',
      border: `solid 1px ${cssVar('borderDefault')}`,
      borderRight: 'none',
      boxShadow: `0px 2px 24px -4px ${mediumShadow.rgba}`,
      padding: 0,
    },
}));
