
"use client";
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import QuizVerseLogo from './QuizVerseLogo';
import { Button } from '@/components/ui/button';
import { BarChart3, Home, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({ title: "Signed Out", description: "You have been successfully signed out." });
      router.push('/login');
    } catch (error) {
      toast({ title: "Error", description: "Failed to sign out.", variant: "destructive" });
    }
  };

  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50 backdrop-blur-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" aria-label="QuizVerse Home">
          <QuizVerseLogo />
        </Link>
        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <Button variant={pathname === '/' ? "default" : "outline"} asChild size="sm">
                <Link href="/">
                  <Home className="mr-2 h-4 w-4" /> Test
                </Link>
              </Button>
              <Button variant={pathname === '/stats' ? "default" : "outline"} asChild size="sm">
                <Link href="/stats">
                  <BarChart3 className="mr-2 h-4 w-4" /> Stats
                </Link>
              </Button>
              <Button variant="ghost" onClick={handleSignOut} size="sm">
                <LogOut className="mr-2 h-4 w-4" /> Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button variant={pathname === '/login' ? "default" : "outline"} asChild size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button variant="secondary" asChild size="sm">
                 <Link href="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
