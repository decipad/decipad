import { IntegrationTypes } from '@decipad/editor-types';
import { assert } from '@decipad/utils';
import { FC } from 'react';

const EXTERNAL_DATA_ID_REGEX = /api\/externaldatasources\/(.*)\/data/gi;

const getExternalDataId = (url: string): string | undefined => {
  debugger;
  const externalDataMatches = Array.from(url.matchAll(EXTERNAL_DATA_ID_REGEX));

  // assert(externalDataMatches.length === 1);

  return externalDataMatches.at(0)?.at(1);
};

type IntegrationSnapshotsProps = {
  integrationType: IntegrationTypes.IntegrationBlock['integrationType'];
};

export const IntegrationSnapshots: FC<IntegrationSnapshotsProps> = ({
  integrationType,
}) => {
  if (integrationType.type === 'gsheets') {
    // console.log(integrationType.spreadsheetUrl);
    console.log(getExternalDataId(integrationType.spreadsheetUrl));
  }

  return null;
};

