/* eslint-disable react/jsx-pascal-case */
/* eslint decipad/css-prop-named-variable: 0 */
import {
  isCollapsed,
  useElement,
  usePlateEditorState,
  useRemoveNodeButton,
} from '@udecode/plate-common';
import { useReadOnly, useSelected } from 'slate-react';
import React, { useEffect } from 'react';
import {
  floatingMediaActions,
  useFloatingMediaSelectors,
} from '@udecode/plate-media';
import { Popover, PopoverAnchor, PopoverContent } from './popover';
import { Icons } from './icons';
import { FloatingMedia as FloatingMediaPrimitive } from '@udecode/plate-media/dist/media/FloatingMedia/FloatingMedia';
import { inputVariants } from './input';
import { Button, buttonVariants } from './button';
import { Separator } from './separator';

export interface MediaPopoverProps {
  pluginKey?: string;
  children: React.ReactNode;
}

export const MediaPopover = ({ pluginKey, children }: MediaPopoverProps) => {
  const readOnly = useReadOnly();
  const selected = useSelected();
  const editor = usePlateEditorState();

  const isOpen = !readOnly && selected && isCollapsed(editor.selection);
  const isEditing = useFloatingMediaSelectors().isEditing();

  useEffect(() => {
    if (!isOpen && isEditing) {
      floatingMediaActions.isEditing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const element = useElement();
  const { props: buttonProps } = useRemoveNodeButton({ element });

  if (readOnly) return <>{children}</>;

  return (
    <Popover open={isOpen} modal={false}>
      <PopoverAnchor>{children}</PopoverAnchor>

      <PopoverContent
        className="w-auto p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {isEditing ? (
          <div className="flex w-[330px] flex-col">
            <div className="flex items-center">
              <div className="flex items-center pl-3 text-slate-500 dark:text-slate-400">
                <Icons.link className="w-[18px]" />
              </div>

              <FloatingMediaPrimitive.UrlInput
                className={inputVariants({ variant: 'ghost', h: 'sm' })}
                placeholder="Paste the embed link..."
                options={{
                  pluginKey,
                }}
              />
            </div>
          </div>
        ) : (
          <div className="box-content flex h-9 items-center gap-1">
            <FloatingMediaPrimitive.EditButton
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Edit link
            </FloatingMediaPrimitive.EditButton>

            <Separator orientation="vertical" className="my-1" />

            <Button variant="ghost" size="sms" {...buttonProps}>
              <Icons.delete className="h-4 w-4" />
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};
