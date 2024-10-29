/* eslint-disable decipad/css-prop-named-variable */
import { useActiveTabId } from '@decipad/editor-hooks';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { useToast } from '@decipad/toast';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { Chat, Duplicate, LineChart, Link, Trash } from 'libs/ui/src/icons';
import { Tooltip } from 'libs/ui/src/shared/atoms';
import { aliasUrl } from 'libs/ui/src/utils/publishing';
import { FC } from 'react';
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
        return (
          <div key={id} css={S.itemStyles}>
            <div css={S.aliasContainerStyles}>
              <span css={S.aliasStyles}>{alias}</span>{' '}
              <CopyToClipboard text={link(id, aliasHref)}>
                <Tooltip
                  variant="small"
                  trigger={
                    <button
                      css={S.copyButtonStyles}
                      onClick={() => {
                        toast('Link copied', 'info');
                      }}
                    >
                      <span css={S.copyIconStyles}>
                        <Link />
                      </span>
                    </button>
                  }
                >
                  Copy link
                </Tooltip>
              </CopyToClipboard>
            </div>

            <div css={S.actionContainerStyles}>
              <div css={S.insightContainerStyles}>
                <Tooltip
                  variant="small"
                  trigger={
                    <div
                      css={S.insightStyles}
                      onClick={() =>
                        sidebarData.toggleSidebar({ type: 'annotations' })
                      }
                    >
                      <span css={S.insightIconStyles}>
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
                      <div css={S.insightStyles} onClick={noop}>
                        <span css={S.insightIconStyles}>
                          <Duplicate />
                        </span>
                        <span>{annotations?.length || 0}</span>
                      </div>
                    }
                  >
                    Duplicates
                  </Tooltip>
                )}

                <Tooltip
                  variant="small"
                  wrapperStyles={css({ cursor: 'pointer' })}
                  trigger={
                    <div
                      css={S.insightStyles}
                      onClick={() =>
                        setOpenLinkAlias({ ...aliasMeta, tab: 'analytics' })
                      }
                    >
                      <span css={S.insightIconStyles}>
                        <LineChart />
                      </span>
                      <span>{events?.length || 0}</span>
                    </div>
                  }
                >
                  Analytics
                </Tooltip>
              </div>
              <button
                css={S.deleteButtonStyles}
                onClick={() => onRemoveAlias(id)}
              >
                <Trash />
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
};
