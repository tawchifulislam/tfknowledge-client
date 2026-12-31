'use client';

import { useEffect, useState } from 'react';
import { getAdminLevel } from '@/lib/api';
import useMyPhoto from '@/lib/useMyPhoto';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from '@/lib/auth-client';
import {
  IconUser,
  IconWrite,
  IconManage,
  IconSignOut,
  IconCollection,
  IconSeal,
} from '@/components/shared/icons';
import Avatar from '@/components/shared/Avatar';
import {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuSeparator,
} from '@/components/shared/Menu';

export default function ProfileMenu() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (isAdmin) getAdminLevel().then(data => setLevel(data.level)).catch(() => {});
  }, [isAdmin]);
  const photo = useMyPhoto(session?.user);

  return (
    <Menu>
      <MenuTrigger
        aria-label="Account menu"
        className="rounded-full transition-transform duration-200 active:scale-90"
      >
        <Avatar name={session?.user?.name} image={photo} size={40} />
      </MenuTrigger>
      <MenuContent align="end" className="w-52">
        <MenuItem onClick={() => router.push('/profile')}>
          <IconUser size={20} />
          Profile
        </MenuItem>

        {isAdmin ? (
          <>
            <MenuItem onClick={() => router.push('/admin/write')}>
              <IconWrite size={20} />
              Write an article
            </MenuItem>
            <MenuItem onClick={() => router.push('/admin/posts')}>
              <IconManage size={20} />
              Manage articles
            </MenuItem>
            <MenuItem onClick={() => router.push('/admin/review')}>
              <IconSeal size={20} />
              Review submissions
            </MenuItem>
            {level === 1 && (
              <MenuItem onClick={() => router.push('/admin/team')}>
                <IconCollection size={20} />
                Admin team
              </MenuItem>
            )}
          </>
        ) : (
          <>
          <MenuItem onClick={() => router.push('/profile#drafts')}>
            <IconWrite size={20} />
            My drafts
          </MenuItem>
          <MenuItem onClick={() => router.push('/profile/research')}>
            <IconCollection size={20} />
            My articles
          </MenuItem>
          </>
        )}

        <MenuSeparator />
        <MenuItem danger onClick={() => signOut()}>
          <IconSignOut size={20} />
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
