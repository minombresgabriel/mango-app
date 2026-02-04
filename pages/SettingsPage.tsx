
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { ThemeColor, Language, Achievement, ALL_ACHIEVEMENTS, CurrencyPosition } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useDisplay } from '../contexts/DisplayContext';

interface SettingsPageProps {
    unlockedAchievements: string[];
}

const SettingsPage: React.FC<SettingsPageProps> = ({ unlockedAchievements }) => {
    const { currentUser, updateUser, household, inviteMember, isFamilyMode } = useAuth();
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();
    const { 
        showDecimals, setShowDecimals, 
        currencySymbol, setCurrencySymbol, 
        currencyPosition, setCurrencyPosition 
    } = useDisplay();
    
    // Profile State
    const [name, setName] = useState(currentUser?.name || '');

    // Household State (Invite only now)
    const [inviteEmail, setInviteEmail] = useState('');

    useEffect(() => {
        setName(currentUser?.name || '');
    }, [currentUser]);

    const handleProfileUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            updateUser({ name: name.trim() });
            alert('Profile updated successfully!');
        }
    };
    
    const handleInviteMember = (e: React.FormEvent) => {
        e.preventDefault();
        if (inviteEmail.trim()) {
            inviteMember(inviteEmail.trim());
            setInviteEmail('');
        }
    };

    if (!currentUser || !household) return null;
    
    const themeOptions: { value: ThemeColor, name: string, color: string }[] = [
        { value: 'emerald', name: 'Emerald', color: 'bg-emerald-500' },
        { value: 'blue', name: 'Sky Blue', color: 'bg-blue-500' },
        { value: 'indigo', name: 'Indigo', color: 'bg-indigo-500' },
        { value: 'rose', name: 'Rose', color: 'bg-rose-500' },
    ];

    const currencyPresets = ['$', '€', '£', '¥', '₹', '₪', '₩', '₱'];

    return (
        <div className="space-y-8 pb-10">
            <h1 className="text-3xl font-bold text-slate-800">{t('settings_title')}</h1>

            {/* Appearance Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-700 mb-4">{t('settings_appearance')}</h2>
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">{t('settings_theme_color')}</label>
                        <div className="flex space-x-3">
                            {themeOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => setTheme(option.value)}
                                    className={`h-10 w-10 rounded-full ${option.color} ${theme === option.value ? 'ring-2 ring-offset-2 ring-emerald-500' : ''} transition-all active:scale-95`}
                                    aria-label={`Set theme to ${option.name}`}
                                />
                            ))}
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="language-select" className="block text-sm font-medium text-slate-600 mb-1">{t('settings_language')}</label>
                            <select
                                id="language-select"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value as Language)}
                                className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                            >
                                <option value="en">English</option>
                                <option value="es">Español</option>
                            </select>
                        </div>
                        <div className="flex flex-col justify-end">
                            <label htmlFor="decimal-toggle" className="text-sm font-medium text-slate-600 mb-1">{t('settings_show_decimals')}</label>
                            <div className="flex items-center h-full">
                                <button 
                                    id="decimal-toggle"
                                    onClick={() => setShowDecimals(!showDecimals)}
                                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${showDecimals ? 'bg-emerald-500' : 'bg-slate-200'}`}
                                >
                                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${showDecimals ? 'translate-x-5' : 'translate-x-0'}`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider mb-4">{t('settings_currency')}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-2">{t('settings_currency_symbol')}</label>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {currencyPresets.map(sym => (
                                        <button 
                                            key={sym}
                                            onClick={() => setCurrencySymbol(sym)}
                                            className={`w-10 h-10 rounded-lg border font-bold transition-all ${currencySymbol === sym ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-200'}`}
                                        >
                                            {sym}
                                        </button>
                                    ))}
                                </div>
                                <input 
                                    type="text"
                                    value={currencySymbol}
                                    onChange={(e) => setCurrencySymbol(e.target.value)}
                                    className="block w-20 px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-center font-bold"
                                    placeholder="Symbol"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-2">{t('settings_currency_position')}</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button 
                                        onClick={() => setCurrencyPosition('prefix')}
                                        className={`px-4 py-2 rounded-lg border text-xs font-bold transition-all ${currencyPosition === 'prefix' ? 'bg-emerald-50 text-emerald-700 border-emerald-500' : 'bg-white text-slate-500 border-slate-200'}`}
                                    >
                                        {t('settings_prefix')}
                                    </button>
                                    <button 
                                        onClick={() => setCurrencyPosition('suffix')}
                                        className={`px-4 py-2 rounded-lg border text-xs font-bold transition-all ${currencyPosition === 'suffix' ? 'bg-emerald-50 text-emerald-700 border-emerald-500' : 'bg-white text-slate-500 border-slate-200'}`}
                                    >
                                        {t('settings_suffix')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Profile Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-700 mb-4">{t('settings_profile')}</h2>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700">{t('settings_display_name')}</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white text-slate-900 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            required
                        />
                    </div>
                    <div className="text-right">
                         <button type="submit" className="px-6 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-all shadow-md active:scale-[0.98]">{t('settings_save_changes')}</button>
                    </div>
                </form>
            </div>
            
            {/* Achievements Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-700 mb-4">Achievements</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {ALL_ACHIEVEMENTS.map(ach => {
                        const isUnlocked = unlockedAchievements.includes(ach.id);
                        return (
                            <div key={ach.id} className={`p-4 rounded-lg flex items-center space-x-4 border ${isUnlocked ? 'bg-amber-50 border-amber-200 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                                <div className={`text-3xl ${isUnlocked ? '' : 'grayscale opacity-30'}`}>{ach.icon}</div>
                                <div className="flex-1">
                                    <h3 className={`font-bold ${isUnlocked ? 'text-amber-800' : 'text-slate-400'}`}>{ach.name}</h3>
                                    <p className={`text-sm ${isUnlocked ? 'text-amber-700' : 'text-slate-400'}`}>{ach.description}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

             {/* Household Section (Conditional) */}
            {isFamilyMode && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h2 className="text-xl font-bold text-slate-700 mb-4">{household.name}</h2>
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-slate-600">{t('settings_household_members')}</h3>
                        {household.members.map(member => (
                            <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <div>
                                    <p className="font-semibold text-slate-800">{member.name}</p>
                                    <p className="text-xs text-slate-500">{member.id}</p>
                                </div>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-200 px-3 py-1 rounded-full">{member.role}</span>
                            </div>
                        ))}
                    </div>

                    {currentUser.role === 'admin' && (
                        <div className="mt-6 border-t border-slate-100 pt-6">
                            <h3 className="text-lg font-semibold text-slate-600">{t('settings_invite_member')}</h3>
                             <p className="text-sm text-slate-600 mt-1 mb-4">
                                {t('settings_invite_member_desc')}
                            </p>
                            <form onSubmit={handleInviteMember} className="flex items-center space-x-2">
                                <input
                                    type="email"
                                    value={inviteEmail}
                                    onChange={e => setInviteEmail(e.target.value)}
                                    placeholder="partner@email.com"
                                    className="flex-grow w-full px-3 py-2 text-slate-900 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    required
                                />
                                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-md hover:bg-emerald-700 shadow-sm">
                                    {t('settings_send_invite')}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SettingsPage;
