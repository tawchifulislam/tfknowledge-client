'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getMyProfile } from '@/lib/api';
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
  const pathname = usePathname();
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    getMyProfile()
      .then(data => setPhoto(data?.profile?.photo || null))
      .catch(() => {});
  }, [pathname]);

  return (
    <Menu>
      <MenuTrigger
        aria-label="Account menu"
        className="rounded-full transition-transform duration-200 active:scale-90"
      >
        <Avatar name={session?.user?.name} image={photo || session?.user?.image} size={40} />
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
          </>
        ) : (
          <MenuItem onClick={() => router.push('/profile/research')}>
            <IconCollection size={20} />
            My articles
          </MenuItem>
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
