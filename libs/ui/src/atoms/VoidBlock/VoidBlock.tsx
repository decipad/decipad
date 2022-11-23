import { useMouseEventNoEffect } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { FC, PropsWithChildren, useCallback } from 'react';

export const VoidBlock: FC<PropsWithChildren> = ({ children }) => {
  const voidEvents = useMouseEventNoEffect(noop);
  return (
    <div
      contentEditable={false}
      onClick={useCallback(voidEvents, [voidEvents])}
    >
      {children}
    </div>
  );
};
