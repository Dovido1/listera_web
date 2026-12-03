import { Outlet } from 'react-router-dom';

function AuthLayout() {
  return (
    <div className="min-h-screen flex">

      {/* Côté gauche */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0A0F0E]
        flex-col items-center justify-center p-16 text-center">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <svg width="44" height="44" viewBox="0 0 36 36" fill="none">
            <path d="M18 2 L32 10 L32 26 L18 34 L4 26 L4 10 Z"
              fill="none" stroke="#0ECFB0" strokeWidth="1.2" opacity="0.4"/>
            <path d="M18 7 L28 13 L28 25 L18 31 L8 25 L8 13 Z"
              fill="rgba(14,207,176,0.07)" stroke="#0ECFB0"
              strokeWidth="0.8" opacity="0.7"/>
            <path d="M13 11 L13 25 L24 25"
              stroke="#0ECFB0" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="24" cy="18" r="2" fill="#0ECFB0"/>
          </svg>
          <span className="text-white font-bold text-2xl tracking-tight">
            Listera
          </span>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-[#0ECFB0]/10
          border border-[#0ECFB0]/20 rounded-full px-4 py-2 mb-8">
          <div className="w-2 h-2 bg-[#0ECFB0] rounded-full animate-pulse"/>
          <span className="text-[#0ECFB0] text-sm font-medium">
            Plateforme multi-marketplace
          </span>
        </div>

        {/* Titre */}
        <h1 className="text-white text-5xl font-bold leading-tight mb-6">
          Vendez partout,<br />
          <span className="text-[#0ECFB0]">gérez ici.</span>
        </h1>

        {/* Sous-titre */}
        <p className="text-[#7A9E9B] text-lg leading-relaxed max-w-sm">
          Centralisez vos annonces sur eBay, Etsy, Mercari et Poshmark
          depuis une seule interface.
        </p>

        {/* Séparateur */}
        <div className="h-px w-24 bg-[#1C2423] my-10"/>

        {/* Stats */}
        <div className="flex gap-12">
          <div>
            <div className="text-[#0ECFB0] text-3xl font-bold">5+</div>
            <div className="text-[#3A5250] text-sm mt-1">Marketplaces</div>
          </div>
          <div>
            <div className="text-[#0ECFB0] text-3xl font-bold">70%</div>
            <div className="text-[#3A5250] text-sm mt-1">Automatisé</div>
          </div>
          <div>
            <div className="text-[#0ECFB0] text-3xl font-bold">0</div>
            <div className="text-[#3A5250] text-sm mt-1">Survente</div>
          </div>
        </div>

      </div>

      {/* Côté droit — formulaire */}
      <div className="w-full lg:w-1/2 flex items-center
        justify-center px-16 bg-[#F4F7F6]">
        <div className="w-full max-w-md">

          {/* Logo mobile */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
              <path d="M18 2 L32 10 L32 26 L18 34 L4 26 L4 10 Z"
                fill="none" stroke="#0ECFB0" strokeWidth="1.2" opacity="0.4"/>
              <path d="M13 11 L13 25 L24 25"
                stroke="#0ECFB0" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="24" cy="18" r="2" fill="#0ECFB0"/>
            </svg>
            <span className="text-[#0A0F0E] font-bold text-xl">Listera</span>
          </div>

          <Outlet />

        </div>
      </div>

    </div>
  );
}

export default AuthLayout;