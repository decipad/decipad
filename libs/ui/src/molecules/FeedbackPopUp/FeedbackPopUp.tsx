import React, { useCallback, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';

type FeedbackPopUpProps = {
  trigger: React.ReactNode;
  onSubmit: (message: string) => void;
};

const FeedbackPopUp: React.FC<FeedbackPopUpProps> = ({ onSubmit, trigger }) => {
  const [message, setMessage] = useState('');

  const resetMessage = useCallback(() => {
    setMessage('');
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (message === '') return;
    onSubmit(message);
    resetMessage();
  };

  return (
    <Popover.Root>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Content sideOffset={5}>
        <form onSubmit={handleSubmit}>
          <label htmlFor="feedback">Feedback:</label>
          <input
            id="message"
            name="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <button type="submit">Submit</button>
        </form>
      </Popover.Content>
    </Popover.Root>
  );
};

export default FeedbackPopUp;
