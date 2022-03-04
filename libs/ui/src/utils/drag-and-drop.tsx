import { FC, ReactNode } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

export const WithDndProvider = ({
  children,
}: {
  children: ReactNode;
}): ReturnType<FC> => (
  <DndProvider backend={HTML5Backend}>{children}</DndProvider>
);
