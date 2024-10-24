import { useActiveTabId } from '@decipad/editor-hooks';
import { GetNotebookMetaQuery } from '@decipad/graphql-client';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { css } from '@emotion/react';
import * as Popover from '@radix-ui/react-popover';
import { Chat, Duplicate, LineChart, Link, Trash } from 'libs/ui/src/icons';
import {
  cssVar,
  p12Medium,
  p13Regular,
  p14Medium,
  p14Regular,
} from 'libs/ui/src/primitives';

import { useNotebookMetaData } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { Tooltip } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { format, fromUnixTime } from 'date-fns';
import { aliasUrl } from 'libs/ui/src/utils/publishing';
import { FC } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';

type NotebookAliasesProps = {
  notebookId: string;
  notebookName: string;
  aliases: NonNullable<GetNotebookMetaQuery['getPadById']>['aliases'];
  onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];
};

const wrapperStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  backgroundColor: cssVar('backgroundMain'),
  borderRadius: '16px',
  padding: '16px',
});

const headerStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

const titleStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
});

const bodyStyles = css(p13Regular, {
  color: cssVar('textSubdued'),
});

const itemStyles = css({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px',
});

const aliasContainerStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  overflow: 'hidden',
  flexGrow: 1,
});

const aliasStyles = css(p14Regular, {
  color: cssVar('textHeavy'),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const copyButtonStyles = css({
  display: 'flex',
  alignItems: 'center',
  padding: '4px',
  borderRadius: '4px',
  backgroundColor: 'transparent',
  color: cssVar('textSubdued'),
  cursor: 'pointer',
  flexShrink: 0,

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
    color: cssVar('textDefault'),
  },
});

const copyIconStyles = css({
  display: 'grid',
  height: '14px',
  width: '14px',
  color: cssVar('textSubdued'),
});

const actionContainerStyles = css({
  display: 'flex',
  gap: 4,
  alignItems: 'center',
});

const insightContainerStyles = css({
  display: 'flex',
  flexDirection: 'row-reverse',
  gap: 1,
  borderRadius: '6px',
  overflow: 'hidden',
});

const insightStyles = css(p12Medium, {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  padding: '5px 8px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  cursor: 'pointer',
});

const insightIconStyles = css({
  display: 'grid',
  height: '14px',
  width: '14px',
});

const deleteButtonStyles = css({
  display: 'grid',
  height: '24px',
  width: '24px',
  padding: '5px',
  borderRadius: '6px',
  backgroundColor: cssVar('backgroundDefault'),
  color: cssVar('textHeavy'),
  cursor: 'pointer',

  '&:hover': {
    color: cssVar('textDefault'),
  },
});

const dataPopoverStyles = css({
  width: 360,
  padding: '8px',
  backgroundColor: cssVar('backgroundMain'),
  borderRadius: '6px',
  color: cssVar('textHeavy'),
  border: `1px solid ${cssVar('borderDefault')}`,
});

const eventDataItemStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 0',
  borderBottom: `1px solid ${cssVar('borderSubdued')}`,
});

const eventDataItemTitleStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
  display: 'flex',
  gap: 4,
});

const eventDataItemDateStyles = css(p14Regular, {
  color: cssVar('textSubdued'),
});

const eventDataItemMetaStyles = css(p14Medium, {
  color: cssVar('textSubdued'),
});

export const NotebookAliases: FC<NotebookAliasesProps> = ({
  notebookId,
  notebookName,
  aliases,
  onRemoveAlias,
}) => {
  const activeTabId = useActiveTabId();
  const toast = useToast();

  const sidebarData = useNotebookMetaData((state) => ({
    toggleSidebar: state.toggleSidebar,
  }));

  const link = (aliasId: string, aliasCuteHref?: string) =>
    isServerSideRendering()
      ? ''
      : new URL(
          notebooks({}).notebook({
            notebook: { id: notebookId, name: aliasCuteHref || notebookName },
            tab: activeTabId,
            alias: aliasId,
          }).$,
          window.location.origin
        ).toString();

  if (aliases.length === 0) {
    return null;
  }

  return (
    <div css={wrapperStyles}>
      <div css={headerStyles}>
        <p css={titleStyles}>Link analytics</p>
        <p css={bodyStyles}>
          Manage your created links, keep an eye on the interactions and
          insights generated from them.
        </p>
      </div>
      {aliases.map(({ alias, id, canBeDuplicated, annotations, events }) => {
        const aliasHref = aliasUrl(alias);
        return (
          <div key={id} css={itemStyles}>
            <div css={aliasContainerStyles}>
              <span css={aliasStyles}>{alias}</span>{' '}
              <CopyToClipboard text={link(id, aliasHref)}>
                <Tooltip
                  variant="small"
                  trigger={
                    <button
                      css={copyButtonStyles}
                      onClick={() => toast('Link copied', 'info')}
                    >
                      <span css={copyIconStyles}>
                        <Link />
                      </span>
                    </button>
                  }
                >
                  Copy link
                </Tooltip>
              </CopyToClipboard>
            </div>

            <div css={actionContainerStyles}>
              <div css={insightContainerStyles}>
                <Tooltip
                  variant="small"
                  trigger={
                    <div
                      css={insightStyles}
                      onClick={() =>
                        sidebarData.toggleSidebar({ type: 'annotations' })
                      }
                    >
                      <span css={insightIconStyles}>
                        <Chat />
                      </span>
                      <span>{annotations?.length || 0}</span>
                    </div>
                  }
                >
                  Comments
                </Tooltip>

                {canBeDuplicated && (
                  <Tooltip
                    variant="small"
                    trigger={
                      <div css={insightStyles} onClick={noop}>
                        <span css={insightIconStyles}>
                          <Duplicate />
                        </span>
                        <span>{annotations?.length || 0}</span>
                      </div>
                    }
                  >
                    Copies
                  </Tooltip>
                )}

                <Popover.Root>
                  <Popover.Trigger>
                    <Tooltip
                      variant="small"
                      trigger={
                        <div css={insightStyles}>
                          <span css={insightIconStyles}>
                            <LineChart />
                          </span>
                          <span>{events?.length || 0}</span>
                        </div>
                      }
                    >
                      Analytics
                    </Tooltip>
                  </Popover.Trigger>

                  <Popover.Content
                    avoidCollisions={true}
                    css={dataPopoverStyles}
                    sideOffset={4}
                    hideWhenDetached={true}
                    sticky="always"
                  >
                    {events &&
                      events.map(
                        ({
                          name,
                          created_at: createdAt,
                          meta,
                          id: eventId,
                        }) => (
                          <div css={eventDataItemStyles} key={eventId}>
                            <p css={eventDataItemTitleStyles}>
                              <span>{name}</span>
                              <span css={eventDataItemDateStyles}>
                                {format(
                                  fromUnixTime(createdAt / 1000),
                                  `MMM do`
                                )}
                              </span>
                            </p>
                            <p css={eventDataItemMetaStyles}>{meta}</p>
                          </div>
                        )
                      )}
                  </Popover.Content>
                </Popover.Root>
              </div>
              <button
                css={deleteButtonStyles}
                onClick={() => onRemoveAlias(id)}
              >
                <Trash />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
