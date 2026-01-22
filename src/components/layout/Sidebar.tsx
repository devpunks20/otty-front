import { useState } from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { 
    path: '/training', 
    label: 'Training', 
    icon: '🏠',
  },
  { 
    path: '/dictionary', 
    label: 'Dictionary', 
    icon: '📘',
  },
  { 
    path: '/profile', 
    label: 'Profile', 
    icon: '👤',
  },
];

export function Sidebar() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <aside 
      className="hidden md:flex fixed left-0 top-0 h-full bg-white flex-col py-6 px-4 z-40 animate-fade-in"
      style={{ width: '330px', borderRight: '2px solid #EAEAEA' }}
    >
      {/* Logo */}
      <div 
        className="flex items-center gap-3 px-3 mb-8 cursor-pointer transition-transform duration-200 hover:scale-105"
      >
        <img 
          src="/images/logo.jpg" 
          alt="Otty ASL Logo"
          className="transition-transform duration-300 hover:rotate-6"
          style={{ 
            width: '66px', 
            height: '66px', 
            borderRadius: '19px',
            objectFit: 'cover'
          }}
        />
        <span 
          style={{
            fontWeight: 800,
            fontSize: '25px',
            lineHeight: '21px',
            color: '#000000'
          }}
        >
          Otty ASL
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-4">
        {navItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            onMouseEnter={() => setHoveredItem(item.path)}
            onMouseLeave={() => setHoveredItem(null)}
            className={({ isActive }) => `
              transition-all duration-200 ease-out
              ${isActive ? 'active-nav' : ''}
            `}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '12px 21px',
              borderRadius: '21px',
              backgroundColor: isActive 
                ? '#DFF5CF' 
                : hoveredItem === item.path 
                  ? '#F5F5F5' 
                  : 'transparent',
              border: isActive 
                ? '3px solid #58CC02' 
                : hoveredItem === item.path 
                  ? '3px solid #E5E5E5' 
                  : '3px solid transparent',
              boxShadow: isActive 
                ? '0px 4px 0px #58CC02' 
                : hoveredItem === item.path 
                  ? '0px 2px 0px #E5E5E5' 
                  : 'none',
              textDecoration: 'none',
              height: '66px',
              width: '270px',
              transform: hoveredItem === item.path && !isActive 
                ? 'translateX(8px) scale(1.02)' 
                : 'translateX(0) scale(1)',
              animation: `fadeIn 0.3s ease-out ${index * 0.1}s both`,
            })}
          >
            <span 
              className="text-3xl transition-transform duration-200"
              style={{
                transform: hoveredItem === item.path ? 'scale(1.2) rotate(-5deg)' : 'scale(1) rotate(0deg)',
              }}
            >
              {item.icon}
            </span>
            <span 
              className="transition-colors duration-200"
              style={{
                fontWeight: 800,
                fontSize: '25px',
                lineHeight: '21px',
                color: hoveredItem === item.path ? '#58CC02' : '#000000'
              }}
            >
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
