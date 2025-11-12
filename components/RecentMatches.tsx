

import React, { useState, FormEvent, useEffect } from 'react';
import { HomeIcon, PlusCircleIcon, PackageIcon, UserIcon, CheckCircleIcon, ClockIcon, XCircleIcon, DirectionsIcon, TrackIcon } from './Icons';
import { FoodPost, User } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

type ActiveScreen = 'feed' | 'create' | 'activity' | 'profile' | 'chat';

interface BottomNavProps {
    activeScreen: ActiveScreen;
    setActiveScreen: (screen: ActiveScreen) => void;
    userRole: User['role'];
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => {
    const activeClass = isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]';
    return (
        <button onClick={onClick} className={`flex flex-col items-center justify-center w-full focus:outline-none transition-colors duration-200 ${activeClass} hover:text-[var(--color-text-primary)]`}>
            {icon}
            <span className="text-xs mt-1">{label}</span>
        </button>
    );
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, setActiveScreen, userRole }) => {
  const { t } = useLanguage();
  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-[var(--color-secondary)] shadow-lg z-10 border-t border-[var(--color-border)]">
      <div className="flex justify-around items-center h-full max-w-2xl mx-auto">
        <NavItem 
            icon={<HomeIcon className="w-6 h-6" />}
            label={t('nav_feed')}
            isActive={activeScreen === 'feed'}
            onClick={() => setActiveScreen('feed')}
        />
         <NavItem 
            icon={<PackageIcon className="w-6 h-6" />}
            label={t('nav_activity')}
            isActive={activeScreen === 'activity'}
            onClick={() => setActiveScreen('activity')}
        />
        {userRole === 'donor' && (
            <NavItem 
                icon={<PlusCircleIcon className="w-8 h-8" />}
                label={t('nav_post')}
                isActive={activeScreen === 'create'}
                onClick={() => setActiveScreen('create')}
            />
        )}
        <NavItem 
            icon={<UserIcon className="w-6 h-6" />}
            label={t('nav_profile')}
            isActive={activeScreen === 'profile'}
            onClick={() => setActiveScreen('profile')}
        />
      </div>
    </div>
  );
};

// --- My Activity Screen ---

const StatusBadge: React.FC<{status: FoodPost['status']}> = ({ status }) => {
    const { t } = useLanguage();
    const statusInfo = {
        pending_pickup: { text: t('status_pending_pickup'), color: 'bg-yellow-500/20 text-[var(--color-warning)]', icon: <ClockIcon className="w-4 h-4" /> },
        picked_up: { text: t('status_picked_up'), color: 'bg-green-500/20 text-[var(--color-success)]', icon: <CheckCircleIcon className="w-4 h-4" /> },
        cancelled: { text: t('status_cancelled'), color: 'bg-red-500/20 text-[var(--color-danger)]', icon: <XCircleIcon className="w-4 h-4" /> },
        available: { text: t('status_available'), color: 'bg-blue-500/20 text-[var(--color-info)]', icon: null },
    }[status];

    if (!statusInfo) return null;

    return (
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
            {statusInfo.icon}
            {statusInfo.text}
        </div>
    );
};

