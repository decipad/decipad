import { noop } from '@decipad/utils';
import { useState } from 'react';
import { Button, InputField } from '../../atoms';

type ModalFormProps = {
  readonly onSubmit: (label: string) => void;
  readonly previousLabel: string;
  readonly placeholderLabel: string;
  readonly setIsSubmitting?: (isIt: boolean) => void;
  readonly isSubmitting?: boolean;
};

export const ModalForm = ({
  onSubmit,
  previousLabel,
  placeholderLabel,
  setIsSubmitting = noop,
  isSubmitting = false,
}: ModalFormProps): ReturnType<React.FC> => {
  const [newLabel, setNewLabel] = useState(previousLabel);
  return (
    <form
      css={{ display: 'grid', rowGap: '12px' }}
      onSubmit={async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        try {
          await onSubmit(newLabel);
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      <h1>Name</h1>
      <InputField
        required
        placeholder={placeholderLabel}
        value={newLabel}
        onChange={setNewLabel}
      />
      <Button
        type="secondary"
        submit
        disabled={!newLabel || newLabel === previousLabel || isSubmitting}
      >
        Save changes
      </Button>
    </form>
  );
};
