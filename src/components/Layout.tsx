import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LayoutDashboard, Users, BarChart3, Phone, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Layout = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/clients', icon: Users, label: 'Clients' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const NavContent = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Phone className="w-6 h-6 text-sidebar-primary" />
            <h1 className="text-xl font-bold">Sales CRM</h1>
          </div>
          {mobile && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setOpen(false)}
              className="md:hidden"
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
        <p className="text-sm text-sidebar-foreground/60 mt-1">Call Tracking System</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} onClick={() => mobile && setOpen(false)}>
            <Button
              variant="ghost"
              className={cn(
                'w-full justify-start',
                location.pathname === to && 'bg-sidebar-accent text-sidebar-accent-foreground'
              )}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </Button>
          </Link>
        ))}
      </nav>
    </>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r bg-sidebar text-sidebar-foreground flex-col">
        <NavContent />
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold">Sales CRM</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 bg-sidebar text-sidebar-foreground">
              <NavContent mobile />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto pt-16 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
