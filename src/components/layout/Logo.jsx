import Link from 'next/link';
import Image from 'next/image';

export default function Logo({ showText = true }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Thirsty for Knowledge, home">
      <Image
        src="/images/tfk_logo.svg"
        alt=""
        width={28}
        height={28}
        priority
        className="h-7 w-7"
      />
      {showText && (
        <span className="font-display leading-none text-text">
          <span className="hidden text-xs text-text-muted sm:block">Thirsty for</span>
          <span className="block text-base tracking-tight">Knowledge</span>
        </span>
      )}
    </Link>
  );
}