const ClaimedItemCard: React.FC<{post: FoodPost; isLive: boolean; onStartTracking: (post: FoodPost) => void;}> = ({post, isLive, onStartTracking}) => {
    const { t } = useLanguage();

    const handleGetDirections = () => {
        if (post.latitude && post.longitude) {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${post.latitude},${post.longitude}`;
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };
    
    return (
        <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg overflow-hidden p-4">
            <div className="flex items-start space-x-4">
                <img className="w-24 h-24 object-cover rounded-md" src={post.imageUrl} alt={post.title} />
                <div className="flex-1">
                    <p className="text-xs text-[var(--color-text-secondary)]">{post.donor.name}</p>
                    <h3 className="text-md font-bold text-[var(--color-text-primary)] mb-2">{post.title}</h3>
                    <StatusBadge status={post.status} />
                    <p className="text-xs text-[var(--color-text-secondary)] mt-2">{t('pickup_at')}: {post.location}</p>
                     {isLive && post.status === 'pending_pickup' && (
                        <div className="mt-2 flex items-center gap-2 text-xs text-[var(--color-success)]">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span>{t('tracking_live')}</span>
                        </div>
                    )}
                </div>
            </div>
             { (post.status !== 'picked_up' && post.status !== 'cancelled') && (
                 <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                    {post.latitude && post.longitude ? (
                        <div className="space-y-3">
                            <button 
                                onClick={() => onStartTracking(post)}
                                disabled={!isLive}
                                title={!isLive ? t('live_location_disabled') : ''}
                                className="w-full flex items-center justify-center bg-[var(--color-accent-secondary)] text-[var(--color-text-inverted)] font-bold py-2 px-4 rounded-lg hover:bg-[var(--color-accent-secondary-hover)] transition duration-300 disabled:bg-[var(--color-tertiary)] disabled:cursor-not-allowed"
                            >
                                <TrackIcon className="w-5 h-5 mr-2" />
                                {t('track_pickup')}
                            </button>
                            <button 
                                onClick={handleGetDirections}
                                className="w-full flex items-center justify-center bg-[var(--color-tertiary)] text-[var(--color-text-primary)] font-bold py-2 px-4 rounded-lg hover:bg-[var(--color-border)] transition duration-300"
                            >
                                <DirectionsIcon className="w-5 h-5 mr-2" />
                                {t('get_directions')}
                            </button>
                        </div>
                    ) : (
                         <p className="text-sm text-center text-[var(--color-text-secondary)]">Please check the location details for pickup.</p>
                    )}
                </div>
            )}
        </div>
    );
};

const DonatedItemCard: React.FC<{post: FoodPost; onUpdateStatus: (postId: string, status: 'picked_up' | 'cancelled') => void; isLive: boolean; onToggleLiveTracking: (postId: string) => void;}> = ({post, onUpdateStatus, isLive, onToggleLiveTracking}) => {
    const { t } = useLanguage();
    return (
        <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg overflow-hidden p-4">
            <div className="flex items-start space-x-4">
                <img className="w-24 h-24 object-cover rounded-md" src={post.imageUrl} alt={post.title} />
                <div className="flex-1">
                    <h3 className="text-md font-bold text-[var(--color-text-primary)] mb-2">{post.title}</h3>
                    <div className="space-y-2">
                        {post.status === 'available' ? (
                            <>
                             <p className="text-sm text-[var(--color-text-secondary)]">{t('status')}: <span className="font-semibold text-[var(--color-success)]">{t('status_available')}</span></p>
                             <p className="text-sm text-[var(--color-text-secondary)]">{t('quantity_remaining')}: {post.quantity} {post.unit}</p>
                            </>
                        ) : (
                            <>
                                 <div className="flex items-center space-x-2">
                                    <p className="text-sm text-[var(--color-text-secondary)]">{t('status')}:</p>
                                    <StatusBadge status={post.status} />
                                </div>
                                {post.claimant && (
                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                        {t('claimed_by')}: <span className="font-medium text-[var(--color-text-primary)]">{post.claimant.name}</span>
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
            {post.status === 'pending_pickup' && (
                <>
                <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                    <button
                        onClick={() => onToggleLiveTracking(post.id)}
                        className={`w-full flex items-center justify-center font-bold py-2 px-4 rounded-lg transition duration-300 ${isLive ? 'bg-[var(--color-warning)] text-black' : 'bg-[var(--color-accent-secondary)] text-[var(--color-text-inverted)] hover:bg-[var(--color-accent-secondary-hover)]'}`}
                    >
                        <TrackIcon className="w-5 h-5 mr-2" />
                        {isLive ? t('stop_sharing_location') : t('share_live_location')}
                    </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                     <button 
                        onClick={() => onUpdateStatus(post.id, 'cancelled')}
                        className="w-full bg-[var(--color-danger)] text-white font-bold py-2 px-4 rounded-lg hover:bg-[var(--color-danger-hover)] transition duration-300"
                     >
                        {t('cancel')}
                    </button>
                     <button 
                        onClick={() => onUpdateStatus(post.id, 'picked_up')}
                        className="w-full bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-2 px-4 rounded-lg hover:bg-[var(--color-accent-hover)] transition duration-300"
                     >
                        {t('confirm_pickup')}
                    </button>
                </div>
                </>
            )}
        </div>
    )
};

interface MyActivityScreenProps {
    claimedPosts: FoodPost[];
    donatedPosts: FoodPost[];
    claimedQuantities: Map<string, number>;
    onUpdatePostStatus: (postId: string, status: 'picked_up' | 'cancelled') => void;
    userRole: User['role'];
    onStartTracking: (post: FoodPost) => void;
    onToggleLiveTracking: (postId: string) => void;
    liveTrackingPosts: Set<string>;
}

export const MyActivityScreen: React.FC<MyActivityScreenProps> = ({ claimedPosts, donatedPosts, claimedQuantities, onUpdatePostStatus, userRole, onStartTracking, onToggleLiveTracking, liveTrackingPosts }) => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<'pickups' | 'donations'>('pickups');

    const TabButton: React.FC<{label: string, tabName: 'pickups' | 'donations'}> = ({label, tabName}) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`w-full font-semibold py-3 text-sm transition-colors duration-300 ${activeTab === tabName ? 'text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]' : 'text-[var(--color-text-secondary)] border-b-2 border-transparent hover:text-[var(--color-text-primary)]'}`}
        >
            {label}
        </button>
    );

    // Simplified view for receivers
    if (userRole === 'receiver') {
        return (
            <div className="space-y-6 max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-[var(--color-text-primary)] text-center">{t('my_pickups')}</h2>
                 <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-4">
                    <div className="space-y-4">
                        {claimedPosts.length > 0 ? (
                            claimedPosts.map(post => (
                                <ClaimedItemCard 
                                    key={`claimed-${post.id}`}
                                    post={post}
                                    isLive={liveTrackingPosts.has(post.id)}
                                    onStartTracking={onStartTracking}
                                />
                            ))
                        ) : (
                            <div className="text-center py-10 flex flex-col items-center">
                                <PackageIcon className="w-12 h-12 text-gray-600 mb-4" />
                                <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{t('no_active_pickups')}</h3>
                                <p className="text-[var(--color-text-secondary)] mt-2 text-sm max-w-xs mx-auto">
                                    {t('no_active_pickups_desc')}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    // Full view for donors
    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] text-center">{t('my_activity')}</h2>
            
            <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg">
                <div className="flex border-b border-[var(--color-border)]">
                    <TabButton label={t('my_pickups')} tabName="pickups" />
                    <TabButton label={t('my_donations')} tabName="donations" />
                </div>
                
                <div className="p-4">
                    {activeTab === 'pickups' && (
                        <div className="space-y-4">
                            {claimedPosts.length > 0 ? (
                                claimedPosts.map(post => (
                                    <ClaimedItemCard 
                                        key={`claimed-${post.id}`}
                                        post={post}
                                        isLive={liveTrackingPosts.has(post.id)}
                                        onStartTracking={onStartTracking}
                                    />
                                ))
                            ) : (
                                <div className="text-center py-10 flex flex-col items-center">
                                    <PackageIcon className="w-12 h-12 text-gray-600 mb-4" />
                                    <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{t('no_active_pickups')}</h3>
                                    <p className="text-[var(--color-text-secondary)] mt-2 text-sm max-w-xs mx-auto">
                                        {t('no_active_pickups_desc')}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    {activeTab === 'donations' && (
                         <div className="space-y-4">
                            {donatedPosts.length > 0 ? (
                                donatedPosts.map(post => (
                                    <DonatedItemCard 
                                        key={`donated-${post.id}`} 
                                        post={post}
                                        onUpdateStatus={onUpdatePostStatus}
                                        isLive={liveTrackingPosts.has(post.id)}
                                        onToggleLiveTracking={onToggleLiveTracking}
                                    />
                                ))
                            ) : (
                                <div className="text-center py-10 flex flex-col items-center">
                                    <PlusCircleIcon className="w-12 h-12 text-gray-600 mb-4" />
                                    <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{t('no_donations_yet')}</h3>
                                    <p className="text-[var(--color-text-secondary)] mt-2 text-sm max-w-xs mx-auto">
                                       {t('no_donations_yet_desc')}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Claim Modal ---

interface ClaimModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (postId: string, quantity: number) => void;
    post: FoodPost;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({ isOpen, onClose, onConfirm, post }) => {
    const { t } = useLanguage();
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setQuantity(post.quantity);
            setError('');
        }
    }, [isOpen, post]);

    if (!isOpen) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const numQuantity = Number(quantity);
        if (numQuantity <= 0) {
            setError(t('claim_error_zero'));
            return;
        }
        if (numQuantity > post.quantity) {
            setError(t('claim_error_quantity', { quantity: post.quantity, unit: post.unit }));
            return;
        }
        onConfirm(post.id, numQuantity);
    };

    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setError('');
        setQuantity(Number(e.target.value));
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-[var(--color-secondary)] rounded-lg shadow-xl p-6 w-full max-w-sm">
                <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-2">{t('claim_item_title')}</h2>
                <p className="text-[var(--color-text-secondary)] mb-4">{t('claim_item_desc', { unit: post.unit, title: post.title })}</p>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="quantity" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                            {t('quantity')} ({t('available')}: {post.quantity})
                        </label>
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            value={quantity}
                            onChange={handleQuantityChange}
                            className="w-full bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                            min="1"
                            max={post.quantity}
                            required
                        />
                         {error && <p className="text-[var(--color-danger)] text-xs mt-2">{error}</p>}
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-[var(--color-tertiary)] text-[var(--color-text-primary)] hover:bg-[var(--color-border)] transition">
                            {t('cancel')}
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold hover:bg-[var(--color-accent-hover)] transition disabled:opacity-50" disabled={!quantity || quantity <= 0 || quantity > post.quantity}>
                            {t('confirm_claim')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
