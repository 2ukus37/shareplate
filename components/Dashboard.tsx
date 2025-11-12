
import React from 'react';
import { FoodPost } from '../types';
import { FoodPostCard } from './MetricCard';
import { useLanguage } from '../contexts/LanguageContext';

interface FoodFeedProps {
  posts: FoodPost[];
  onClaim: (post: FoodPost) => void;
  isSearching: boolean;
}

export const FoodFeed: React.FC<FoodFeedProps> = ({ posts, onClaim, isSearching }) => {
  const { t } = useLanguage();
  const availablePosts = posts.filter(p => p.status === 'available');

  return (
    <div className="max-w-2xl mx-auto">
      <div className="space-y-6">
        {availablePosts.length > 0 ? availablePosts.map((post) => (
          <FoodPostCard key={post.id} post={post} onClaim={onClaim} />
        )) : (
          <div className="text-center py-10 bg-[var(--color-secondary)] rounded-lg">
            {isSearching ? (
               <>
                  <p className="text-[var(--color-text-primary)] font-semibold">{t('no_results_found')}</p>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-2">{t('adjust_search_query')}</p>
              </>
            ) : (
              <>
                  <p className="text-[var(--color-text-primary)] font-semibold">{t('no_available_food')}</p>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-2">{t('check_back_later')}</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};