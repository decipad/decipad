/* eslint-disable no-param-reassign */
import { IntegrationTypes } from '@decipad/editor-types';
import { pushResultToComputer } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { useEffect } from 'react';
import { useIntegrationContext } from '.';
import { importFromUnknownJson, importFromNotion } from '../../../import/src';
import {
  GetNotionDocument,
  GetNotionQuery,
  GetNotionQueryVariables,
} from '@decipad/graphql-client';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { useClient } from 'urql';
import { filterNotionQuery } from '../utils';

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

  const client = useClient();
  const { notebook } = useRouteParams(notebooks({}).notebook);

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
          client
            .query<GetNotionQuery, GetNotionQueryVariables>(GetNotionDocument, {
              url: blockOptions.notionUrl,
              notebookId: notebook.id,
            })
            .then((_res) => {
              if (!_res.data?.getNotion) return;

              const res = filterNotionQuery(_res.data.getNotion);
              if (!res) return;

              const notionResult = importFromUnknownJson(
                importFromNotion(res),
                {}
              );
              pushResultToComputer(computer, id, varName, notionResult);
            });

          break;
      }
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [
    blockOptions.latestResult,
    varName,
    id,
    observable,
    computer,
    client,
    blockOptions.notionUrl,
    notebook.id,
  ]);

  return null;
};
