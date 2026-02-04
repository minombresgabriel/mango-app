
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import PrivacyPolicyModal from './PrivacyPolicyModal';

export const MangoLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mangoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFBF00" />
        <stop offset="100%" stopColor="#FF8C00" />
      </linearGradient>
    </defs>
    <g transform="translate(50, 50)">
      {/* Premium Slice Shape */}
      <path 
        d="M -38,5 A 42,42 0 1,1 38,5 L 0,0 Z" 
        fill="url(#mangoGrad)" 
        transform="rotate(-10)"
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
      />
      {/* Refined Peel Stroke */}
      <path 
        d="M -41,9 A 48,48 0 0,0 41,9" 
        fill="none" 
        stroke="#2E8B57" 
        strokeWidth="7" 
        strokeLinecap="round"
        transform="rotate(-10)"
      />
      {/* Shine Detail */}
      <path 
        d="M -20,-20 A 25,25 0 0,1 -5,-30" 
        fill="none" 
        stroke="white" 
        strokeWidth="3" 
        strokeLinecap="round" 
        opacity="0.4"
        transform="rotate(-10)"
      />
    </g>
  </svg>
);

const Auth: React.FC = () => {
  const [email, setEmail] = useState('');
  const { login } = useAuth();
  const { t } = useLanguage();
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [lastUserName, setLastUserName] = useState<string | null>(null);

  useEffect(() => {
    const lastUserEmail = localStorage.getItem('one-dollar-last-user');
    if (lastUserEmail && lastUserEmail !== 'guest') {
      const namePart = lastUserEmail.split('@')[0];
      const capitalizedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      setLastUserName(capitalizedName);
      setEmail(lastUserEmail);
    }
  }, []);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      login(email);
    }
  };

  const handleGuestLogin = () => {
    login('guest');
  };

  return (
    <div className="min-h-screen bg-mango-light flex flex-col antialiased">
      <div className="flex-grow flex flex-col justify-center items-center p-6 text-center">
        <div className="mb-10 animate-fade-in">
          <MangoLogo className="h-32 w-32 mx-auto mb-8 drop-shadow-2xl" />
          <h1 className="text-4xl md:text-5xl font-bold text-mango-dark leading-tight">
            Dale un propósito<br /><span className="text-mango-vibrant">a cada mango.</span>
          </h1>
          <p className="text-mango-slate mt-4 text-lg font-medium max-w-md mx-auto">
            La app de presupuesto hecha para Venezuela. Simple, cultural y poderosa.
          </p>
        </div>

        <div className="w-full max-w-sm mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-mango-divider">
            <h2 className="text-xl font-bold text-mango-dark mb-6">
              {lastUserName ? `¡Hola, ${lastUserName}!` : 'Únete a Mango'}
            </h2>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="text-left">
                  <label htmlFor="email" className="block text-xs font-bold text-mango-slate uppercase tracking-widest mb-2 ml-1">
                  Tu correo electrónico
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ej. simon@bolivar.com"
                    required
                    className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant focus:border-mango-vibrant transition-all font-bold"
                  />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all active:scale-95 text-lg uppercase tracking-widest"
              >
                Cosechar Ahora
              </button>
            </form>

            <div className="flex items-center my-6">
              <hr className="flex-grow border-t border-mango-divider" />
              <span className="mx-4 text-mango-slate text-[10px] font-black uppercase tracking-[0.2em]">O</span>
              <hr className="flex-grow border-t border-mango-divider" />
            </div>

            <button
              onClick={handleGuestLogin}
              className="w-full px-4 py-4 bg-white border-2 border-mango-vibrant text-mango-vibrant font-black rounded-2xl hover:bg-mango-vibrant/5 transition-all active:scale-95 text-lg uppercase tracking-widest"
            >
              Probar Mango como Invitado
            </button>
          </div>
          
          <p className="text-center text-xs text-mango-slate mt-8 font-medium px-4">
            Al continuar, aceptas nuestra{' '}
            <button 
              onClick={() => setIsPrivacyModalOpen(true)} 
              className="underline text-mango-dark hover:text-mango-leaf font-bold"
            >
              Política de Privacidad
            </button>
          </p>
        </div>
      </div>

      <PrivacyPolicyModal isOpen={isPrivacyModalOpen} onClose={() => setIsPrivacyModalOpen(false)} />
    </div>
  );
};

export default Auth;
