import { FC, ReactNode } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';

interface EditableProps {
  children: ReactNode;
}

export const Editable: FC<EditableProps> = ({ children }) => {
  const [animate] = useAutoAnimate<HTMLDivElement>();
  return <div ref={animate}>{children}</div>;
};
