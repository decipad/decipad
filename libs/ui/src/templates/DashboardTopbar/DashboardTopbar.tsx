import { isFlagEnabled } from '@decipad/feature-flags';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useParams } from 'react-router-dom';
import { Button } from '../../atoms';
import { Plus, Chat } from '../../icons';
import { SearchBar } from '../../molecules';
import { NotificationCenterPopUp } from '../../organisms';
import { cssVar, smallScreenQuery } from '../../primitives';
import { dashboard, notebookList } from '../../styles';

type DashboardTopbarProps = {
  readonly onCreateNotebook?: () => void;

  readonly onPointerEnter?: () => void;
};

export const DashboardTopbar = ({
  onCreateNotebook = noop,

  onPointerEnter,
}: DashboardTopbarProps): ReturnType<React.FC> => {
  const { '*': maybeWorkspaceFolder } = useParams();
  const displaySearchBoxBorder =
    isFlagEnabled('DASHBOARD_SEARCH') && maybeWorkspaceFolder === '';
  return (
    <div
      css={css({
        [smallScreenQuery]: {
          backgroundColor: cssVar('highlightColor'),
        },
      })}
    >
      <div
        css={[
          dashboardTopbarWrapperStyles,
          displaySearchBoxBorder && {
            borderBottom: `1px solid ${cssVar('borderColor')}`,
            [smallScreenQuery]: {
              borderBottom: 0,
            },
          },
        ]}
        onPointerEnter={onPointerEnter}
      >
        <div css={leftStyles}>
          <SearchBar />
        </div>
        <div css={rightStyles}>
          <NotificationCenterPopUp />
          <Button type="secondary" size="extraSlim" onClick={onCreateNotebook}>
            <div
              css={{
                display: 'inline-flex',
                gap: 8,
                flexDirection: 'row',
                flexWrap: 'nowrap',
                alignItems: 'center',
                alignContent: 'center',
                justifyContent: 'center',
                width: 'max-content',
              }}
            >
              <span css={{ height: '18px', width: '18px' }}>
                <Chat />
              </span>
              <span>Feedback</span>
            </div>
          </Button>
          <Button
            type="primaryBrand"
            size="extraSlim"
            onClick={onCreateNotebook}
          >
            <div
              css={{
                display: 'inline-flex',
                gap: 8,
                flexDirection: 'row',
                flexWrap: 'nowrap',
                alignItems: 'center',
                alignContent: 'center',
                justifyContent: 'center',
                width: 'max-content',
              }}
            >
              <span css={{ height: '18px', width: '18px' }}>
                <Plus />
              </span>
              <span>New Notebook</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

const dashboardTopbarWrapperStyles = css({
  padding: `
    ${dashboard.topPadding}
    ${notebookList.horizontalPadding}
  `,

  display: 'flex',
  justifyContent: 'space-between',
  columnGap: '32px',
  rowGap: '32px',
  [smallScreenQuery]: {
    borderTop: `1px solid ${cssVar('borderColor')}`,
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    backgroundColor: cssVar('backgroundColor'),
  },
});
const leftStyles = css({
  display: 'grid',
  width: '100%',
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
  columnGap: '10px',
  [smallScreenQuery]: {
    display: 'none',
  },
});
