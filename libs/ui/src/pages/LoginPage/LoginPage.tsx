import { css } from '@emotion/react';
import { ChangeEventHandler, FC, useState } from 'react';
import { AuthInput, Button } from '../../atoms';
import { AuthContent } from '../../molecules';

const wrapperStyles = css({
  minHeight: '100vh',
  display: 'grid',
  justifyContent: 'center',
  justifyItems: 'center',
  alignContent: 'center',
});

export interface LoginPageProps {
  formOnSubmit: (email: string) => void;
}

export const LoginPage = ({ formOnSubmit }: LoginPageProps): ReturnType<FC> => {
  const [formValid, setFormValid] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const onChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    e.preventDefault();

    setInputValue(e.target.value);

    if (e.target.value === '') {
      setFormValid(false);
    } else {
      setFormValid(e.target.checkValidity());
    }
  };

  return (
    <div css={wrapperStyles}>
      <AuthContent
        title="Log in to Decipad"
        description="A new way to make sense of numbers"
      />
      <div
        css={{
          paddingTop: '24px',
          display: 'grid',
          '& :first-of-child': { marginBottom: '12px' },
        }}
      >
        <AuthInput
          value={inputValue}
          css={{ marginBottom: '12px' }}
          placeholder="Your Email"
          type="email"
          onChange={onChange}
        />
        <Button
          submit
          extraLarge
          disabled={!formValid}
          onClick={() => formOnSubmit(inputValue)}
        >
          Continue
        </Button>
      </div>
    </div>
  );
};
