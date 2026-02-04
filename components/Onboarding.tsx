
import React, { useState, useEffect } from 'react';

interface OnboardingProps {
  onComplete: () => void;
  setCurrentPage: (page: string) => void;
  totalIncome: number;
  remainingToBudget: number;
}

const Tooltip: React.FC<{ children: React.ReactNode; onNext: () => void; position: string; title: string }> = ({ children, onNext, position, title }) => {
    return (
        <div className={`absolute z-50 ${position} w-72 p-6 bg-mango-dark text-white rounded-3xl shadow-2xl animate-fade-in border border-white/10`}>
            <h3 className="font-black text-lg mb-2 text-mango-vibrant uppercase tracking-tight">{title}</h3>
            <p className="text-sm font-medium mb-5 text-white/90 leading-relaxed">{children}</p>
            <button
                onClick={onNext}
                className="w-full px-4 py-3 bg-mango-vibrant text-mango-dark font-black rounded-xl hover:bg-mango-orange transition-colors uppercase tracking-widest text-xs"
            >
                Entendido
            </button>
        </div>
    );
};

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, setCurrentPage, totalIncome, remainingToBudget }) => {
  const [step, setStep] = useState(1);
  const [isTooltipVisible, setIsTooltipVisible] = useState(true);

  useEffect(() => {
    if (step === 2 && totalIncome > 0) {
      setStep(3);
    }
    if (step === 3 && totalIncome > 0 && remainingToBudget >= -1 && remainingToBudget <= 1) {
      setStep(4);
    }
  }, [totalIncome, remainingToBudget, step]);

  useEffect(() => {
    if(step === 2 || step === 3) {
        setIsTooltipVisible(true);
    }
  }, [step]);
  
  const handleStart = () => {
    setCurrentPage('budget');
    setStep(2);
  };

  const handleFinish = () => {
      onComplete();
  };
  
  const renderStep = () => {
      switch (step) {
          case 1:
              return (
                  <div className="fixed inset-0 bg-mango-dark/80 backdrop-blur-md flex justify-center items-center z-50 p-6">
                      <div className="bg-white rounded-3xl p-10 w-full max-w-sm text-center shadow-2xl border border-mango-divider">
                          <div className="text-5xl mb-6">🥭</div>
                          <h2 className="text-3xl font-black mb-3 text-mango-dark">¡Bienvenido a Mango!</h2>
                          <p className="text-mango-slate mb-8 font-bold leading-relaxed">Vamos a organizar tu presupuesto en un par de pasos sencillos.</p>
                          <button
                              onClick={handleStart}
                              className="w-full px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all uppercase tracking-widest"
                          >
                              ¡Vamos allá!
                          </button>
                      </div>
                  </div>
              );
          case 2:
              return (
                  <>
                    {isTooltipVisible &&
                        <Tooltip onNext={() => setIsTooltipVisible(false)} position="bottom-24 left-1/2 -translate-x-1/2" title="1. Tus Ingresos">
                          Empieza agregando tus fuentes de ingresos, como tu sueldo. Esto le dice a Mango cuánto tienes disponible para sembrar.
                        </Tooltip>
                    }
                  </>
              );
          case 3:
               return (
                  <>
                    {isTooltipVisible &&
                        <Tooltip onNext={() => setIsTooltipVisible(false)} position="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" title="2. Dale un propósito">
                          ¡Genial! Ahora asigna ese ingreso a tus categorías. La meta es que "Mangos por Asignar" llegue a exactamente 0.00.
                        </Tooltip>
                    }
                  </>
              );
          case 4:
            return (
                 <div className="fixed inset-0 bg-mango-dark/80 backdrop-blur-md flex justify-center items-center z-50 p-6">
                      <div className="bg-white rounded-3xl p-10 w-full max-w-sm text-center shadow-2xl border border-mango-divider">
                          <div className="text-5xl mb-6">🎊</div>
                          <h2 className="text-3xl font-black mb-3 text-mango-dark">¡Lo lograste!</h2>
                          <p className="text-mango-slate mb-8 font-bold leading-relaxed">Has creado tu primer presupuesto. Ahora tú tienes el control de tus mangos.</p>
                          <button
                              onClick={handleFinish}
                              className="w-full px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all uppercase tracking-widest"
                          >
                              Explorar Mango
                          </button>
                      </div>
                  </div>
            )
          default:
              return null;
      }
  };
  
  return <>{renderStep()}</>;
};

export default Onboarding;
