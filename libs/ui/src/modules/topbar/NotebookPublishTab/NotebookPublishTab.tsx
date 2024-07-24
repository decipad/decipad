/* eslint-disable complexity */
/* eslint-disable decipad/css-prop-named-variable */
/* eslint-disable camelcase */
import { Globe, Link, Lock, World } from '../../../icons';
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

import * as S from './styles';
import { PublishControls } from './PublishControls';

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
  link,
  onUpdatePublish,
  onPublish,
  onUpdateAllowDuplicate,
  onAddAlias,
  allowDuplicate,
  isPremium,
}) => {
  const isUnpublished = publishingState === 'PRIVATE';
  const isPublic = publishingState === 'PUBLICLY_HIGHLIGHTED';
  // hmmm this is counter-intuitive
  const isPrivate = publishingState === 'PUBLIC';

  const [linkTypeTab, setLinkTypeTab] = useState<'public' | 'private'>(
    isPremium ? 'private' : 'public'
  );

  const clientEvent = useContext(ClientEventsContext);

  const [aliasName, setAliasName] = useState('');

  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();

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
                  allowDuplicate={allowDuplicate}
                  onChangeAllowDuplicate={onUpdateAllowDuplicate}
                />
                {isAdmin && (
                  <>
                    {!isPublic && (
                      <Button
                        type="tertiaryAlt"
                        onClick={() => {
                          onUpdatePublish(notebookId, 'PUBLICLY_HIGHLIGHTED');
                        }}
                      >
                        Make link public
                      </Button>
                    )}
                    {isPublic && (
                      <>
                        <Button
                          type="danger"
                          onClick={() => {
                            onUpdatePublish(notebookId, 'PRIVATE');
                          }}
                        >
                          Delete public link
                        </Button>

                        <span>-----------</span>
                        {publishedVersionState !== 'up-to-date' && (
                          <Button
                            type="primaryBrand"
                            onClick={() => {
                              onPublish(notebookId);
                            }}
                          >
                            {publishedVersionState === 'first-time-publish' &&
                              'Publish link'}

                            {publishedVersionState === 'unpublished-changes' &&
                              'Publish changes'}
                          </Button>
                        )}
                        {publishedVersionState !== 'first-time-publish' && (
                          <>
                            <p css={S.padLinkTextStyles}>{link}</p>

                            <CopyToClipboard
                              text={link}
                              options={{ format: 'text/plain' }}
                              onCopy={() => {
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
                              <Button
                                testId="copy-published-link"
                                type="tertiaryAlt"
                              >
                                Copy link
                              </Button>
                            </CopyToClipboard>
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
              </S.TabContents>
            </TabsContent>
            <TabsContent name="private">
              <S.TabContents>
                <S.TabDescription>
                  Only people with the link can view this document. You can
                  gather basic analytics on who views the document.
                </S.TabDescription>
                <PublishControls
                  notebookId={notebookId}
                  allowDuplicate={allowDuplicate}
                  onChangeAllowDuplicate={onUpdateAllowDuplicate}
                  allowComment={false}
                  onChangeAllowComment={() => {}}
                />

                {isAdmin && (
                  <>
                    {!isPrivate && (
                      <Button
                        type="tertiaryAlt"
                        onClick={() => {
                          onUpdatePublish(notebookId, 'PUBLIC');
                        }}
                      >
                        Make link private
                      </Button>
                    )}
                    {isPrivate && (
                      <>
                        <Button
                          type="danger"
                          onClick={() => {
                            onUpdatePublish(notebookId, 'PRIVATE');
                          }}
                        >
                          Delete private link
                        </Button>

                        <span>-----------</span>
                        {publishedVersionState !== 'up-to-date' && (
                          <Button
                            type="primaryBrand"
                            onClick={() => {
                              onPublish(notebookId);
                            }}
                          >
                            {publishedVersionState === 'first-time-publish' &&
                              'Publish link'}

                            {publishedVersionState === 'unpublished-changes' &&
                              'Publish changes'}
                          </Button>
                        )}
                        {publishedVersionState !== 'first-time-publish' && (
                          <>
                            <p css={S.padLinkTextStyles}>{link}</p>

                            <CopyToClipboard
                              text={link}
                              options={{ format: 'text/plain' }}
                              onCopy={() => {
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
                              <Button
                                testId="copy-published-link"
                                type="tertiaryAlt"
                              >
                                Copy link
                              </Button>
                            </CopyToClipboard>
                          </>
                        )}
                        <span>-----------</span>
                        <input
                          type="text"
                          value={aliasName}
                          onChange={(e) => setAliasName(e.target.value)}
                        />
                        <Button
                          type="tertiaryAlt"
                          onClick={() => onAddAlias(notebookId, aliasName)}
                        >
                          Add alias
                        </Button>
                      </>
                    )}
                  </>
                )}
              </S.TabContents>
            </TabsContent>
          </TabsRoot>
        </>
      )}
    </div>
  );
};
