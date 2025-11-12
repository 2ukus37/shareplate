
import React, { useState } from 'react';
import { User, FoodPost } from '../types';
import { PencilIcon, CalendarIcon, LogoutIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme, Theme } from '../contexts/ThemeContext';

interface ProfileScreenProps {
    user: User;
    donatedPosts: FoodPost[];
    claimedPosts: FoodPost[];
    onLogout: () => void;
}

const StatCard: React.FC<{ label: string; value: number | string }> = ({ label, value }) => (
    <div className="bg-[var(--color-tertiary)] p-4 rounded-lg text-center">
        <p className="text-2xl font-bold text-[var(--color-text-primary)]">{value}</p>
        <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
    </div>
);

const HistoryItemCard: React.FC<{ post: FoodPost }> = ({ post }) => {
    const { t, locale } = useLanguage();
    const statusText = {
        available: t('status_available'),
        pending_pickup: t('status_pending_pickup'),
        picked_up: t('status_completed'),
        cancelled: t('status_cancelled')
    }[post.status];
    
    return (
        <div className="bg-[var(--color-tertiary)] p-3 rounded-lg flex items-center space-x-4">
            <img src={post.imageUrl} alt={post.title} className="w-16 h-16 rounded-md object-cover" />
            <div className="flex-1">
                <p className="font-semibold text-[var(--color-text-primary)]">{post.title}</p>
                <p className="text-xs text-[var(--color-text-secondary)] flex items-center">
                    <CalendarIcon className="w-3 h-3 mr-1.5" />
                    {new Date(post.expiryDate).toLocaleDateString(locale)}
                </p>
            </div>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">{statusText}</p>
        </div>
    )
};


