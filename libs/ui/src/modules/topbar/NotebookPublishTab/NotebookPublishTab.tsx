/* eslint-disable complexity */
/* eslint-disable decipad/css-prop-named-variable */
/* eslint-disable camelcase */
import { CaretDown, Check, Globe, Link, Lock, World } from '../../../icons';
import {
  Button,
  Dot,
  SidebarIcon,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  Tooltip,
} from '../../../shared';
import CopyToClipboard from 'react-copy-to-clipboard';
import { FC, ReactNode, useContext, useState } from 'react';
import { ClientEventsContext } from '@decipad/client-events';
import { Publish_State } from '@decipad/graphql-client';
import {
  useCurrentWorkspaceStore,
  usePublishingStore,
} from '@decipad/react-contexts';
import * as Popover from '@radix-ui/react-popover';
import * as S from './styles';
import { PublishControls } from './PublishControls';
import { nanoid } from 'nanoid';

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
  isAdmin,
  publishingState,
  publishedVersionState,
  currentSnapshot,
  link,
  onUpdatePublish,
  onPublish,
  onUpdateAllowDuplicate,
  allowDuplicate,
  isPremium,
}) => {
  const isPublished = publishingState !== 'PRIVATE';

  const [linkTypeTab, setLinkTypeTab] = useState<'public' | 'private'>(
    isPremium ? 'private' : 'public'
  );

  const clientEvent = useContext(ClientEventsContext);
  const [copiedPublicStatusVisible, setCopiedPublicStatusVisible] =
    useState(false);
  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();
  const [open, setOpen] = useState(false);

  const createPrivateLink = usePublishingStore(
    (state) => state.createPrivateLink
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
                  Anyone can view this notebook. It will appear in search
                  engines, on your profile, and in the notebook gallery on our
                  website.
                </S.TabDescription>
                <PublishControls
                  notebookId={notebookId}
                  allowDuplicate={allowDuplicate}
                  onChangeAllowDuplicate={onUpdateAllowDuplicate}
                />

                <Button
                  type="tertiaryAlt"
                  onClick={() => {
                    onUpdatePublish(notebookId, 'PUBLICLY_HIGHLIGHTED');
                    onPublish(notebookId);
                  }}
                >
                  <span css={S.publishNewChangesStyles}>
                    {publishedVersionState === 'unpublished-changes' &&
                      !open && <Dot noBorder size={8} position="relative" />}
                    {publishedVersionState === 'first-time-publish'
                      ? 'Create link'
                      : 'Update with new changes'}
                  </span>
                </Button>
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
                            type={
                              publishedVersionState === 'first-time-publish'
                                ? 'primaryBrand'
                                : 'tertiaryAlt'
                            }
                            onClick={() => onPublish(notebookId)}
                            testId="publish-changes"
                          >
                            <span css={S.publishNewChangesStyles}>
                              {publishedVersionState ===
                                'unpublished-changes' &&
                                !open && (
                                  <Dot noBorder size={8} position="relative" />
                                )}
                              {publishedVersionState === 'first-time-publish'
                                ? 'Publish'
                                : 'Publish with new changes'}
                            </span>
                          </Button>
                        </div>
                      </div>
                    )}
                    {publishedVersionState !== 'first-time-publish' && (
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
                                    text={link}
                                    options={{ format: 'text/plain' }}
                                    onCopy={() => {
                                      setCopiedPublicStatusVisible(true);
                                      setTimeout(() => {
                                        setCopiedPublicStatusVisible(false);
                                      }, 1000);
                                      // Analytics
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
                            {link.replace(/https?:\/\//, '')}
                          </p>
                        </div>
                      </div>
                    )}
                  </S.BasicGap>
                )}
              </S.TabContents>
            </TabsContent>
            <TabsContent name="private">
              <S.TabContents>
                <S.TabDescription>
                  Only people with the link can view this document. It won’t
                  appear in search engines, on your profile, or in the notebook
                  gallery.
                </S.TabDescription>
                <PublishControls
                  notebookId={notebookId}
                  allowDuplicate={allowDuplicate}
                  onChangeAllowDuplicate={onUpdateAllowDuplicate}
                  allowComment={false}
                  onChangeAllowComment={() => {}}
                  enableAnalytics={false}
                  onChangeEnableAnalytics={() => {}}
                />

                <Button
                  type="tertiaryAlt"
                  onClick={() =>
                    setTimeout(() => createPrivateLink(nanoid(8)), 150)
                  }
                >
                  Create new link
                </Button>
              </S.TabContents>
            </TabsContent>
          </TabsRoot>

          {/* <S.BasicGap css={S.HackyButNeededZIndexStyles}>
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
                        engines, on your profile and in the notebook gallery on
                        our website.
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
                        Only people you share the link with can view this
                        document. It will not show up in search engines or on
                        your profile, or in the notebook gallery on our website.{' '}
                      </span>
                    </div>
                    {publishingState === 'PUBLIC' && <Check />}
                  </div>
                </div>
              </Popover.Content>
            </Popover.Root>
          </S.BasicGap> */}
        </>
      )}
    </div>
  );
};
