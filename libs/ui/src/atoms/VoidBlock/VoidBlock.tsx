import { useMouseEventNoEffect } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { FC, PropsWithChildren } from 'react';

export const VoidBlock: FC<PropsWithChildren> = ({ children }) => {
  return (
    <div contentEditable={false} onClick={useMouseEventNoEffect(noop)}>
      {children}
    </div>
  );
};
