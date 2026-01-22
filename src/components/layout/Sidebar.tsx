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
  return (
    <aside 
      className="hidden md:flex fixed left-0 top-0 h-full bg-white flex-col py-6 px-4 z-40 animate-fade-in"
      style={{ width: '330px', borderRight: '2px solid #EAEAEA' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 mb-8">
        <img 
          src="/images/logo.jpg" 
          alt="Otty ASL Logo"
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
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => isActive ? 'active-nav' : ''}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '12px 21px',
              borderRadius: '21px',
              backgroundColor: isActive ? '#DFF5CF' : 'transparent',
              border: isActive ? '3px solid #58CC02' : '3px solid transparent',
              boxShadow: isActive ? '0px 4px 0px #58CC02' : 'none',
              textDecoration: 'none',
              height: '66px',
              width: '270px'
            })}
          >
            <span className="text-3xl">{item.icon}</span>
            <span 
              style={{
                fontWeight: 800,
                fontSize: '25px',
                lineHeight: '21px',
                color: '#000000'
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
