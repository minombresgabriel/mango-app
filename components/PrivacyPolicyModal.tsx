import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl max-h-[80vh] flex flex-col" 
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-policy-title"
      >
        <h2 id="privacy-policy-title" className="text-2xl font-bold mb-4 text-slate-800">{t('privacy_title')}</h2>
        <div className="overflow-y-auto space-y-4 text-slate-600 text-sm pr-2">
            <p><strong>{t('privacy_last_updated')}</strong> {new Date().toLocaleDateString()}</p>
            <p>{t('privacy_intro')}</p>
            
            <h3 className="font-bold text-slate-700 pt-2">{t('privacy_data_title')}</h3>
            <p>{t('privacy_data_content')}</p>

            <h3 className="font-bold text-slate-700 pt-2">{t('privacy_storage_title')}</h3>
            <p>{t('privacy_storage_content_firebase_1')}</p>
            <p className="font-semibold text-slate-700 mt-2">{t('privacy_storage_firebase_bullets_title')}</p>
            <ul className="list-disc list-inside space-y-1 pl-4">
                <li>{t('privacy_storage_firebase_bullet_1')}</li>
                <li>{t('privacy_storage_firebase_bullet_2')}</li>
                <li>{t('privacy_storage_firebase_bullet_3')}</li>
            </ul>
            
            <h3 className="font-bold text-slate-700 pt-2">{t('privacy_data_security_title')}</h3>
            <p>{t('privacy_data_security_content')}</p>

             <h3 className="font-bold text-slate-700 pt-2">{t('privacy_consent_title')}</h3>
            <p>{t('privacy_consent_content')}</p>
        </div>
        <div className="flex justify-end pt-6 mt-auto border-t">
          <button 
            onClick={onClose} 
            className="px-4 py-2 bg-[var(--color-primary)] text-white font-semibold rounded-md hover:bg-[var(--color-primary-hover)]"
          >
            {t('privacy_close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyModal;
