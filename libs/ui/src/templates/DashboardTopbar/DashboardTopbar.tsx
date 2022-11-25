import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, useCallback, useState } from 'react';
import { Button } from '../../atoms';
import { AccountAvatar, NotebookListHeader } from '../../molecules';
import { AccountMenu } from '../../organisms';
import { cssVar, smallScreenQuery } from '../../primitives';
import { dashboard, notebookList } from '../../styles';

const dashboardTopbarWrapperStyles = css({
  padding: `
    ${dashboard.topPadding}
    ${notebookList.horizontalPadding}
  `,

  display: 'flex',
  justifyContent: 'space-between',
  columnGap: '32px',

  flexWrap: 'wrap-reverse',
  rowGap: '32px',
  [smallScreenQuery]: {
    borderTop: `1px solid ${cssVar('strongerHighlightColor')}`,
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    backgroundColor: cssVar('backgroundColor'),
  },
});
const leftStyles = css({
  display: 'grid',
  alignItems: 'baseline',
  [smallScreenQuery]: {
    padding: '16px 16.5px',
    borderRadius: '6px',
  },
});
const rightStyles = css({
  display: 'grid',
  gridAutoFlow: 'column',
  alignItems: 'center',
  columnGap: '16px',
  [smallScreenQuery]: {
    display: 'none',
  },
});

type DashboardTopbarProps = Pick<
  ComponentProps<typeof NotebookListHeader>,
  'numberOfNotebooks'
> &
  Pick<ComponentProps<typeof AccountAvatar>, 'name'> &
  ComponentProps<typeof AccountMenu> & {
    readonly onCreateNotebook?: () => void;

    readonly onPointerEnter?: () => void;
  };

export const DashboardTopbar = ({
  numberOfNotebooks,

  onCreateNotebook = noop,

  name,
  email,
  onLogout,

  onPointerEnter,
}: DashboardTopbarProps): ReturnType<React.FC> => {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleMenuOpen = useCallback(() => setMenuOpen((o) => !o), []);

  return (
    <div
      css={css({
        [smallScreenQuery]: {
          backgroundColor: cssVar('highlightColor'),
        },
      })}
    >
      <div css={dashboardTopbarWrapperStyles} onPointerEnter={onPointerEnter}>
        <div css={leftStyles}>
          <NotebookListHeader
            Heading="h1"
            numberOfNotebooks={numberOfNotebooks}
          />
        </div>
        <div css={rightStyles}>
          <Button type="primary" size="extraSlim" onClick={onCreateNotebook}>
            Create Notebook
          </Button>
          <div css={{ position: 'relative' }}>
            <AccountAvatar
              menuOpen={menuOpen}
              name={name}
              onClick={toggleMenuOpen}
            />
            {menuOpen && (
              <div
                css={{
                  position: 'absolute',
                  minWidth: '120px',
                  width: 'max-content',
                  maxWidth: '50vw',
                  top: 'calc(100% + 8px)',
                  right: 0,
                }}
              >
                <AccountMenu name={name} email={email} onLogout={onLogout} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
