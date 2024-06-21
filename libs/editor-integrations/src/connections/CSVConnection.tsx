import { type FC } from 'react';
import { ConnectionProps } from './types';
import { UpgradeWarningBlock } from '@decipad/editor-components';

import { UploadCSV, OptionsList } from '@decipad/ui';
import { URLRunner } from '../runners';
import { assertInstanceOf } from '@decipad/utils';
import { useWorkspaceDatasets } from '../hooks';
import { Loading } from './shared';
import styled from '@emotion/styled';

import { computeBackendSingleton } from '../../../compute-backend-js/src';

const { computeBackend } = computeBackendSingleton;

const Wrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const getDatasetNameAndId = (
  dataset: ReturnType<typeof useWorkspaceDatasets>[number]
): { id: string; name: string } => {
  switch (dataset.type) {
    case 'attachment':
      return { id: dataset.dataset.url, name: dataset.dataset.fileName };
    case 'data-source':
      return {
        id: dataset.dataset.externalId!,
        name: dataset.dataset.externalId!,
      };
  }
};

export const CSVConnection: FC<ConnectionProps> = ({
  runner,
  workspaceId,
  onRun,
}) => {
  assertInstanceOf(runner, URLRunner);

  const workspaceDatasets = useWorkspaceDatasets(workspaceId);
  const selections = workspaceDatasets.map(getDatasetNameAndId);

  async function testingWasm(url: string) {
    const textResponse = await fetch(url).then((res) => res.text());
    try {
      const res = computeBackend.inject_csv(textResponse, 'csv-id');

      for (const id of res) {
        console.log(id.result_id);
        console.log(id.result_type);

        const result = computeBackend.get_slice(id.result_id, 0n, -1n);
        console.log(result);
      }
    } catch (e) {
      const bruh = 'hello?';
      console.log(e);
    }
  }

  return (
    <Wrapper>
      <OptionsList
        name={runner.getResourceName() ?? 'Select CSV'}
        label="Select CSV"
        disabled={workspaceDatasets.length === 0}
        selections={selections}
        onSelect={(selection) => {
          runner.setUrl(selection.id);
          runner.setResourceName(selection.name);
          testingWasm(selection.id);
          onRun();
        }}
      />

      <UploadCSV
        workspaceId={workspaceId}
        afterUpload={(url) => {
          runner.setUrl(url);
          onRun();
        }}
      />

      <Loading />

      <UpgradeWarningBlock
        type="storage"
        variant="block"
        workspaceId={workspaceId}
        noun="MBs"
      />
    </Wrapper>
  );
};
