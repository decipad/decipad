import { IntegrationTypes } from '@decipad/editor-types';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate-common';
import { useEffect, useState } from 'react';
import { useIntegrationOptions } from '../hooks';
import { URLRunner } from '../runners';

export const CSVIntegration: React.FC<
  IntegrationTypes.IntegrationBlock<'csv'> & {
    element: IntegrationTypes.IntegrationBlock;
  }
> = (props) => {
  const computer = useComputer();
  const varName = getNodeString(props.children[0]);

  const [runner] = useState(
    new URLRunner(props.integrationType.csvUrl, props.typeMappings)
  );

  useEffect(() => {
    async function run() {
      const res = await runner.import();
      if (res == null) {
        throw new Error('NULL');
      }

      pushResultToComputer(computer, props.id, varName, res);
    }

    run();
  }, [computer, props.id, runner, varName]);

  useIntegrationOptions(props.element, {
    async onRefresh() {
      // to nothing, can't really fresh csv.
      return undefined;
    },

    onShowSource() {},
  });

  return null;
};
