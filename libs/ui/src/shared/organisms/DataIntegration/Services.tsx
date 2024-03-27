import {
  ExternalDataSourceFragmentFragment,
  ExternalProvider,
  useCreateExternalDataSourceMutation,
  useDeleteExternalDataMutation,
  useGetExternalDataSourcesWorkspaceQuery,
} from '@decipad/graphql-client';
import styled from '@emotion/styled';
import { Close, Notion } from 'libs/ui/src/icons';
import {
  componentCssVars,
  cssVar,
  p12Regular,
  p14Medium,
} from 'libs/ui/src/primitives';
import { nanoid } from 'nanoid';
import { FC, ReactNode, Suspense } from 'react';

const Wrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  div: {
    display: 'flex',
    gap: '4px',
  },
  svg: {
    width: '24px',
  },
  p: { ...p14Medium, marginBottom: '6px' },
});

function OnAuth(externalData: ExternalDataSourceFragmentFragment) {
  window.location.replace(
    `${window.location.origin}/api/externaldatasources/${externalData.id}/auth`
  );
}

const SingleConnectionWrapper = styled.div({
  display: 'flex',
  gap: '6px',
  alignItems: 'center',
  borderRadius: '16px',

  ':hover': {
    backgroundColor: cssVar('backgroundAccent'),
  },

  svg: {
    width: '24px',
  },

  'div:last-of-type': {
    marginLeft: 'auto',
  },

  span: p12Regular,
});

const ConnectionListWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  marginTop: '24px',
  gap: '16px',
});

const NotionButtonWrapper = styled.div({
  display: 'flex',
  gap: '6px',
  borderRadius: '6px',
  padding: '4px 8px',
  backgroundColor: componentCssVars('ButtonSecondaryDefaultBackground'),
  width: 'fit-content',
  transition: 'all 0.2s ease-in-out',
  ':hover': {
    backgroundColor: componentCssVars('ButtonSecondaryHoverBackground'),
  },
  button: {
    color: componentCssVars('ButtonSecondaryDefaultText'),
    ':hover': {
      color: componentCssVars('ButtonSecondaryHoverText'),
    },
  },
});

interface ServicesProps {
  readonly workspaceId: string;
}

const IconMap: Partial<Record<ExternalProvider, ReactNode>> = {
  notion: <Notion />,
};

interface SingleConnectionProps {
  dataSource: ExternalDataSourceFragmentFragment;
  onClose: () => void;
}

const SingleConnection: FC<SingleConnectionProps> = ({
  dataSource,
  onClose,
}) => {
  const icon = IconMap[dataSource.provider];

  return (
    <SingleConnectionWrapper>
      {icon}
      <span>{dataSource.name}</span>
      <div onClick={onClose}>
        <Close />
      </div>
    </SingleConnectionWrapper>
  );
};

const ExistingServices: FC<ServicesProps> = ({ workspaceId }) => {
  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: { workspaceId },
  });

  const [, removeExternalData] = useDeleteExternalDataMutation();

  if (data == null) {
    return null;
  }

  return (
    <ConnectionListWrapper>
      {data.getExternalDataSourcesWorkspace
        .filter((e) => e.name !== 'TEMP_CONNECTION')
        .map((externalDataSource) => (
          <SingleConnection
            dataSource={externalDataSource}
            onClose={() =>
              removeExternalData({ id: externalDataSource.id, workspaceId })
            }
          />
        ))}
    </ConnectionListWrapper>
  );
};

/**
 * Connect to various OAuth services
 *
 * So far:
 * - Notion
 */
export const Services: FC<ServicesProps> = ({ workspaceId }) => {
  const [, createDataSource] = useCreateExternalDataSourceMutation();

  async function OnConnectNotion() {
    const res = await createDataSource({
      dataSource: {
        externalId: nanoid(),
        workspaceId,
        provider: 'notion',

        name: 'TEMP_CONNECTION',
      },
    });

    const externalData = res.data?.createExternalDataSource;

    if (externalData == null) {
      throw new Error('External data returned null');
    }

    OnAuth(externalData);
  }

  return (
    <Wrapper>
      <p>
        Effortlessly connect your Decipad workspace to any of these services.
      </p>
      <NotionButtonWrapper>
        <Notion />
        <button onClick={OnConnectNotion}>Notion</button>
      </NotionButtonWrapper>
      <Suspense>
        <ExistingServices workspaceId={workspaceId} />
      </Suspense>
    </Wrapper>
  );
};
