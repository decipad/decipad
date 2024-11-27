/* eslint-disable decipad/css-prop-named-variable */
import { ClientEventsContext } from '@decipad/client-events';
import { useActiveTabId } from '@decipad/editor-hooks';
import { NotebookEventName, VALID_NOTEBOOK_EVENTS } from '@decipad/interfaces';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { useToast } from '@decipad/toast';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { Chat, Duplicate, LineChart, Link, Trash } from 'libs/ui/src/icons';
import { Tooltip } from 'libs/ui/src/shared/atoms';
import { aliasUrl } from 'libs/ui/src/utils/publishing';
import { FC, useContext } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import * as S from './styles';
import { NotebookAliasesListProps } from './types';

export const NotebookAliasesList: FC<NotebookAliasesListProps> = ({
  notebookId,
  notebookName,
  aliases,
  setOpenLinkAlias,
  onRemoveAlias,
}) => {
  const activeTabId = useActiveTabId();
  const toast = useToast();
  const clientEvent = useContext(ClientEventsContext);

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
    <>
      {aliases.map((aliasMeta) => {
        const { alias, id, canBeDuplicated, annotations, events } = aliasMeta;
        const aliasHref = aliasUrl(alias);

        const _events =
          aliasMeta.events?.map((event) => ({
            ...event,
            ...(VALID_NOTEBOOK_EVENTS.includes(event.name as NotebookEventName)
              ? {}
              : { unsupportedEvent: true as const }),
          })) || [];

        return (
          <S.Item key={id}>
            <S.AliasContainer>
              <S.Alias>{alias}</S.Alias>
              <Tooltip
                variant="small"
                trigger={
                  <CopyToClipboard
                    text={link(id, aliasHref)}
                    onCopy={() => {
                      toast('Link copied to clipboard', 'info');
                      clientEvent({
                        segmentEvent: {
                          type: 'action',
                          action: 'Notebook Private Share Link Copied',
                          props: {
                            notebook_id: notebookId,
                            analytics_source: 'frontend',
                          },
                        },
                      });
                    }}
                    options={{ format: 'text/plain' }}
                  >
                    <S.CopyButton>
                      <S.InsightIcon>
                        <Link />
                      </S.InsightIcon>
                    </S.CopyButton>
                  </CopyToClipboard>
                }
              >
                Copy link
              </Tooltip>
            </S.AliasContainer>

            <S.ActionContainer>
              <S.InsightContainer>
                <Tooltip
                  variant="small"
                  trigger={
                    <S.Insight
                      onClick={() =>
                        sidebarData.toggleSidebar({ type: 'annotations' })
                      }
                    >
                      <S.InsightIcon>
                        <Chat />
                      </S.InsightIcon>
                      <span>{annotations?.length || 0}</span>
                    </S.Insight>
                  }
                >
                  Comments
                </Tooltip>

                {canBeDuplicated && (
                  <Tooltip
                    variant="small"
                    trigger={
                      <S.Insight onClick={noop}>
                        <S.InsightIcon>
                          <Duplicate />
                        </S.InsightIcon>
                        <span>{annotations?.length || 0}</span>
                      </S.Insight>
                    }
                  >
                    Duplicates
                  </Tooltip>
                )}

                <Tooltip
                  variant="small"
                  wrapperStyles={css({ cursor: 'pointer' })}
                  trigger={
                    <S.Insight
                      onClick={() => {
                        setOpenLinkAlias({
                          ...aliasMeta,
                          events: _events,
                          tab: 'analytics',
                        });
                      }}
                    >
                      <S.InsightIcon>
                        <LineChart />
                      </S.InsightIcon>
                      <span>{events?.length || 0}</span>
                    </S.Insight>
                  }
                >
                  Analytics
                </Tooltip>
              </S.InsightContainer>
              <S.DeleteButton onClick={() => onRemoveAlias(id)}>
                <Trash />
              </S.DeleteButton>
            </S.ActionContainer>
          </S.Item>
        );
      })}
    </>
  );
};
