/* eslint-disable no-console */
import { useRef, type FC } from 'react';
import { ConnectionProps } from './types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { useGetWorkspaceAttachmentsQuery } from '@decipad/graphql-client';
import { Button, CSVUploads, MenuItem, MenuList } from '@decipad/ui';
import { assertInstanceOf } from '../utils';
import { URLRunner } from '../runners';

export const CSVConnection: FC<ConnectionProps> = ({
  runner,
  workspaceId,
  onRun,
}) => {
  assertInstanceOf(runner, URLRunner);

  const urlInput = useRef<HTMLInputElement>(null);

  const [{ data: workspaceAttachmentsData }] = useGetWorkspaceAttachmentsQuery({
    variables: { workspaceId },
  });

  const workspaceAttachments =
    workspaceAttachmentsData?.getWorkspaceById?.attachments ?? [];

  return (
    <div css={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div css={{ display: 'flex' }}>
        <MenuList root dropdown trigger={<div>Select CSV</div>}>
          {workspaceAttachments.map((attachment) => (
            <MenuItem
              key={attachment.id}
              onSelect={() => {
                runner.setUrl(attachment.url);
                onRun();
              }}
            >
              {attachment.fileName}
            </MenuItem>
          ))}
        </MenuList>
        <span>OR</span>
        <CSVUploads
          workspaceId={workspaceId}
          afterUpload={(url) => {
            runner.setUrl(url);
            onRun();
          }}
        />
      </div>
      <div>
        Or use a link:{' '}
        <input
          ref={urlInput}
          placeholder="CSV Link..."
          data-testId="csv-link"
        />
        <Button
          type="primary"
          testId="import-link-csv"
          onClick={() => {
            runner.setUrl(urlInput.current!.value!);
            onRun();
          }}
        >
          Import
        </Button>
      </div>
      <div css={{ marginTop: 'auto' }}>
        <UpgradeWarningBlock
          type="storage"
          variant="block"
          workspaceId={workspaceId}
          noun="MBs"
        />
      </div>
    </div>
  );
};
