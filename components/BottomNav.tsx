
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

type Page = 'home' | 'budget' | 'goals' | 'debt' | 'settings';

interface BottomNavProps {
  currentPage: string;
  onNavigate: (page: Page) => void;
}

const NavItem: React.FC<{
    page: Page;
    label: string;
    currentPage: string;
    onNavigate: (page: Page) => void;
    children: React.ReactNode;
}> = ({ page, label, currentPage, onNavigate, children }) => {
    const isActive = currentPage === page;
    return (
        <button
            onClick={() => onNavigate(page)}
            className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-all duration-300 relative ${isActive ? 'text-mango-vibrant scale-110' : 'text-mango-slate hover:text-mango-dark'}`}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
        >
            {isActive && <div className="absolute top-0 w-8 h-1 bg-mango-vibrant rounded-full shadow-[0_0_12px_rgba(255,191,0,0.6)]" />}
            <div className="flex flex-col items-center">
                {children}
                <span className={`text-[8px] uppercase tracking-[0.2em] mt-2 ${isActive ? 'font-black' : 'font-bold'}`}>{label}</span>
            </div>
        </button>
    );
}

const BottomNav: React.FC<BottomNavProps> = ({ currentPage, onNavigate }) => {
    const iconSize = "h-6 w-6";
    const { t } = useLanguage();
    
    const HomeIcon = <svg className={iconSize} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75" /></svg>;
    const WalletIcon = <svg className={iconSize} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 3a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9" /></svg>;
    const StarIcon = <svg className={iconSize} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.616.049.865.888.416 1.32l-4.22 3.622a.563.563 0 00-.162.522l1.259 5.347c.194.823-.699 1.433-1.429.997l-4.706-2.917a.563.563 0 00-.54 0L4.81 21.03c-.73.436-1.623-.174-1.429-.997" /></svg>;
    const CardIcon = <svg className={iconSize} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15A2.25 2.25 0 002.25 6.75v10.5A2.25 2.25 0 004.5 19.5z" /></svg>;
    const SettingsIcon = <svg className={iconSize} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;

    return (
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 max-w-lg w-full h-24 bg-white/95 backdrop-blur-md border-t border-mango-divider flex items-center justify-around z-50 px-4 rounded-t-3xl shadow-[0_-12px_40px_rgba(0,0,0,0.06)]">
            <NavItem page="home" label={t('nav_home')} currentPage={currentPage} onNavigate={onNavigate}>{HomeIcon}</NavItem>
            <NavItem page="budget" label={t('nav_budget')} currentPage={currentPage} onNavigate={onNavigate}>{WalletIcon}</NavItem>
            <NavItem page="goals" label={t('nav_goals')} currentPage={currentPage} onNavigate={onNavigate}>{StarIcon}</NavItem>
            <NavItem page="debt" label={t('nav_debt')} currentPage={currentPage} onNavigate={onNavigate}>{CardIcon}</NavItem>
            <NavItem page="settings" label={t('nav_settings')} currentPage={currentPage} onNavigate={onNavigate}>{SettingsIcon}</NavItem>
        </nav>
    );
};

export default BottomNav;
