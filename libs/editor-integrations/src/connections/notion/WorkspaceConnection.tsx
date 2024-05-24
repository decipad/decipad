import { FC, useState } from 'react';
import { ConnectionProps } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import { useNotionConnectionStore } from '@decipad/react-contexts';
import { workspaces } from '@decipad/routing';
import { useGetExternalDataSourcesWorkspaceQuery } from '@decipad/graphql-client';
import { Styles } from './styles';
import { MenuItem, MenuList, p13Bold } from '@decipad/ui';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';

export const WorkspaceNotionConnections: FC<ConnectionProps> = ({
  workspaceId,
}) => {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();

  const reset = useNotionConnectionStore((s) => s.Reset);

  const navigateToIntegrations = () => {
    reset();
    setTimeout(() => {
      nav(
        workspaces({})
          .workspace({ workspaceId })
          .connections({})
          .integrations({}).$
      );
    }, 0);
  };

  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

  const [externalDataName, setter] = useNotionConnectionStore((s) => [
    s.ExternalDataName,
    s.Set,
  ]);

  const notionConnections =
    data?.getExternalDataSourcesWorkspace.filter(
      (conn) => conn.provider === 'notion'
    ) ?? [];

  if (notionConnections.length === 0) {
    return (
      <Link
        to={
          workspaces({})
            .workspace({ workspaceId })
            .connections({})
            .integrations({}).$
        }
      >
        <Styles.Link>No Notion Connections. Click to create one.</Styles.Link>
      </Link>
    );
  }

  return (
    <>
      <p css={p13Bold}>
        Connect a Notion Database from a Workspace Connection.
      </p>
      <MenuList
        root
        dropdown
        open={open}
        onChangeOpen={setOpen}
        trigger={
          <Styles.Trigger>
            {externalDataName ?? 'Select Notion Connection...'}
            {open ? <CaretUp /> : <CaretDown />}
          </Styles.Trigger>
        }
      >
        <MenuItem
          key="add-new"
          css={{ minWidth: '240px' }}
          onSelect={navigateToIntegrations}
        >
          + Add new connection
        </MenuItem>
        {notionConnections.map((conn) => (
          <MenuItem
            css={{ minWidth: '240px' }}
            key={conn.id}
            onSelect={() =>
              setter({
                ExternalDataId: conn.id,
                ExternalDataName: conn.name,
              })
            }
          >
            {conn.name}
          </MenuItem>
        ))}
      </MenuList>
    </>
  );
};
