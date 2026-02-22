import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useCustomAdminAuth } from '../hooks/useCustomAdminAuth';
import { useIsCallerAdmin } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, ShieldCheck } from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { isCustomAdminAuthenticated } = useCustomAdminAuth();
  const { data: isAdmin } = useIsCallerAdmin();
  const [isOpen, setIsOpen] = useState(false);

  const isIIAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const hasAdminAccess = isAdmin || isCustomAdminAuthenticated;

  const handleAuthClick = () => {
    navigate({ to: '/admin-login' });
    setIsOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/products', label: 'Products' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <img 
            src="/assets/generated/company-logo-transparent.dim_200x100.png" 
            alt="Logo" 
            className="h-10 w-auto"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium transition-colors hover:text-primary"
              activeProps={{ className: 'text-primary' }}
            >
              {link.label}
            </Link>
          ))}
          {hasAdminAccess && (
            <Link
              to="/admin"
              className="text-sm font-medium transition-colors hover:text-primary flex items-center gap-1"
              activeProps={{ className: 'text-primary' }}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <Button
            onClick={handleAuthClick}
            variant={isIIAuthenticated || isCustomAdminAuthenticated ? 'outline' : 'default'}
            size="sm"
            className="hidden md:flex"
          >
            {isIIAuthenticated || isCustomAdminAuthenticated ? 'Admin Panel' : 'Login'}
          </Button>

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col space-y-4 mt-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="text-lg font-medium transition-colors hover:text-primary"
                    activeProps={{ className: 'text-primary' }}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                {hasAdminAccess && (
                  <Link
                    to="/admin"
                    className="text-lg font-medium transition-colors hover:text-primary flex items-center gap-2"
                    activeProps={{ className: 'text-primary' }}
                    onClick={() => setIsOpen(false)}
                  >
                    <ShieldCheck className="h-5 w-5" />
                    Admin
                  </Link>
                )}
                <Button
                  onClick={handleAuthClick}
                  variant={isIIAuthenticated || isCustomAdminAuthenticated ? 'outline' : 'default'}
                  className="w-full mt-4"
                >
                  {isIIAuthenticated || isCustomAdminAuthenticated ? 'Admin Panel' : 'Login'}
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
