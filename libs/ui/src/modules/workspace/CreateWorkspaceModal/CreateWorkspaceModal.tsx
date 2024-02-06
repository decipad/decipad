/* eslint decipad/css-prop-named-variable: 2 */
import { useSafeState } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, useCallback, useState } from 'react';
import {
  Button,
  InputField,
  ClosableModal,
  ClosableModalHeader,
} from '../../../shared';

type CreateWorkspaceModalProps = {
  readonly closeHref: string;
  readonly onCreate?: (name: string) => void | Promise<void>;
} & Pick<ComponentProps<typeof ClosableModalHeader>, 'Heading'>;

export const CreateWorkspaceModal = ({
  closeHref,
  onCreate = noop,
  ...props
}: CreateWorkspaceModalProps): ReturnType<React.FC> => {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useSafeState(false);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setIsSubmitting(true);
      try {
        await onCreate(name);
      } finally {
        setIsSubmitting(false);
      }
    },
    [name, onCreate, setIsSubmitting]
  );

  return (
    <ClosableModal {...props} title="" closeAction={closeHref}>
      <form css={formWrapperStyle} onSubmit={handleSubmit}>
        <h1>Choose a plan</h1>
        <InputField
          size="small"
          required
          placeholder="Team workspace"
          label="Name of Workspace"
          value={name}
          onChange={setName}
        />
        <div css={planSelectionStyle}>
          <div>
            <input type="radio" name="plan" />
            <div>
              <p>Professional</p>
              <p>No limits and all that stuff</p>
            </div>
          </div>
          <div>
            <input type="radio" name="plan" />
            <div>
              <p>Team</p>
              <p>really good</p>
            </div>
          </div>
          <div>
            <input type="radio" name="plan" />
            <div>
              <p>Enterprise</p>
              <p>looking at amazon</p>
            </div>
          </div>
        </div>
        <div css={createWorkspaceButtonStyle}>
          <Button
            submit
            type="primary"
            testId="btn-create-modal"
            disabled={!name || isSubmitting}
          >
            Create Workspace
          </Button>
          <Button type="secondary" href={closeHref}>
            Cancel
          </Button>
        </div>
      </form>
    </ClosableModal>
  );
};

const formWrapperStyle = css({
  display: 'grid',
  rowGap: '26px',
  h1: {
    fontSize: '48px',
  },
});

const createWorkspaceButtonStyle = css({
  display: 'flex',
  gap: '8px',
  button: { flexGrow: 0 },
});

const planSelectionStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  '& > div': {
    display: 'flex',
    gap: '16px',
    'div:': {
      display: 'flex',
      flexDirection: 'column',
    },
  },
});
