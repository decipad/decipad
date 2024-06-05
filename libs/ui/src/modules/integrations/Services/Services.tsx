/* eslint decipad/css-prop-named-variable: 0 */
import {
  ExternalDataSourceFragmentFragment,
  ExternalProvider,
  useCreateExternalDataSourceMutation,
} from '@decipad/graphql-client';
import { workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { nanoid } from 'nanoid';
import { FC, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { IntegrationItem } from '../IntegrationItem/IntegrationItem';
import { useClientEvents } from '@decipad/client-events';
import {
  ThumbnailGoogleSheet,
  ThumbnailNotion,
} from '../../../icons/thumbnail-icons';
import { TEMP_CONNECTION_NAME } from '@decipad/frontend-config';
import { isFlagEnabled } from '@decipad/feature-flags';
import * as Styled from './styles';

interface ServicesProps {
  readonly workspaceId: string;
}

function OnAuth(externalData: ExternalDataSourceFragmentFragment) {
  window.location.replace(
    `${window.location.origin}/api/externaldatasources/${externalData.id}/auth`
  );
}

/**
 * Connect to various OAuth services
 *
 * So far:
 * - Notion
 */
export const Services: FC<ServicesProps> = ({ workspaceId }) => {
  const [, createDataSource] = useCreateExternalDataSourceMutation();
  const [, setQueryParams] = useSearchParams();

  const { connected } = useRouteParams(
    workspaces({}).workspace({ workspaceId }).connections({}).integrations
  );

  const toast = useToast();
  const track = useClientEvents();

  useEffect(() => {
    if (connected != null) {
      toast(`Successfully connected ${connected}`, 'success');
    }
  }, [connected, setQueryParams, toast]);

  async function OnConnectIntegration(provider: ExternalProvider) {
    const res = await createDataSource({
      dataSource: {
        externalId: nanoid(),
        workspaceId,
        provider,

        name: TEMP_CONNECTION_NAME,
      },
    });

    const externalData = res.data?.createExternalDataSource;

    if (externalData == null) {
      throw new Error('External data returned null');
    }

    OnAuth(externalData);
  }

  return (
    <Styled.Wrapper>
      <Styled.Title>Available services</Styled.Title>
      <IntegrationItem
        icon={<ThumbnailNotion />}
        title="Notion"
        description="Work with Notion Databases at the speed of thought!"
        onClick={() => {
          track({
            segmentEvent: {
              type: 'action',
              action: 'Integration Set Up',
              props: {
                integration_type: 'notion',
                analytics_source: 'frontend',
              },
            },
          });
          OnConnectIntegration('notion');
        }}
      />
      {isFlagEnabled('GOOGLE_SHEET_INTEGRATION') && (
        <IntegrationItem
          icon={<ThumbnailGoogleSheet />}
          title="Google Sheets"
          description="Effortlessly use your spreadsheet inside Decipad!"
          onClick={() => {
            OnConnectIntegration('gsheets');
          }}
        />
      )}
    </Styled.Wrapper>
  );
};
