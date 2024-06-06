import { type FC } from 'react';
import { ConnectionProps } from './types';
import { UpgradeWarningBlock } from '@decipad/editor-components';

import { CSVUploads, MenuItem, MenuList } from '@decipad/ui';
import { URLRunner } from '../runners';
import { assertInstanceOf } from '@decipad/utils';
import { useWorkspaceDatasets } from '../hooks';
import { Loading } from './shared';

export const CSVConnection: FC<ConnectionProps> = ({
  runner,
  workspaceId,
  onRun,
}) => {
  assertInstanceOf(runner, URLRunner);

  const workspaceDatasets = useWorkspaceDatasets(workspaceId);

  return (
    <div css={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <MenuList root dropdown trigger={<div>Select CSV (click me)</div>}>
        {workspaceDatasets.map((dataset) => (
          <MenuItem
            key={dataset.dataset.id}
            onSelect={() => {
              runner.setUrl(
                dataset.type === 'attachment'
                  ? dataset.dataset.url
                  : dataset.dataset.externalId!
              );
              onRun();
            }}
          >
            {dataset.type === 'attachment'
              ? dataset.dataset.fileName
              : dataset.dataset.externalId ?? 'Unknown'}
          </MenuItem>
        ))}
      </MenuList>

      <div css={{ display: 'flex' }}>
        <CSVUploads
          workspaceId={workspaceId}
          afterUpload={(url) => {
            runner.setUrl(url);
            onRun();
          }}
        />
      </div>
      <Loading />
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
