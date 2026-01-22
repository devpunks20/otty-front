import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/training', label: 'Training', icon: '🏠' },
  { path: '/dictionary', label: 'Dictionary', icon: '📘' },
  { path: '/profile', label: 'Profile', icon: '👤' },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-100 md:hidden z-50 safe-area-bottom">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex flex-col items-center justify-center py-2 px-6
              transition-all duration-200 ease-out
              ${isActive 
                ? 'text-primary scale-110' 
                : 'text-gray-400 hover:text-gray-600 active:scale-95'
              }
            `}
          >
            {({ isActive }) => (
              <>
                <span 
                  className={`text-2xl transition-transform duration-200 ${isActive ? 'animate-bounce-sm' : ''}`}
                >
                  {item.icon}
                </span>
                <span 
                  className={`text-xs font-bold mt-1 transition-colors duration-200 ${
                    isActive ? 'text-primary' : 'text-gray-400'
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute bottom-1 w-1 h-1 bg-primary rounded-full" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
