'use client';

import { useRouter } from 'next/navigation';
import { User, PenLine, FileText, LogOut } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function ProfileMenu() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const image = session?.user?.image;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border bg-surface hover:bg-surface-2"
      >
        {image ? (
          <img
            src={image}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <User size={16} className="text-text" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-44 p-1">
        <DropdownMenuItem
          onClick={() => router.push('/profile')}
          className="flex items-center gap-2 py-2 text-sm"
        >
          <User size={14} />
          Profile
        </DropdownMenuItem>

        {isAdmin && (
          <>
            <DropdownMenuItem
              onClick={() => router.push('/admin/write')}
              className="flex items-center gap-2 py-2 text-sm"
            >
              <PenLine size={14} />
              Write
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push('/admin/posts')}
              className="flex items-center gap-2 py-2 text-sm"
            >
              <FileText size={14} />
              Manage posts
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => signOut()}
          className="flex items-center gap-2 py-2 text-sm text-destructive focus:text-destructive"
        >
          <LogOut size={14} />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
