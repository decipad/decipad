import { InputField } from '@decipad/ui';
import { css } from '@emotion/react';
import { logoLhsOffset } from './AIPanelContainer';

const formCss = css({ marginBottom: 16, marginLeft: logoLhsOffset });

export const AIPanelForm = ({
  handleSubmit,
  prompt,
  setPrompt,
  disabled,
  placeholder,
}: {
  placeholder?: string;
  handleSubmit: () => void;
  prompt: string;
  setPrompt: (s: string) => void;
  disabled: boolean;
}) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      css={formCss}
      contentEditable={false}
    >
      <fieldset disabled={disabled}>
        <InputField
          type="text"
          placeholder={placeholder}
          value={prompt}
          onChange={(s) => setPrompt(s)}
          autoFocus
        />
      </fieldset>
    </form>
  );
};
