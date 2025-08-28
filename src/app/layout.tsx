
import type { Metadata } from 'next';
import { Nunito } from 'next/font/google'; // Changed from Inter to Nunito
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import { AuthProvider } from '@/context/AuthContext';

// Configure Nunito font
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', display: 'swap' });

export const metadata: Metadata = {
  title: 'QuizVerse',
  description: 'Expand your knowledge with daily quizzes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nunito.variable} dark`}>
      <head>
        {/* Removed direct Google Fonts links, relying on next/font */}
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col bg-background text-foreground">
        <AuthProvider>
          {/* Animated Orbs */}
          <div className="orb-container">
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>
          </div>
          {/* Grainy Background pseudo-element will be handled by globals.css on body */}
          <Header />
          <main className="flex-grow container mx-auto px-4 py-8 relative z-10"> {/* Ensure main content is above orbs */}
            {children}
          </main>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
