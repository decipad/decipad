import { useSafeState } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { create } from 'zustand';
import { ClosableModal } from '../../organisms';
import { cssVar, p13Regular } from '../../primitives';
import { inputLabel } from '../../primitives/text';
import { Button } from '../../atoms';
import { ColorThemeSwitch } from '../../molecules/ColorThemeSwitch/ColorThemeSwitch';
import { AccountSettingsForm } from '../../molecules/AccountSettingsForm/AccountSettingsForm';

type EditUserModalProps = {
  readonly name: string;
  readonly onChangeName: (newName: string) => void;
  readonly username?: string;
  readonly onChangeUsername?: (newUsername: string) => void;
  readonly description?: string;
  readonly onChangeDescription?: (newDescription: string) => void;
};

export const useEditUserModalStore = create<{
  isOpened: boolean;
  open(): void;
  close(): void;
}>((set) => ({
  isOpened: false,
  open: () => set({ isOpened: true }),
  close: () => set({ isOpened: false }),
}));

export const EditUserModal = ({
  name,
  username,
  description,
  onChangeName = noop,
  onChangeUsername = noop,
  onChangeDescription = noop,

  ...props
}: EditUserModalProps): ReturnType<React.FC> => {
  const [isSubmitting, setIsSubmitting] = useSafeState(false);

  const isOpened = useEditUserModalStore((state) => state.isOpened);
  const closeModal = useEditUserModalStore((state) => state.close);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
  };

  if (!isOpened) {
    return null;
  }

  return (
    <ClosableModal
      Heading="h2"
      {...props}
      title="Account settings"
      closeAction={closeModal}
    >
      <form css={{ display: 'grid', rowGap: '24px' }} onSubmit={handleSubmit}>
        <AccountSettingsForm />

        <div>
          <h3 css={inputLabel}>Profile picture</h3>
          <p css={css(p13Regular)}>
            If you want to setup your account avatar go to{' '}
            <a
              css={{
                color: cssVar('droplineColor'),
                textDecoration: 'underline',
              }}
              href="https://gravatar.com"
              target="_blank"
              rel="noreferrer"
            >
              Gravatar.com
            </a>{' '}
            to set it up.
          </p>
        </div>

        <div>
          <h3 css={inputLabel}>Color theme</h3>

          <p
            css={{
              padding: '8px',
              borderRadius: '4px',
            }}
          >
            <ColorThemeSwitch />
          </p>
        </div>

        <div css={createWorkspaceButtonStyle}>
          <Button
            submit
            type="primary"
            testId="btn-create-modal"
            disabled={!name || isSubmitting}
          >
            Save changes
          </Button>
          <Button type="secondary" onClick={closeModal}>
            Cancel
          </Button>
        </div>
      </form>
    </ClosableModal>
  );
};

const createWorkspaceButtonStyle = css({
  display: 'flex',
  gap: '8px',
  button: { flexGrow: 0 },
});
