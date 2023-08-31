import React, { ComponentProps } from 'react';
import {
  Caption as CaptionPrimitive,
  CaptionTextarea as CaptionTextareaPrimitive,
  useCaptionTextareaState,
} from '@udecode/plate-caption';
import { cva, VariantProps } from 'class-variance-authority';

import { cn } from 'libs/ui/src/utils';

const captionVariants = cva('max-w-full', {
  variants: {
    align: {
      left: 'mr-auto',
      center: 'mx-auto',
      right: 'ml-auto',
    },
  },
  defaultVariants: {
    align: 'center',
  },
});

const Caption = React.forwardRef<
  React.ElementRef<typeof CaptionPrimitive>,
  ComponentProps<typeof CaptionPrimitive> & VariantProps<typeof captionVariants>
>(({ className, style, align, ...props }, ref) => (
  <CaptionPrimitive
    ref={ref}
    className={cn(captionVariants({ align }), className)}
    {...props}
  />
));
Caption.displayName = 'Caption';

const CaptionTextarea = React.forwardRef<
  React.ElementRef<typeof CaptionTextareaPrimitive>,
  ComponentProps<typeof CaptionTextareaPrimitive> & {
    readOnly?: boolean;
  }
>(({ className, readOnly: readOnlyProp, ...props }, ref) => {
  const state = useCaptionTextareaState();
  const readOnly = readOnlyProp ?? state.readOnly;

  return (
    <CaptionTextareaPrimitive
      ref={ref}
      state={{
        ...state,
        readOnly,
      }}
      className={cn(
        'mt-2 w-full resize-none border-none bg-inherit p-0 font-[inherit] text-inherit overflow-y-hidden',
        'focus:outline-none focus:[&::placeholder]:opacity-0',
        'text-center',
        className
      )}
      {...props}
    />
  );
});
CaptionTextarea.displayName = 'CaptionTextarea';

export { Caption, CaptionTextarea };
