import { useSafeState } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useState } from 'react';
import { Button, ColorPicker, InputField } from '../../atoms';
import { ClosableModal } from '../../organisms';
import { OpaqueColor, p13Regular } from '../../primitives';
import { AvailableSwatchColor, baseSwatches, swatchNames } from '../../utils';

type CreateSectionModalProps = {
  readonly onClose: () => void;
  readonly onCreate?: (
    name: string,
    color: OpaqueColor
  ) => void | Promise<void>;
};

export const CreateSectionModal = ({
  onClose,
  onCreate = noop,
  ...props
}: CreateSectionModalProps): ReturnType<React.FC> => {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useSafeState(false);
  const [color, setColor] = useState('Catskill');
  return (
    <ClosableModal
      {...props}
      Heading="h1"
      title="Create new section"
      closeAction={onClose}
    >
      <form
        css={{ display: 'grid', rowGap: '12px' }}
        onSubmit={async (event) => {
          event.preventDefault();
          setIsSubmitting(true);
          try {
            await onCreate(name, baseSwatches[color as AvailableSwatchColor]);
          } finally {
            setIsSubmitting(false);
            onClose();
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

        <div
          css={{
            display: 'inline-flex',
            flexDirection: 'row',
            gap: 5,
            flexWrap: 'nowrap',
          }}
        >
          {swatchNames.map((key) => {
            return (
              <button
                key={key}
                aria-label={key}
                onClick={(ev) => {
                  ev.preventDefault();
                  setColor(key);
                }}
              >
                <ColorPicker
                  color={baseSwatches[key]}
                  selected={key === color}
                />
              </button>
            );
          })}
        </div>
        <Button type="secondary" submit disabled={!name || isSubmitting}>
          Create Section
        </Button>
      </form>
    </ClosableModal>
  );
};
