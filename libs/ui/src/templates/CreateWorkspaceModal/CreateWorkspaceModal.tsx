import { useSafeState } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { ComponentProps, useState } from 'react';
import { Button, InputField } from '../../atoms';
import { ClosableModal } from '../../organisms';

type CreateWorkspaceModalProps = {
  readonly closeHref: string;
  readonly onCreate?: (name: string) => void | Promise<void>;
} & Pick<ComponentProps<typeof ClosableModal>, 'Heading'>;

export const CreateWorkspaceModal = ({
  closeHref,
  onCreate = noop,
  ...props
}: CreateWorkspaceModalProps): ReturnType<React.FC> => {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useSafeState(false);

  return (
    <ClosableModal
      {...props}
      title="Create New Workspace"
      closeAction={closeHref}
    >
      <form
        css={{ display: 'grid', rowGap: '26px' }}
        onSubmit={async (event) => {
          event.preventDefault();
          setIsSubmitting(true);
          try {
            await onCreate(name);
          } finally {
            setIsSubmitting(false);
          }
        }}
      >
        <InputField
          small
          required
          placeholder="Team workspace"
          label="Name of Workspace"
          value={name}
          onChange={setName}
        />
        <div css={{ display: 'flex', gap: '8px', button: { flexGrow: 0 } }}>
          <Button
            submit
            type="primary"
            testId="btn-create-modal"
            disabled={!name || isSubmitting}
          >
            Create Workspace
          </Button>
          <Button type="secondary">Cancel</Button>
        </div>
      </form>
    </ClosableModal>
  );
};
