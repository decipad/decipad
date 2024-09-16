/* eslint-disable complexity */
/* eslint-disable decipad/css-prop-named-variable */
/* eslint-disable camelcase */
import { ClientEventsContext } from '@decipad/client-events';
import { FC, ReactNode, useContext, useMemo, useRef, useState } from 'react';
import CopyToClipboard from 'react-copy-to-clipboard';
import {
  CaretDown,
  Check,
  Globe,
  Link,
  Lock,
  Refresh,
  Trash,
  World,
} from '../../../icons';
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

import { isFlagEnabled } from '@decipad/feature-flags';
import { Publish_State } from '@decipad/graphql-client';
import { useToast } from '@decipad/toast';
import * as Popover from '@radix-ui/react-popover';
import { cssVar } from 'libs/ui/src/primitives';
import { PublishControls } from './PublishControls';
import * as S from './styles';
import { aliasInputStyles } from './styles';

const PublishingTextMap: Record<Publish_State, string> = {
  PUBLICLY_HIGHLIGHTED: 'Public on the web',
  PUBLIC: 'Private URL',
  PRIVATE: 'Not Published',
};

const PublishingIconMap: Record<Publish_State, ReactNode> = {
  PUBLICLY_HIGHLIGHTED: <World />,
  PUBLIC: <Link />,
  PRIVATE: <Lock />,
};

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
  const isPrivatelyShared = publishingState === 'PUBLIC';
  const toast = useToast();

  const [linkTypeTab, setLinkTypeTab] = useState<'public' | 'private'>(
    isPremium ? 'private' : 'public'
  );

  const clientEvent = useContext(ClientEventsContext);

  const [aliasName, setAliasName] = useState(notebookName.toLocaleLowerCase());
  const aliasUrl = useMemo(() => {
    return aliasName
      .toLocaleLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  }, [aliasName]);
  const aliasIdRef = useRef<string | undefined>(undefined);

  const setInputAndUpsertAlias = async (newAlias: string) => {
    setAliasName(newAlias);
    if (newAlias.length > 2 && !updating) {
      const { id } = await onUpsertAlias(
        notebookId,
        aliasName,
        aliasIdRef.current
      );
      if (aliasIdRef.current == null && id) {
        aliasIdRef.current = id;
      }
    }
  };

  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();

  const isPublished = publishingState !== 'PRIVATE';

  const [copiedPublicStatusVisible, setCopiedPublicStatusVisible] =
    useState(false);

  const [open, setOpen] = useState(false);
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
            }}
            disabled={updating}
          >
            <Trash />
          </Button>
        </div>
      }
    >
      <p>
        {isPrivatelyShared ? 'Delete private link' : 'Make document private'}
      </p>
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
        <span>
          <Link />
        </span>
        <span>Copy link</span>
      </Button>
    </CopyToClipboard>
  );

  const lastSharedDate = (
    <S.PublishedDate
      currentSnapshot={currentSnapshot}
      publishedVersionState={publishedVersionState}
    ></S.PublishedDate>
  );

  const oldShareDelete = (
    <>
      <S.BasicGap css={S.HackyButNeededZIndexStyles}>
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger>
            <div css={S.triggerStyles} data-testid="publish-dropdown">
              <div css={S.triggerTitleIconStyles}>
                {PublishingIconMap[publishingState]}
                {PublishingTextMap[publishingState]}
              </div>
              {isAdmin && <CaretDown />}
            </div>
          </Popover.Trigger>
          <Popover.Content>
            <div css={S.publishModeWrapper}>
              <div
                css={S.publishMode}
                aria-selected={publishingState === 'PRIVATE'}
                onClick={() => {
                  setOpen(false);
                  onUpdatePublish(notebookId, 'PRIVATE');
                }}
              >
                <div>
                  <p>
                    {PublishingIconMap.PRIVATE}
                    {PublishingTextMap.PRIVATE}
                  </p>
                  <span>
                    This notebook is only accessible to collaborators and
                    workspace members.
                  </span>
                </div>
                {publishingState === 'PRIVATE' && <Check />}
              </div>

              <div
                css={S.publishMode}
                aria-selected={publishingState === 'PUBLICLY_HIGHLIGHTED'}
                onClick={() => {
                  setOpen(false);
                  onUpdatePublish(notebookId, 'PUBLICLY_HIGHLIGHTED');
                }}
                data-testid="publish-public"
              >
                <div>
                  <p>
                    {PublishingIconMap.PUBLICLY_HIGHLIGHTED}
                    {PublishingTextMap.PUBLICLY_HIGHLIGHTED}
                  </p>
                  <span>
                    Anyone can view this notebook. It will show up in search
                    engines, on your profile and in the notebook gallery on our
                    website.
                  </span>
                </div>
                {publishingState === 'PUBLICLY_HIGHLIGHTED' && <Check />}
              </div>

              <div
                css={S.publishMode}
                aria-selected={publishingState === 'PUBLIC'}
                data-testid="publish-private-url"
                onClick={() => {
                  if (isPremium) {
                    setOpen(false);
                    onUpdatePublish(notebookId, 'PUBLIC');
                  } else {
                    setIsUpgradeWorkspaceModalOpen(true);
                  }
                }}
              >
                <div>
                  <p>
                    {PublishingIconMap.PUBLIC}
                    {PublishingTextMap.PUBLIC}
                    {!isPremium && (
                      <S.Badge data-testid="upgrade-badge">Upgrade</S.Badge>
                    )}
                  </p>
                  <span>
                    Only people you share the link with can view this document.
                    It will not show up in search engines or on your profile, or
                    in the notebook gallery on our website.{' '}
                  </span>
                </div>
                {publishingState === 'PUBLIC' && <Check />}
              </div>
            </div>
          </Popover.Content>
        </Popover.Root>
        <PublishControls
          notebookId={notebookId}
          publishedStatus={publishingState}
          allowDuplicate={allowDuplicate}
          isPremium={isPremium}
          onChangeAllowDuplicate={onUpdateAllowDuplicate}
        />
      </S.BasicGap>

      {isPublished && (
        <S.BasicGap>
          <S.PublishedDate
            currentSnapshot={currentSnapshot}
            publishedVersionState={publishedVersionState}
          />
          {isAdmin && publishedVersionState !== 'up-to-date' && (
            <div css={S.groupStyles}>
              <div css={S.horizontalGroupStyles}>
                <Button
                  size="extraSlim"
                  onClick={() => onPublish(notebookId)}
                  testId="publish-changes"
                  disabled={updating}
                >
                  <span css={S.publishNewChangesStyles}>
                    {publishedVersionState === 'unpublished-changes' &&
                      !open && <Dot noBorder size={8} position="relative" />}
                    {'Updated shared document'}
                  </span>
                </Button>
              </div>
            </div>
          )}
          {
            <div css={S.groupStyles}>
              <div css={S.clipboardWrapperStyles}>
                <div css={S.copyButtonStyles}>
                  <Tooltip
                    variant="small"
                    open={copiedPublicStatusVisible}
                    usePortal={false}
                    trigger={
                      <div>
                        <CopyToClipboard
                          text={buildLink()}
                          options={{ format: 'text/plain' }}
                          onCopy={() => {
                            setCopiedPublicStatusVisible(true);
                            setTimeout(() => {
                              setCopiedPublicStatusVisible(false);
                            }, 1000);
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
                          <button
                            aria-roledescription="copy url to clipboard"
                            data-testid="copy-published-link"
                            css={S.copyInnerButtonStyles}
                            disabled={updating}
                          >
                            <Link />
                            <span>Copy</span>
                          </button>
                        </CopyToClipboard>
                      </div>
                    }
                  >
                    <p>Copied!</p>
                  </Tooltip>
                </div>
                <p css={S.padLinkTextStyles}>
                  {buildLink().replace(/https?:\/\//, '')}
                </p>
              </div>
            </div>
          }
        </S.BasicGap>
      )}
    </>
  );

  return (
    <div css={S.innerPopUpStyles}>
      {isAdmin && (
        <>
          <S.BasicGap>
            <S.PublishingWriting />
          </S.BasicGap>
          {isFlagEnabled('PRIVATE_LINK_ANALYTICS') ? (
            <TabsRoot defaultValue={linkTypeTab} onValueChange={setLinkTypeTab}>
              <TabsList fullWidth>
                <TabsTrigger
                  testId="public-link-tab"
                  name="public"
                  trigger={{
                    children: (
                      <SidebarIcon
                        description={'Public Link'}
                        icon={<Globe />}
                      />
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
                      <SidebarIcon
                        description={'Private Link'}
                        icon={<Lock />}
                      />
                    ),
                    label: 'Private',
                    disabled: false,
                  }}
                />
              </TabsList>
              <TabsContent name="public">
                <S.TabContents>
                  <S.TabDescription>
                    Anyone can view this notebook. It can appear in search
                    engine results and in the notebook gallery on our website.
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
                          {!open && (
                            <Dot noBorder size={8} position="relative" />
                          )}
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
                              setUpdating(false);
                            }}
                            disabled={updating}
                          >
                            Create link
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
                  <S.TabDescription>
                    Only people with the link can view this document. You can
                    gather basic analytics on who views the document.
                  </S.TabDescription>
                  {!isPrivatelyShared && (
                    <S.ButtonFlexContainer>
                      {isPremium ? (
                        <Button
                          onClick={() => {
                            onUpdatePublish(notebookId, 'PUBLIC');
                          }}
                          disabled={updating}
                        >
                          Create link
                        </Button>
                      ) : (
                        <Button
                          onClick={() => setIsUpgradeWorkspaceModalOpen(true)}
                          type="primaryBrand"
                        >
                          Upgrade to share a private link
                        </Button>
                      )}
                    </S.ButtonFlexContainer>
                  )}
                  {isPrivatelyShared && (
                    <>
                      <S.LabelAndInputContainer>
                        <S.Label>Link Name</S.Label>
                        <input
                          type="text"
                          css={aliasInputStyles}
                          value={aliasName}
                          onChange={(e) =>
                            setInputAndUpsertAlias(e.target.value)
                          }
                          disabled={updating}
                        />
                        <S.Label>
                          https://app.decipad.com/n/
                          <S.StrongText>{aliasUrl}</S.StrongText>
                        </S.Label>
                      </S.LabelAndInputContainer>
                      <PublishControls
                        notebookId={notebookId}
                        allowDuplicate={allowDuplicate}
                        isPremium={isPremium}
                        publishedStatus={publishingState}
                        onChangeAllowDuplicate={onUpdateAllowDuplicate}
                        linkType="private"
                      />
                      <S.ButtonFlexContainer>
                        {deleteButton}
                        {publishedVersionState !== 'up-to-date' &&
                          refreshButton}
                        {copyToClipboardButton}
                      </S.ButtonFlexContainer>
                    </>
                  )}
                </S.TabContents>
              </TabsContent>
            </TabsRoot>
          ) : (
            oldShareDelete
          )}
        </>
      )}
    </div>
  );
};
