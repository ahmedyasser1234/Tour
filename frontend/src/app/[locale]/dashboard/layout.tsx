'use client';

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const t = useTranslations('dashboard');

  const navItems = [
    { label: t('myBookings'), href: '/dashboard' },
    { label: 'Profile', href: '/dashboard/profile' },
    { label: 'Invoices', href: '/dashboard/invoices' },
    { label: 'Notifications', href: '/dashboard/notifications' },
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/users/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.id) {
          setUser(data);
        } else {
          router.push('/login');
        }
      })
      .catch(() => {
        router.push('/login');
      });
  }, [router]);

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">{t('loading')}</div>;
  }

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-[#0B3D91] rounded-full flex items-center justify-center text-white font-bold text-xl">
                {initials}
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{user.firstName} {user.lastName}</h3>
                <p className="text-sm text-gray-500">{user.role === 'ADMIN' ? t('admin') : t('premium')}</p>
              </div>
            </div>
            <nav className="space-y-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className="block px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-[#0B3D91] transition-colors font-medium">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
