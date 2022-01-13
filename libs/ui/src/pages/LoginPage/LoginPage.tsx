import { css } from '@emotion/react';
import { FC, useState } from 'react';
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
  onSubmit: (email: string) => void;
}

export const LoginPage = ({ onSubmit }: LoginPageProps): ReturnType<FC> => {
  const [formValid, setFormValid] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const onChange = (newValue: string, isValid: boolean) => {
    setInputValue(newValue);

    if (newValue === '') {
      setFormValid(false);
    } else {
      setFormValid(isValid);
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
          display: 'grid',
          minWidth: '374px',
          paddingTop: '24px',
          gridGap: '12px',
        }}
      >
        <AuthInput
          value={inputValue}
          placeholder="Your Email"
          type="email"
          onChange={onChange}
        />
        <Button
          submit
          size="extraLarge"
          disabled={!formValid}
          onClick={() => onSubmit(inputValue)}
        >
          Continue
        </Button>
      </div>
    </div>
  );
};
