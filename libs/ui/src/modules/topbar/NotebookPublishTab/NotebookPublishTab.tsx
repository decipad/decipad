/* eslint-disable complexity */
/* eslint-disable decipad/css-prop-named-variable */
/* eslint-disable camelcase */
import { ClientEventsContext } from '@decipad/client-events';
import { FC, useContext, useMemo, useRef, useState } from 'react';
import CopyToClipboard from 'react-copy-to-clipboard';
import { Globe, Link, Lock, Refresh, Trash } from '../../../icons';
import {
  Button,
  Dot,
  SidebarIcon,
  Spinner,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  Tooltip,
} from '../../../shared';

import { useCurrentWorkspaceStore } from '@decipad/react-contexts';

import { useToast } from '@decipad/toast';
import { cssVar } from 'libs/ui/src/primitives';
import { PublishControls } from './PublishControls';
import * as S from './styles';
import { aliasInputStyles } from './styles';

type UIState = 'initial' | 'link-created';

/**
 * Publishing controls UI.
 *
 * Only visible to admins of the notebook.
 */
export const NotebookPublishTab: FC<S.NotebookPublishTabProps> = ({
  notebookId,
  notebookName,
  isAdmin,
  publishingState,
  publishedVersionState,
  buildLink,
  onUpdatePublish,
  onPublish,
  onUpdateAllowDuplicate,
  onUpsertAlias,
  allowDuplicate,
  isPremium,
  currentSnapshot,
}) => {
  const isPublic = publishingState === 'PUBLICLY_HIGHLIGHTED';
  const toast = useToast();

  const [linkTypeTab, setLinkTypeTab] = useState<'public' | 'private'>(
    isPremium ? 'private' : 'public'
  );

  const [newAliasAllowDuplicate, setNewAliasAllowDuplicate] = useState(false);

  const clientEvent = useContext(ClientEventsContext);
  const initialName = notebookName.toLocaleLowerCase();

  const [privateSharingUiState, setPrivateSharingUiState] =
    useState<UIState>('initial');

  const [aliasName, setAliasName] = useState(initialName);
  const aliasUrl = useMemo(() => {
    return aliasName
      .toLocaleLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  }, [aliasName]);
  const aliasIdRef = useRef<string | undefined>(undefined);

  const upsertAlias = async (newAlias: string) => {
    if (newAlias.length > 2 && !updating) {
      const { id } = await onUpsertAlias(
        notebookId,
        aliasName,
        aliasIdRef.current,
        canBeDuplicated: newAliasAllowDuplicate
      );
      if (aliasIdRef.current == null && id) {
        aliasIdRef.current = id;
      }
    }
  };

  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();

  const [updating, setUpdating] = useState(false);

  const refreshButton = (
    <Tooltip
      hoverOnly
      trigger={
        <div>
          <Button
            onClick={async () => {
              setUpdating(true);
              await onPublish(notebookId);
              toast('Published version has been updated', 'info');
              setUpdating(false);
            }}
            styles={S.iconButtonStyles}
            disabled={updating}
          >
            {updating ? <Spinner /> : <Refresh />}
          </Button>
        </div>
      }
    >
      <p>Update published version</p>
    </Tooltip>
  );

  const deleteButton = (
    <Tooltip
      hoverOnly
      trigger={
        <div>
          <Button
            styles={S.iconButtonStyles}
            onClick={() => {
              onUpdatePublish(notebookId, 'PRIVATE');
              toast('Link unshared', 'info');
            }}
            disabled={updating}
          >
            <Trash />
          </Button>
        </div>
      }
    >
      <p>Delete link</p>
    </Tooltip>
  );

  const copyToClipboardButton = (
    <CopyToClipboard
      text={buildLink()}
      options={{ format: 'text/plain' }}
      onCopy={() => {
        toast('Link copied to clipboard', 'info');
        clientEvent({
          segmentEvent: {
            type: 'action',
            action: 'Notebook Share Link Copied',
            props: {
              analytics_source: 'frontend',
            },
          },
        });
      }}
    >
      <Button
        styles={{
          color: cssVar('textDefault'),
          display: 'inline-flex',
          gap: 8,
        }}
        testId="copy-published-link"
        disabled={updating}
      >
        {updating ? (
          <Spinner />
        ) : (
          <>
            <span>
              <Link />
            </span>
            <span>Copy link</span>
          </>
        )}
      </Button>
    </CopyToClipboard>
  );

  const lastSharedDate = (
    <S.PublishedDate
      currentSnapshot={currentSnapshot}
      publishedVersionState={publishedVersionState}
    ></S.PublishedDate>
  );

  return (
    <div css={S.innerPopUpStyles}>
      {isAdmin && (
        <>
          <S.BasicGap>
            <S.PublishingWriting />
          </S.BasicGap>
          <TabsRoot defaultValue={linkTypeTab} onValueChange={setLinkTypeTab}>
            <TabsList fullWidth>
              <TabsTrigger
                testId="public-link-tab"
                name="public"
                trigger={{
                  children: (
                    <SidebarIcon description={'Public Link'} icon={<Globe />} />
                  ),
                  label: 'Public',
                  disabled: false,
                }}
              />
              <TabsTrigger
                testId="private-link-tab"
                name="private"
                trigger={{
                  children: (
                    <SidebarIcon description={'Private Link'} icon={<Lock />} />
                  ),
                  label: 'Private',
                  disabled: false,
                }}
              />
            </TabsList>
            <TabsContent name="public">
              <S.TabContents>
                <S.TabDescription>
                  Anyone can view this notebook. It can appear in search engine
                  results and in the notebook gallery on our website.
                </S.TabDescription>
                <PublishControls
                  notebookId={notebookId}
                  isPremium={isPremium}
                  allowDuplicate={allowDuplicate}
                  publishedStatus={publishingState}
                  onChangeAllowDuplicate={onUpdateAllowDuplicate}
                />
                {
                  <>
                    {publishedVersionState === 'unpublished-changes' && (
                      <span css={S.publishNewChangesStyles}>
                        <Dot noBorder size={8} position="relative" />
                        {lastSharedDate}
                      </span>
                    )}
                    <S.ButtonFlexContainer>
                      {!isPublic && (
                        <Button
                          type="tertiaryAlt"
                          onClick={async () => {
                            setUpdating(true);
                            await onUpdatePublish(
                              notebookId,
                              'PUBLICLY_HIGHLIGHTED'
                            );
                            await onPublish(notebookId);
                            toast('Link created', 'success');
                            clientEvent({
                              segmentEvent: {
                                type: 'action',
                                action: 'Notebook shared (public)',
                                props: {
                                  analytics_source: 'frontend',
                                },
                              },
                            });
                            setUpdating(false);
                          }}
                          disabled={updating}
                        >
                          {updating && <Spinner />} Create link
                        </Button>
                      )}
                      {isPublic && (
                        <>
                          {deleteButton}
                          {publishedVersionState !== 'up-to-date' &&
                            refreshButton}
                          {copyToClipboardButton}
                        </>
                      )}
                    </S.ButtonFlexContainer>
                  </>
                }
              </S.TabContents>
            </TabsContent>
            <TabsContent name="private">
              <S.TabContents>
                {privateSharingUiState === 'link-created' ? (
                  <S.TabDescription>
                    Your link {aliasUrl} is now active. Edit it below.
                  </S.TabDescription>
                ) : (
                  <S.TabDescription>
                    Only people with the link can view this document. You can
                    gather basic analytics on who views the document.
                  </S.TabDescription>
                )}

                {isPremium ? (
                  <>
                    {privateSharingUiState === 'link-created' && (
                      <S.LabelAndInputContainer>
                        <S.Label>Link Name</S.Label>
                        <input
                          type="text"
                          css={aliasInputStyles}
                          value={aliasName}
                          onChange={(e) => {
                            const newAlias = e.target.value;
                            setAliasName(newAlias);
                          }}
                          disabled={updating}
                        />
                        <S.Label>
                          https://app.decipad.com/n/
                          <S.StrongText>{aliasUrl}</S.StrongText>
                        </S.Label>
                      </S.LabelAndInputContainer>
                    )}
                    {privateSharingUiState === 'link-created' && (
                      <PublishControls
                        notebookId={notebookId}
                        allowDuplicate={newAliasAllowDuplicate}
                        isPremium={isPremium}
                        publishedStatus={publishingState}
                        onChangeAllowDuplicate={async (_, newActive) =>
                          setNewAliasAllowDuplicate(newActive)
                        }
                        linkType="private"
                      />
                    )}
                    {privateSharingUiState === 'initial' && (
                      <S.ButtonFlexContainer>
                        <Button
                          onClick={() => {
                            setUpdating(true);
                            upsertAlias(aliasName);
                            onUpdatePublish(notebookId, 'PUBLIC');
                            toast('Link created', 'success');
                            clientEvent({
                              segmentEvent: {
                                type: 'action',
                                action: 'Notebook shared (private)',
                                props: {
                                  analytics_source: 'frontend',
                                },
                              },
                            });
                            setUpdating(false);
                            setPrivateSharingUiState('link-created');
                          }}
                          disabled={updating}
                        >
                          {updating && <Spinner />}
                          Create link
                        </Button>
                      </S.ButtonFlexContainer>
                    )}
                    {privateSharingUiState === 'link-created' && (
                      <S.ButtonFlexContainer>
                        <Button
                          onClick={async () => {
                            upsertAlias(aliasName).finally(() => {
                              toast('Link saved', 'success');
                              setPrivateSharingUiState('initial');
                              setAliasName(initialName);
                              aliasIdRef.current = undefined;
                            });
                          }}
                        >
                          Save
                        </Button>
                      </S.ButtonFlexContainer>
                    )}
                  </>
                ) : (
                  <S.ButtonFlexContainer>
                    <Button
                      onClick={() => setIsUpgradeWorkspaceModalOpen(true)}
                      type="primaryBrand"
                    >
                      Upgrade to share a private link
                    </Button>
                  </S.ButtonFlexContainer>
                )}
              </S.TabContents>
            </TabsContent>
          </TabsRoot>
        </>
      )}
    </div>
  );
};
