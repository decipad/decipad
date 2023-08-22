/* eslint-disable no-param-reassign */
import { IntegrationTypes } from '@decipad/editor-types';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { useEffect } from 'react';
import { useIntegrationContext } from '.';
import { importFromUnknownJson, importFromNotion } from '../../../import/src';

interface NotionIntegrationProps {
  id: string;
  varName: string;
  blockOptions: IntegrationTypes.NotionBlockIntegration;
}

export const NotionIntegration = function CodeIntegration({
  blockOptions,
  id,
  varName,
}: NotionIntegrationProps): null {
  const computer = useComputer();
  const observable = useIntegrationContext();

  useEffect(() => {
    const res = JSON.parse(blockOptions.latestResult);
    if (res) {
      const notionResult = importFromUnknownJson(importFromNotion(res), {});
      pushResultToComputer(computer, id, varName, notionResult);
    }
  }, [computer, blockOptions.latestResult, id, varName]);

  useEffect(() => {
    return () => {
      pushResultToComputer(computer, id, varName, undefined);
    };
  }, [computer, id, varName]);

  useEffect(() => {
    const sub = observable?.subscribe((action) => {
      switch (action) {
        case 'refresh':
          const res = JSON.parse(blockOptions.latestResult);
          if (res) {
            const notionResult = importFromUnknownJson(
              importFromNotion(res),
              {}
            );
            pushResultToComputer(computer, id, varName, notionResult);
          }
          break;
      }
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [blockOptions.latestResult, varName, id, observable, computer]);

  return null;
};
