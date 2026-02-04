import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  confirmText?: string;
  cancelText?: string;
  children: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, children, confirmText, cancelText }) => {
  if (!isOpen) return null;
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-[60]" onClick={onClose}>
      <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl animate-fade-in" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="confirmation-title">
        <h2 id="confirmation-title" className="text-xl font-bold mb-4 text-slate-800">{title}</h2>
        <div className="text-slate-600 mb-6">
          {children}
        </div>
        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">{cancelText || t('cancel')}</button>
          <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700">{confirmText || t('delete')}</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
