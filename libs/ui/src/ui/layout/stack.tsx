import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from 'libs/lib/utils';

const stackVariants = cva('gap-2', {
  variants: {
    variant: {
      horizontal: 'flex flex-row',
      vertical: 'flex flex-col',
      z: 'grid grid-cols-1 grid-rows-1 [&>*]:col-start-1 [&>*]:row-start-1',
    },
  },
  defaultVariants: {
    variant: 'horizontal',
  },
});

export type StackProps = React.ComponentProps<'div'> &
  VariantProps<typeof stackVariants> & {
    asChild?: boolean;
  };

/**
 * Stack component for layout.
 * - horizontal: flex-row (default)
 * - vertical: flex-col
 * - z: grid, all children stacked in one cell
 */
export function Stack({
  className,
  variant,
  asChild = false,
  ...props
}: StackProps) {
  const Comp = asChild ? Slot : 'div';
  const Component = Comp as React.ElementType;

  return (
    <Component
      data-slot="stack"
      className={cn(stackVariants({ variant, className }))}
      {...props}
    />
  );
}

export function HStack(props: Omit<StackProps, 'variant'>) {
  return <Stack variant="horizontal" {...props} />;
}

export function VStack(props: Omit<StackProps, 'variant'>) {
  return <Stack variant="vertical" {...props} />;
}

export function ZStack(props: Omit<StackProps, 'variant'>) {
  return <Stack variant="z" {...props} />;
}

export { stackVariants };
