import { ReactNode } from 'react';

export const EditorSidebar = ({
  children,
}: {
  children: ReactNode | ReactNode[];
}) => {
  return (
    <div
      className="flex flex-col items-center gap-4 overflow-hidden w-[288px] h-full p-4 bg-background border rounded-2xl!"
      data-testid="editor-sidebar"
    >
      <div className="w-full overflow-y-auto overflow-x-hidden">{children}</div>
    </div>
  );
};
