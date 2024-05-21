import { IntegrationTypes } from '@decipad/editor-types';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate-common';
import { useLiveConnectionResponse } from 'libs/live-connect/src/useLiveConnectionResponse';
import { useEffect } from 'react';
import { useIntegrationOptions } from '../hooks';

const EMPTY_OBJECT = {};

export const CSVIntegration: React.FC<
  IntegrationTypes.IntegrationBlock<'csv'> & {
    element: IntegrationTypes.IntegrationBlock;
  }
> = (props) => {
  const computer = useComputer();
  const varName = getNodeString(props.children[0]);

  const { result } = useLiveConnectionResponse({
    url: props.integrationType.csvUrl,
    source: 'csv',
    useFirstRowAsHeader: true, // safe to assume first row of CSV is header.
    columnTypeCoercions: EMPTY_OBJECT,
    maxCellCount: 10_000,
  });

  // TODO: error handling

  useEffect(() => {
    if (result == null || result.loading) {
      return;
    }

    if (result?.result) {
      throw new Error('Bruh');
    }

    pushResultToComputer(computer, props.id, varName, result.result);
  }, [computer, props.id, result, varName]);

  useIntegrationOptions(props.element, {
    async onRefresh() {
      // to nothing, can't really fresh csv.
      return undefined;
    },

    onShowSource() {},
  });

  return null;
};
