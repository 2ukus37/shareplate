
import React from 'react';
import { FoodPost } from '../types';
import { LocationMarkerIcon, CalendarIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface FoodPostCardProps {
  post: FoodPost;
  onClaim: (post: FoodPost) => void;
}

export const FoodPostCard: React.FC<FoodPostCardProps> = ({ post, onClaim }) => {
  const { t, locale } = useLanguage();
  const isAvailable = post.status === 'available';

  const getExpiryStatus = (expiryDateString: string) => {
    // Treat date string as local date to avoid timezone issues.
    const [year, month, day] = expiryDateString.split('-').map(Number);
    const expiryDate = new Date(year, month - 1, day, 23, 59, 59);

    const today = new Date();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const formattedDate = expiryDate.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
    
    if (expiryDate < today) {
        return { text: `${t('expired_on')} ${formattedDate}`, color: 'text-[var(--color-danger)]' };
    }
    
    if (expiryDate.getFullYear() === today.getFullYear() && 
        expiryDate.getMonth() === today.getMonth() &&
        expiryDate.getDate() === today.getDate()) {
        return { text: t('expires_today'), color: 'text-[var(--color-warning)]' };
    }

    return { text: formattedDate, color: 'text-[var(--color-text-primary)]' };
  };

  const expiryStatus = getExpiryStatus(post.expiryDate);

  return (
    <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg overflow-hidden transition-transform transform hover:-translate-y-1">
      <img className="w-full h-48 object-cover" src={post.imageUrl} alt={post.title} />
      <div className="p-4">
        <div className="flex items-center mb-3">
          <img className="h-10 w-10 rounded-full object-cover mr-3" src={post.donor.avatarUrl} alt={post.donor.name} />
          <div>
            <p className="font-semibold text-[var(--color-text-primary)]">{post.donor.name}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{post.distance}</p>
          </div>
        </div>

        <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-2">{post.title}</h3>
        <p className="text-[var(--color-text-secondary)] text-sm mb-4">{post.description}</p>

        <div className="space-y-2 text-sm text-[var(--color-text-secondary)] mb-4">
           <div className="flex items-center">
            <LocationMarkerIcon className="w-4 h-4 mr-2 text-[var(--color-text-secondary)]" />
            <span>{t('pickup_at')}: <span className="font-medium text-[var(--color-text-primary)]">{post.location}</span></span>
           </div>
           <div className="flex items-center">
             <svg className="w-4 h-4 mr-2 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span>{t('time')}: <span className="font-medium text-[var(--color-text-primary)]">{post.pickupTime}</span></span>
           </div>
            <div className="flex items-center">
             <CalendarIcon className="w-4 h-4 mr-2 text-[var(--color-text-secondary)]" />
             <span>{t('expires')}: <span className={`font-medium ${expiryStatus.color}`}>{expiryStatus.text}</span></span>
           </div>
           <div className="flex items-center">
             <svg className="w-4 h-4 mr-2 text-[var(--color-text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10m16-10v10M4 17h16M4 7h16H4z"></path></svg>
            <span>{t('quantity')}: <span className="font-medium text-[var(--color-text-primary)]">{!isAvailable ? t('none') : `${post.quantity} ${post.unit}`}</span></span>
           </div>
        </div>

        <button 
          onClick={() => onClaim(post)}
          disabled={!isAvailable}
          className="w-full bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-2 px-4 rounded-lg hover:bg-[var(--color-accent-hover)] transition duration-300 disabled:bg-[var(--color-tertiary)] disabled:text-[var(--color-text-secondary)] disabled:cursor-not-allowed"
        >
          {isAvailable ? t('claim_now') : t('claimed')}
        </button>
      </div>
    </div>
  );
};
