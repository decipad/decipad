/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, smallScreenQuery } from '../../../primitives';
import { deciOverflowYStyles } from '../../../styles/scrollbars';

const styles = css({
  // Do not scroll as a whole. The notebook list will scroll individually.
  height: 0,
  minHeight: '100%',
  position: 'relative',
  display: 'grid',
  padding: 16,
  gap: 16,
  gridTemplateColumns: '256px auto 280px',
  gridTemplateRows: 'auto',
  gridTemplateAreas: `
    'sidebar main summary'
    'sidebar main summary'
  `,
  backgroundColor: cssVar('backgroundDefault'),

  [smallScreenQuery]: {
    padding: 0,
    gap: 0,
    gridTemplateColumns: 'auto',
    gridTemplateRows: 'auto auto',
    gridTemplateAreas: `
      'summary summary'
      'main main'
    `,
  },
});

const mainStyles = css(
  {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: 16,
  },
  deciOverflowYStyles
);

const sidebarStyles = css({
  [smallScreenQuery]: {
    position: 'fixed',
    left: 16,
    top: 16,
  },
});

interface DashboardProps {
  readonly SidebarComponent: ReactNode;
  readonly SummaryComponent: ReactNode;
  readonly children: ReactNode | ReactNode[];
}

export const Dashboard = ({
  SidebarComponent,
  SummaryComponent,
  children,
}: DashboardProps): ReturnType<FC> => {
  return (
    <div css={styles} data-testid="dashboard" vaul-drawer-wrapper="">
      <nav css={[{ gridArea: 'sidebar' }, sidebarStyles]}>
        {SidebarComponent}
      </nav>
      <main css={[{ gridArea: 'main' }, mainStyles]}>{children}</main>
      <aside css={[{ gridArea: 'summary' }, sidebarStyles]}>
        {SummaryComponent}
      </aside>
    </div>
  );
};
