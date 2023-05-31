import { useComputer, useConnectionStore } from '@decipad/react-contexts';
import { CodeResult } from '@decipad/ui';
import { css } from '@emotion/react';
import { ChangeEvent, FC, useCallback, useState } from 'react';

const DEFAULT_NAME = 'LiveCon';

export const ResultPreview: FC = () => {
  const store = useConnectionStore();
  const computer = useComputer();

  const [name, setName] = useState(
    computer.getAvailableIdentifier(DEFAULT_NAME, 1)
  );

  const handleChangeName = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const varExists = computer.getVarBlockId(e.target.value) !== undefined;

      if (store.isNextAllowed && varExists) {
        store.disableNext();
      } else if (!store.isNextAllowed && !varExists) {
        store.enableNext();
      }
      setName(e.target.value);
      store.setVarName(e.target.value);
    },
    [store, computer]
  );

  if (!store.resultPreview) {
    return <p>No result to preview...</p>;
  }

  return (
    <div css={mainStyles}>
      <input
        value={name}
        onChange={handleChangeName}
        data-testid={'result-preview-input'}
      />
      {!store.isNextAllowed && <span>This name already exists</span>}
      <CodeResult
        type={store.resultPreview.type}
        value={store.resultPreview.value}
        variant="block"
      />
    </div>
  );
};

const mainStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
});
