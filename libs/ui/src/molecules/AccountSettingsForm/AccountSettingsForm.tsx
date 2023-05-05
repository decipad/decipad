import { css } from '@emotion/react';
import { useState } from 'react';
import { InputField, TextareaField } from '../../atoms';

type ModalFormProps = {};

// We don't go for community anymore and it takes too much space
const DISABLE_BIO = true;

export const AccountSettingsForm = (
  _props: ModalFormProps
): ReturnType<React.FC> => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');

  return (
    <div css={formWrapperStyle}>
      <InputField
        required
        small
        label="Name"
        placeholder="Aspen Vaccaro"
        value={name}
        onChange={setName}
      />

      <InputField
        required
        small
        label="Username"
        placeholder="@aspen"
        value={username}
        onChange={setUsername}
      />

      {!DISABLE_BIO && (
        <TextareaField
          required
          label="Bio"
          placeholder="I'm a software engineer from the Bay Area."
          value={bio}
          onChange={setBio}
        />
      )}
    </div>
  );
};

const formWrapperStyle = css({ display: 'grid', rowGap: '12px' });
