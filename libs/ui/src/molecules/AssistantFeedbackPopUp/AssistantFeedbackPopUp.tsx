import React, { useCallback, useState } from 'react';
import * as Popover from '@radix-ui/react-popover';

type AssistantFeedbackPopUpProps = {
  trigger: React.ReactNode;
  onSubmit: (message: string) => void;
};

export const AssistantFeedbackPopUp: React.FC<AssistantFeedbackPopUpProps> = ({
  onSubmit,
  trigger,
}) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  const resetMessage = useCallback(() => {
    setMessage('');
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (message === '') return;

    onSubmit(message);
    resetMessage();
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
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
