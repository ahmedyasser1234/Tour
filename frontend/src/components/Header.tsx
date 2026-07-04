'use client';
import { Link } from "@/i18n/routing";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export function Header() {
  const tNav = useTranslations('nav');
  const tHero = useTranslations('hero');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      
      // Fetch user profile to get role
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(async res => {
          if (res.status === 401) {
            localStorage.removeItem('token');
            setIsLoggedIn(false);
            throw new Error('Unauthorized');
          }
          return res.json();
        })
        .then(data => {
          if (data && data.role) {
            setUserRole(data.role);
          }
        })
        .catch(() => {});

      // Fetch notifications
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/notifications/my-notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(async res => {
          if (res.status === 401) {
            localStorage.removeItem('token');
            setIsLoggedIn(false);
            throw new Error('Unauthorized');
          }
          return res.json();
        })
        .then(data => {
          if (Array.isArray(data)) {
            setNotifications(data);
            setUnreadCount(data.filter((n: any) => !n.isRead).length);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    router.push('/login');
  };

  if (pathname && pathname.includes('/admin')) return null;

  return (
    <header className="sticky top-0 w-full z-50 bg-[#fdfcf9] border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold tracking-wider">
          <span className="text-[#C5A059]">SINAI</span> <span className="text-[#2b2b2b]">LUXURY</span>
        </Link>
        <nav className="hidden md:flex gap-8 text-[#2b2b2b] font-medium items-center">
          <Link href="/" className="hover:text-[#C5A059] border-b-2 border-transparent hover:border-[#C5A059] pb-1 transition-all">{tNav('home')}</Link>
          <Link href="/about" className="hover:text-[#C5A059] border-b-2 border-transparent hover:border-[#C5A059] pb-1 transition-all">{tNav('about')}</Link>
          
          <div className="relative group">
            <button className="hover:text-[#C5A059] border-b-2 border-transparent hover:border-[#C5A059] pb-1 transition-all flex items-center gap-1">
              {tNav('services')}
              <svg className="w-4 h-4 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            <div className="absolute top-full right-0 mt-2 w-48 bg-[#fdfcf9] text-gray-900 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden border border-[#C5A059]/20">
              <Link href="/safari" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors">
                {tNav('safari')}
              </Link>
              <Link href="/yacht" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors">
                {tNav('yacht')}
              </Link>
              <Link href="/water-sports" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors">
                {tNav('waterSports')}
              </Link>
              <Link href="/transfers" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors">
                {tNav('transfers')}
              </Link>
              <Link href="/dolphin-show" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors">
                {tNav('dolphinShow')}
              </Link>
              <Link href="/night-club" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] transition-colors">
                {tNav('nightClub')}
              </Link>
            </div>
          </div>

          <Link href="/contact" className="hover:text-[#C5A059] border-b-2 border-transparent hover:border-[#C5A059] pb-1 transition-all">{tNav('contact')}</Link>
        </nav>
        <div className="flex gap-4 items-center text-[#2b2b2b]">
          <LanguageSwitcher />
          
          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <div className="relative">
                <button 
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="relative hover:text-[#C5A059] transition-colors flex items-center justify-center p-1"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute top-full left-0 md:right-0 md:left-auto mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                    <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-gray-800">الإشعارات</h3>
                      {unreadCount > 0 && (
                        <span className="text-xs bg-[#C5A059] text-white px-2 py-1 rounded-full">{unreadCount} جديد</span>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notif: any) => (
                          <div key={notif.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors ${!notif.isRead ? 'bg-blue-50/30' : ''}`}>
                            <p className="text-sm font-semibold text-gray-800 mb-1">{notif.title}</p>
                            <p className="text-xs text-gray-600 line-clamp-2">{notif.message}</p>
                            <span className="text-[10px] text-gray-400 mt-2 block">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center text-gray-500 text-sm">
                          لا توجد إشعارات
                        </div>
                      )}
                    </div>
                    <Link href="/dashboard" onClick={() => setIsNotifOpen(false)} className="block w-full text-center p-3 text-sm font-bold text-[#0B3D91] hover:bg-gray-50 border-t border-gray-50">
                      عرض كل الإشعارات
                    </Link>
                  </div>
                )}
                {isNotifOpen && (
                  <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)}></div>
                )}
              </div>
              <div className="relative group">
                <Link href={userRole === 'ADMIN' ? '/admin' : '/dashboard'} className="hover:text-[#C5A059] transition-colors block">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                </Link>
                <div className="absolute top-full left-0 md:right-0 md:left-auto mt-2 w-40 bg-[#fdfcf9] text-gray-900 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden border border-[#C5A059]/20">
                  {userRole === 'ADMIN' && (
                    <Link href="/admin" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors font-bold text-[#0B3D91]">
                      لوحة الإدارة
                    </Link>
                  )}
                  <Link href="/dashboard" className="block px-4 py-3 hover:bg-[#C5A059]/10 hover:text-[#C5A059] border-b border-gray-100 transition-colors text-right">
                    حسابي
                  </Link>
                  <button onClick={handleLogout} className="block w-full text-right px-4 py-3 hover:bg-gray-50 text-red-500 hover:text-red-600 transition-colors">
                    تسجيل الخروج
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link href="/login" className="hover:text-[#C5A059] transition-colors flex items-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </Link>
          )}

          <Link href="/book" className="bg-gradient-to-r from-[#E8C881] to-[#A37B31] text-white px-6 py-2 rounded-lg shadow-md font-bold hover:opacity-90 transition-opacity">
            {tHero('bookTransfer')}
          </Link>
        </div>
      </div>
    </header>
  );
}
