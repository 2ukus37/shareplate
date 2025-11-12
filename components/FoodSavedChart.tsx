

import React, { useState, ChangeEvent, FormEvent } from 'react';
import { UploadIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface CreatePostScreenProps {
    onAddPost: (postData: { title: string; description: string; quantity: string; imageFile: File; expiryDate: string; }) => Promise<void>;
}

const FormInput: React.FC<{id: string, label: string, value: string, onChange: (e: ChangeEvent<HTMLInputElement>) => void, placeholder: string, type?: string}> = ({id, label, value, onChange, placeholder, type = 'text'}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            {label}
        </label>
        <input
            type={type}
            id={id}
            name={id}
            value={value}
            onChange={onChange}
            className="w-full bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            placeholder={placeholder}
            required
        />
    </div>
);

export const CreatePostScreen: React.FC<CreatePostScreenProps> = ({ onAddPost }) => {
  const { t } = useLanguage();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!imageFile || !title || !description || !quantity || !expiryDate) return;
      
      setIsLoading(true);
      try {
          await onAddPost({
              title,
              description,
              quantity,
              imageFile,
              expiryDate,
          });
      } catch (error) {
          console.error("Failed to add post", error);
      } finally {
          setIsLoading(false);
      }
  }

  return (
    <div className="bg-[var(--color-secondary)] p-6 rounded-lg shadow-lg max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6 text-center">{t('share_your_surplus')}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            {t('food_photo')}
          </label>
          <div className="mt-1 flex flex-col items-center justify-center px-6 pt-5 pb-6 border-2 border-[var(--color-tertiary)] border-dashed rounded-md">
            {imagePreview && (
                <div className="mb-4">
                    <img src={imagePreview} alt={t('preview')} className="mx-auto h-48 w-auto rounded-md object-cover" />
                </div>
            )}
            <div className="space-y-1 text-center">
              {!imagePreview && <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />}
              <div className="flex text-sm text-[var(--color-text-secondary)] justify-center">
                <label
                  htmlFor="file-upload"
                  className="relative cursor-pointer bg-[var(--color-secondary)] rounded-md font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] focus-within:outline-none"
                >
                  <span>{imageFile ? t('change_photo') : t('upload_a_photo')}</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} required />
                </label>
                {!imageFile && <p className="pl-1">{t('or_drag_and_drop')}</p>}
              </div>
              <p className="text-xs text-gray-500">PNG or JPG</p>
            </div>
          </div>
        </div>
        
        <FormInput id="title" label={t('title')} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('title_placeholder')} />
        
        <div>
           <label htmlFor="description" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              {t('description')}
          </label>
            <textarea
                id="description"
                name="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                placeholder={t('description_placeholder')}
                required
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput id="quantity" label={t('quantity')} value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={t('quantity_placeholder')} />
             <div>
              <label htmlFor="expiryDate" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                  {t('expiry_date')}
              </label>
              <input
                  type="date"
                  id="expiryDate"
                  name="expiryDate"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                  min={new Date().toISOString().split("T")[0]}
                  required
              />
            </div>
        </div>

        <button
            type="submit"
            className="w-full bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-3 px-4 rounded-lg hover:bg-[var(--color-accent-hover)] transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-secondary)] focus:ring-[var(--color-accent)] disabled:opacity-50"
            disabled={!imageFile || !title || !description || !quantity || !expiryDate || isLoading}
        >
            {isLoading ? t('posting_food_offer') : t('post_food_offer')}
        </button>
      </form>
    </div>
  );
};