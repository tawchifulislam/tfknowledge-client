'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

// The shadcn menu with this site's look: rounded, frosted, roomy items.
export const Menu = DropdownMenu;
export const MenuTrigger = DropdownMenuTrigger;
export const MenuSeparator = DropdownMenuSeparator;

export function MenuContent({ className, ...props }) {
  return (
    <DropdownMenuContent
      sideOffset={8}
      className={cn('menu-panel border-0 p-1.5 ring-0', className)}
      {...props}
    />
  );
}

export function MenuItem({ className, danger = false, ...props }) {
  return (
    <DropdownMenuItem
      className={cn(
        'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm text-text transition-colors focus:bg-surface-2 focus:text-text',
        danger && 'text-destructive focus:bg-destructive/10 focus:text-destructive',
        className,
      )}
      {...props}
    />
  );
}
