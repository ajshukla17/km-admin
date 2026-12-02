import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D5C53] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[#0D5C53] text-white hover:bg-[#1A7A6F] shadow-xs',
        destructive:
          'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border border-[rgba(255,90,54,0.3)] hover:bg-[rgba(255,90,54,0.25)]',
        danger:
          'bg-[rgba(255,90,54,0.15)] text-[#FF5A36] border border-[rgba(255,90,54,0.3)] hover:bg-[rgba(255,90,54,0.25)]',
        outline:
          'border border-[rgba(255,255,255,0.15)] bg-transparent text-[rgba(255,255,255,0.7)] hover:border-[rgba(13,92,83,0.6)] hover:text-white hover:bg-[rgba(255,255,255,0.03)]',
        secondary:
          'border border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.04)] text-[rgba(255,255,255,0.8)] hover:border-[rgba(13,92,83,0.6)] hover:text-white',
        ghost:
          'text-[rgba(255,255,255,0.7)] hover:bg-[rgba(255,255,255,0.06)] hover:text-white',
        link: 'text-[#1A7A6F] underline-offset-4 hover:underline hover:text-white',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8 text-base',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
