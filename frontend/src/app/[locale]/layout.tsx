import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import "../globals.css";
import { Providers } from "../../components/Providers";
import { Header } from "../../components/Header";
import { Footer } from "../../components/Footer";
import { MobileNav } from "../../components/MobileNav";
import { TawkToChat } from "../../components/TawkToChat";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

const tajawal = Tajawal({ subsets: ["latin", "arabic"], weight: ["300", "400", "500", "700"] });

export const metadata: Metadata = {
  title: "South Sinai Tourism Platform",
  description: "Luxury tourism and transportation platform in South Sinai, Egypt.",
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  const locale = resolvedParams.locale;
  
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      <body className={`${tajawal.className} flex flex-col min-h-screen`}>
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <Header />
            <div className="flex-1 pb-16 md:pb-0">
              {children}
            </div>
            <Footer />
            <TawkToChat />
            <MobileNav />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
