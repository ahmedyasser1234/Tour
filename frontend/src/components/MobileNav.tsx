'use client';
import { Link } from '@/i18n/routing';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

export function MobileNav() {
  const pathname = usePathname();
  const tNav = useTranslations('nav');

  if (pathname && pathname.includes('/admin')) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-50 md:hidden flex justify-around items-center py-3 px-4 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
      <Link href="/" className={`flex flex-col items-center gap-1 ${pathname === '/' || pathname.endsWith('/ar') || pathname.endsWith('/en') ? 'text-[#C5A059]' : 'text-gray-400 hover:text-[#C5A059]'}`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
        <span className="text-[10px] font-bold">Home</span>
      </Link>
      <Link href="/book" className={`flex flex-col items-center gap-1 ${pathname.includes('/book') ? 'text-[#C5A059]' : 'text-gray-400 hover:text-[#C5A059]'}`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
        <span className="text-[10px] font-bold">Book</span>
      </Link>
      <Link href="/search" className={`flex flex-col items-center gap-1 ${pathname.includes('/search') ? 'text-[#C5A059]' : 'text-gray-400 hover:text-[#C5A059]'}`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        <span className="text-[10px] font-bold">Search</span>
      </Link>
    </div>
  );
}
