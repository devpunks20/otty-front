export function Header() {
  return (
    <>
      {/* Desktop Header - hidden on mobile */}
      <header 
        className="hidden md:block fixed top-0 right-0 h-16 bg-white z-30"
        style={{ left: '330px', borderBottom: '1px solid #EAEAEA' }}
      />
      
      {/* Mobile Header - visible only on mobile */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white z-30 border-b border-gray-100 flex items-center justify-center px-4">
        <div className="flex items-center gap-2">
          <img 
            src="/images/logo.jpg" 
            alt="Otty ASL"
            className="w-8 h-8 rounded-lg object-cover"
          />
          <span className="font-extrabold text-lg text-gray-800">Otty ASL</span>
        </div>
      </header>
    </>
  );
}
