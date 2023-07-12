import { ComponentProps } from 'react';
import { DashboardWorkspaceFragment } from '@decipad/graphql-client';
import { ClosableModal, WorkspaceSecrets } from '../../organisms';
import { ClosableModalHeader } from '../../molecules';
import { Tabs } from '../../molecules/Tabs/Tabs';
import { TextAndIconButton } from '../../atoms';
import { css } from '@emotion/react';

type EditDataConnectionsModalProps = {
  readonly closeHref: string;
  readonly currentWorkspace: DashboardWorkspaceFragment;
} & Pick<ComponentProps<typeof ClosableModalHeader>, 'Heading'>;

export const EditDataConnectionsModal: React.FC<
  EditDataConnectionsModalProps
> = ({
  closeHref,
  currentWorkspace,

  ...modalProps
}) => {
  return (
    <ClosableModal
      {...modalProps}
      title="Live connection secrets"
      closeAction={closeHref}
    >
      <div css={modalWrapper}>
        <div css={fullWidth}>
          <Tabs variant>
            <TextAndIconButton
              size="normal"
              text="Code Secrets"
              variantHover
              notSelectedLook={false}
              color="grey"
            />
            <TextAndIconButton
              size="normal"
              text="SQL Connections"
              variantHover
              notSelectedLook={true}
              color="transparent"
            />
          </Tabs>
        </div>
        <WorkspaceSecrets workspaceId={currentWorkspace.id} />
      </div>
    </ClosableModal>
  );
};

const modalWrapper = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  height: '632px',
  gap: '20px',
});

const fullWidth = css({
  width: '100%',
});
