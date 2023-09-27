import { useState } from 'react';
import * as styles from './styles';
import { Send } from '../../icons';

/* eslint decipad/css-prop-named-variable: 0 */
type AssistantChatInputProps = {
  readonly onSubmit: (text: string) => void;
};

export const AssistantChatInput: React.FC<AssistantChatInputProps> = ({
  onSubmit,
}) => {
  const [value, setValue] = useState('');

  const resetInput = () => {
    setValue('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (value === '') {
      return;
    }
    onSubmit(value);
    resetInput();
  };

  return (
    <form css={styles.inputWrapper} onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        css={styles.input}
        placeholder="What can I do for you?"
      />
      <button type="submit" disabled={value === ''} css={styles.submitButton}>
        <Send />
      </button>
    </form>
  );
};
