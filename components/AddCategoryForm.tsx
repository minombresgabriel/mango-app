
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface AddCategoryFormProps {
  onAddCategory: (name: string) => void;
}

const AddCategoryForm: React.FC<AddCategoryFormProps> = ({ onAddCategory }) => {
  const [name, setName] = useState('');
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAddCategory(name.trim());
      setName('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex items-center space-x-3 bg-mango-light p-3 rounded-2xl border border-mango-divider">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t('new_category_name')}
        className="flex-grow w-full px-4 py-3 text-mango-dark bg-white border border-mango-divider rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-sm"
      />
      <button
        type="submit"
        className="px-6 py-3 bg-mango-leaf text-white font-black rounded-xl hover:bg-mango-leaf/90 transition-all shadow-md active:scale-95 uppercase tracking-widest text-xs"
      >
        {t('add_category')}
      </button>
    </form>
  );
};

export default AddCategoryForm;
