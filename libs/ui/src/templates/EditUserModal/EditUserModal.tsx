import { useSafeState } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { useState } from 'react';
import { Button, InputField } from '../../atoms';
import { ClosableModal } from '../../organisms';

type EditUserModalProps = {
  readonly name: string;
  readonly email: string;
  readonly username?: string;
  readonly closeHref: string;
  readonly onChangeName: (newName: string) => void;
  readonly onChangeEmail: (newEmail: string) => void;
  readonly onChangeUsername: (newUsername: string) => void;
};

export const EditUserModal = ({
  name,
  email,
  username,
  closeHref,
  onChangeName = noop,
  onChangeEmail = noop,
  onChangeUsername = noop,

  ...props
}: EditUserModalProps): ReturnType<React.FC> => {
  const [newName, setNewName] = useState(name);
  const [newEmail, setNewEmail] = useState(email);
  const [newUsername, setNewUsername] = useState(username || '');
  const [isSubmitting, setIsSubmitting] = useSafeState(false);

  return (
    <ClosableModal
      {...props}
      title={`${name} Preferences`}
      closeAction={closeHref}
    >
      <div css={{ display: 'grid', rowGap: '24px' }}>
        <form
          css={{ display: 'grid', rowGap: '12px' }}
          onSubmit={async (event) => {
            event.preventDefault();
            setIsSubmitting(true);
            try {
              await onChangeName(newName);
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <h1>Name</h1>
          <InputField
            required
            placeholder="Aspen Vaccaro"
            value={newName}
            onChange={setNewName}
          />
          <Button
            type="secondary"
            submit
            disabled={!newName || newName === name || isSubmitting}
          >
            Save changes
          </Button>
        </form>
      </div>
    </ClosableModal>
  );
};
