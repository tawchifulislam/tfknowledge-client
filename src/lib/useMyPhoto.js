'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getMyProfile } from '@/lib/api';

// The photo saved on the profile, falling back to the Google account photo.
// It is read again on every page change, so a new photo shows up right away.
export default function useMyPhoto(user) {
  const pathname = usePathname();
  const [photo, setPhoto] = useState(null);
  const id = user?.id;

  useEffect(() => {
    if (!id) return;
    getMyProfile()
      .then(data => setPhoto(data?.profile?.photo || null))
      .catch(() => {});
  }, [id, pathname]);

  return (id && photo) || user?.image;
}
