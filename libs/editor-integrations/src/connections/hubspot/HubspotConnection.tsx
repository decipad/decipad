import { Button, cssVar, sanitizeInput } from '@decipad/ui';
import { assertInstanceOf } from '@decipad/utils';
import { FC, useCallback, useRef, useState } from 'react';
import { ConnectionProps } from '../types';
import { URLRunner } from '../../runners';
import styled from '@emotion/styled';

export const HubspotConnection: FC<ConnectionProps> = ({ runner, onRun }) => {
  assertInstanceOf(runner, URLRunner);

  const inputUrlRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string>('');

  const handleInputChange = useCallback(() => {
    const newUrl = inputUrlRef.current?.value || '';
    setUrl(newUrl);
  }, []);
  const onImportUrl = async () => {
    if (url == null) {
      console.error('Url is invalid or not provided');
      return;
    }
    const sanitizedUrl = sanitizeInput({ input: url, isURL: true });

    runner.setUrl(sanitizedUrl);
    onRun();
  };

  return (
    <Wrapper>
      <p>Placeholder for hubspot designs</p>
      <div>
        <input
          ref={inputUrlRef}
          onChange={handleInputChange}
          type="text"
          placeholder="HubSpot URL"
        />
        <Button type="primary" onClick={onImportUrl}>
          Import
        </Button>
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div({
  '> div': {
    display: 'flex',
  },
  gap: '8px',

  button: {
    width: '120px',
  },

  input: {
    width: '100%',

    borderRadius: '6px',
    padding: '6px 12px',
    border: `1px solid ${cssVar('borderDefault')}`,
  },
});
