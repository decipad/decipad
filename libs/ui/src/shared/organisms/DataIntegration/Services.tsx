import {
  ExternalDataSourceFragmentFragment,
  ExternalProvider,
  useCreateExternalDataSourceMutation,
  useDeleteExternalDataMutation,
  useGetExternalDataSourcesWorkspaceQuery,
} from '@decipad/graphql-client';
import { workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { Prettify } from '@decipad/utils';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import { Close, Edit, Notion, Trash } from 'libs/ui/src/icons';
import {
  componentCssVars,
  cssVar,
  p12Regular,
  p13Bold,
  p13Regular,
  p14Medium,
} from 'libs/ui/src/primitives';
import { nanoid } from 'nanoid';
import { FC, ReactNode, Suspense, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';

const Wrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '16px',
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
  borderRadius: '6px',
  padding: '4px 8px',

  svg: {
    width: '24px',
    cursor: 'pointer',
  },

  'div:last-of-type': {
    marginLeft: 'auto',
    cursor: 'pointer',
  },

  span: p13Regular,
});

const IntegrationItemCSS = css({
  display: 'flex',
  padding: '8px',
  alignItems: 'center',
  gap: '12px',

  borderRadius: '8px',
  border: `1px solid ${cssVar('borderSubdued')}`,
});

const IntegrationItemIconWrapper = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexShrink: 0,

  width: '40px',
  height: '40px',

  padding: '10px',

  backgroundColor: cssVar('iconBackground'),
  borderRadius: '8px',
});

const IntegrationItemTextAndActions = css({
  display: 'flex',
  width: '100%',

  'div:first-of-type': {
    width: '100%',
    flexDirection: 'column',
    gap: '4px',

    'p:last-of-type': {
      color: cssVar('textSubdued'),
    },
  },

  'div:last-of-type': {
    display: 'flex',
    marginLeft: 'auto',

    div: {
      padding: '6px',
      borderRadius: '4px',
      transition: 'all 0.1s ease-out',
      cursor: 'pointer',
    },

    'div:hover': {
      backgroundColor: cssVar('backgroundAccent'),
    },

    svg: {
      width: '16px',
      height: '16px',
    },
  },
});

const IntegrationItemStyled = css(IntegrationItemCSS, {
  cursor: 'pointer',
  ':hover': {
    backgroundColor: cssVar('iconBackground'),
    transition: 'all 0.2s ease-out',
  },
});
const IntegrationActionItemStyled = css(IntegrationItemCSS);

interface ServicesProps {
  readonly workspaceId: string;
}

const IconMap: Partial<Record<ExternalProvider, ReactNode>> = {
  notion: <Notion />,
};

const ExistingServices: FC<ServicesProps> = ({ workspaceId }) => {
  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: { workspaceId },
  });

  const [, removeExternalData] = useDeleteExternalDataMutation();

  if (data == null || data.getExternalDataSourcesWorkspace.length === 0) {
    return null;
  }

  return (
    <>
      <p css={p13Bold}>Connected</p>
      {data.getExternalDataSourcesWorkspace
        .filter((e) => e.name !== 'TEMP_CONNECTION' && e.provider === 'notion')
        .map((externalDataSource) => (
          <IntegrationActionItem
            icon={IconMap[externalDataSource.provider]}
            title={externalDataSource.name}
            description=""
            onClick={() => {}}
            onEdit={() => OnAuth(externalDataSource)}
            onDelete={() =>
              removeExternalData({ id: externalDataSource.id, workspaceId })
            }
          />
        ))}
    </>
  );
};

type IntegrationItemProps = Readonly<{
  icon: ReactNode;
  title: string;
  description: string;

  onClick: () => void;
}>;

const IntegrationItem: FC<IntegrationItemProps> = ({
  icon,
  title,
  description,
  onClick,
}) => (
  <div css={IntegrationItemStyled} onClick={onClick}>
    <div css={IntegrationItemIconWrapper}>{icon}</div>
    <div css={IntegrationItemTextAndActions}>
      <div>
        <p css={p14Medium}>{title}</p>
        <p css={p12Regular}>{description}</p>
      </div>
    </div>
  </div>
);

type IntegrationActionItemProps = Prettify<
  IntegrationItemProps & { onEdit: () => void; onDelete: () => void }
>;

const IntegrationActionItem: FC<IntegrationActionItemProps> = ({
  icon,
  title,
  description,
  onEdit,
  onDelete,
}) => (
  <div css={IntegrationActionItemStyled}>
    <div css={IntegrationItemIconWrapper}>{icon}</div>
    <div css={IntegrationItemTextAndActions}>
      <div>
        <p css={p14Medium}>{title}</p>
        <p css={p12Regular}>{description}</p>
      </div>
      <div>
        <div onClick={onEdit}>
          <Edit />
        </div>
        <div onClick={onDelete}>
          <Trash />
        </div>
      </div>
    </div>
  </div>
);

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
    workspaces({}).workspace({ workspaceId }).connections({}).services
  );

  const toast = useToast();

  useEffect(() => {
    if (connected != null) {
      toast(`Successfully connected ${connected}`, 'success');
    }
  }, [connected, setQueryParams, toast]);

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
      <Suspense>
        <ExistingServices workspaceId={workspaceId} />
      </Suspense>

      <p css={p13Bold}>
        Effortlessly connect your Decipad workspace to any of these services.
      </p>
      <IntegrationItem
        icon={<Notion />}
        title="Notion"
        description="Work with Notion Databases at the speed of thought!"
        onClick={OnConnectNotion}
      />
    </Wrapper>
  );
};
