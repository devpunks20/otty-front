import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

export function MainLayout() {
  return (
    <div className="h-screen overflow-hidden bg-white">
      {/* Sidebar - hidden on mobile */}
      <Sidebar />
      
      {/* Header - hidden on mobile */}
      <Header />
      
      {/* Main content - responsive margins */}
      <main 
        className="h-full overflow-hidden pt-14 md:pt-16 pb-20 md:pb-0 md:ml-[330px]"
      >
        <Outlet />
      </main>
      
      {/* Bottom Navigation - visible only on mobile */}
      <BottomNav />
    </div>
  );
}
