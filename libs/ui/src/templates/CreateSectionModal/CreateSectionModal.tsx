import { useSafeState } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useState } from 'react';
import { Button, InputField } from '../../atoms';
import { ClosableModal } from '../../organisms';
import { p13Regular } from '../../primitives';

type CreateSectionModalProps = {
  readonly closeHref: string;
  readonly onCreate?: (name: string) => void | Promise<void>;
};

export const CreateSectionModal = ({
  closeHref,
  onCreate = noop,
  ...props
}: CreateSectionModalProps): ReturnType<React.FC> => {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useSafeState(false);

  return (
    <ClosableModal
      {...props}
      Heading="h1"
      title="Create new section"
      closeAction={closeHref}
    >
      <form
        css={{ display: 'grid', rowGap: '12px' }}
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
        <p css={css(p13Regular)}>
          Sections are how you can organise your documents within a workspace.
          For instance, you can create a <em>personal</em> and a <em>work</em>{' '}
          section in your default workspace.
        </p>

        <InputField
          required
          placeholder="My section"
          value={name}
          onChange={setName}
        />
        <Button type="secondary" submit disabled={!name || isSubmitting}>
          Create Section
        </Button>
      </form>
    </ClosableModal>
  );
};