export const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, donatedPosts, claimedPosts, onLogout }) => {
    const { t, setLocale, locale } = useLanguage();
    const { theme, setTheme } = useTheme();
    const [activeTab, setActiveTab] = useState<'donations' | 'claims'>(user.role === 'donor' ? 'donations' : 'claims');
    const [notificationPermission, setNotificationPermission] = useState('Notification' in window ? Notification.permission : 'denied');


    const TabButton: React.FC<{label: string, tabName: 'donations' | 'claims'}> = ({label, tabName}) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`w-full font-semibold py-3 text-sm transition-colors duration-300 ${activeTab === tabName ? 'text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]' : 'text-[var(--color-text-secondary)] border-b-2 border-transparent hover:text-[var(--color-text-primary)]'}`}
        >
            {label}
        </button>
    );

    const handleThemeChange = (selectedTheme: Theme) => {
        setTheme(selectedTheme);
    };
    
    const handleRequestNotificationPermission = async () => {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            setNotificationPermission(permission);
        }
    };
    
    const getNotificationButton = () => {
        switch (notificationPermission) {
            case 'granted':
                return <span className="text-sm font-medium text-[var(--color-success)]">{t('notifications_enabled')}</span>;
            case 'denied':
                return <span className="text-sm font-medium text-[var(--color-danger)]">{t('notifications_denied')}</span>;
            default:
                return (
                    <button
                        onClick={handleRequestNotificationPermission}
                        className="w-full bg-[var(--color-accent-secondary)] text-[var(--color-text-inverted)] text-sm font-semibold p-3 rounded-lg hover:bg-[var(--color-accent-secondary-hover)] transition"
                    >
                        {t('enable_notifications')}
                    </button>
                );
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-6 flex flex-col items-center text-center">
                <div className="relative">
                    <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-28 h-28 rounded-full object-cover border-4 border-[var(--color-tertiary)]"
                    />
                </div>
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mt-4">{user.name}</h2>
                <p className="text-sm text-[var(--color-text-secondary)] capitalize">{t(user.role)}</p>
                <div className="flex space-x-3 mt-4">
                    <button className="flex items-center justify-center bg-[var(--color-tertiary)] text-[var(--color-text-primary)] font-semibold py-2 px-4 rounded-lg hover:bg-[var(--color-border)] transition duration-300 text-sm">
                        <PencilIcon className="w-4 h-4 mr-2" />
                        {t('edit_profile')}
                    </button>
                    <button 
                        onClick={onLogout}
                        className="flex items-center justify-center bg-[var(--color-danger)] text-white font-semibold py-2 px-4 rounded-lg hover:bg-[var(--color-danger-hover)] transition duration-300 text-sm"
                    >
                        <LogoutIcon className="w-4 h-4 mr-2" />
                        {t('logout')}
                    </button>
                </div>
            </div>

            <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-4">
                <h3 className="font-semibold text-[var(--color-text-primary)] text-lg mb-4 text-center">{t('settings')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="language-select" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">{t('language')}</label>
                        <select
                            id="language-select"
                            value={locale}
                            onChange={(e) => setLocale(e.target.value)}
                            className="w-full bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        >
                            <option value="en">English</option>
                            <option value="es">Español</option>
                            <option value="fr">Français</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">{t('theme')}</label>
                        <div className="flex space-x-2">
                            <button onClick={() => handleThemeChange('dark')} className={`w-full p-3 rounded-lg text-sm font-semibold transition ${theme === 'dark' ? 'ring-2 ring-[var(--color-accent)] text-[var(--color-accent)]' : ''} bg-[#1F2937] text-white`}>{t('theme_dark')}</button>
                            <button onClick={() => handleThemeChange('light')} className={`w-full p-3 rounded-lg text-sm font-semibold transition ${theme === 'light' ? 'ring-2 ring-[var(--color-accent)] text-[var(--color-accent)]' : ''} bg-[#F3F4F6] text-black`}>{t('theme_light')}</button>
                            <button onClick={() => handleThemeChange('ocean')} className={`w-full p-3 rounded-lg text-sm font-semibold transition ${theme === 'ocean' ? 'ring-2 ring-[var(--color-accent)] text-[var(--color-accent)]' : ''} bg-[#172A45] text-white`}>{t('theme_ocean')}</button>
                        </div>
                    </div>
                </div>
                <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
                    <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">{t('notifications')}</label>
                    <div className="flex items-center justify-center">
                       {getNotificationButton()}
                    </div>
                </div>
            </div>
            
            <div className={`grid ${user.role === 'donor' ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                {user.role === 'donor' && <StatCard label={t('total_donations')} value={donatedPosts.length} />}
                <StatCard label={t('items_claimed')} value={claimedPosts.length} />
            </div>

            {user.role === 'receiver' ? (
                <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg">
                     <div className="p-4 border-b border-[var(--color-border)]">
                        <h3 className="font-semibold text-[var(--color-text-primary)] text-lg">{t('my_claim_history')}</h3>
                    </div>
                    <div className="p-4 space-y-3">
                        {claimedPosts.length > 0 ? (
                            claimedPosts.map(post => <HistoryItemCard key={`claimed-hist-${post.id}`} post={post} />)
                        ) : (
                            <p className="text-center text-[var(--color-text-secondary)] py-6">{t('no_items_claimed')}</p>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg">
                    <div className="flex border-b border-[var(--color-border)]">
                        <TabButton label={t('donation_history')} tabName="donations" />
                        <TabButton label={t('claim_history')} tabName="claims" />
                    </div>
                    
                    <div className="p-4 space-y-3">
                        {activeTab === 'donations' && (
                            donatedPosts.length > 0 ? (
                                donatedPosts.map(post => <HistoryItemCard key={`donated-hist-${post.id}`} post={post} />)
                            ) : (
                                <p className="text-center text-[var(--color-text-secondary)] py-6">{t('no_donations_made')}</p>
                            )
                        )}
                         {activeTab === 'claims' && (
                            claimedPosts.length > 0 ? (
                                claimedPosts.map(post => <HistoryItemCard key={`claimed-hist-${post.id}`} post={post} />)
                            ) : (
                                <p className="text-center text-[var(--color-text-secondary)] py-6">{t('no_items_claimed')}</p>
                            )
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};