

import React, { useState, useEffect } from 'react';
import { FoodFeed } from './components/Dashboard';
import { TopBar } from './components/Header';
import { BottomNav, MyActivityScreen, ClaimModal } from './components/RecentMatches';
import { CreatePostScreen } from './components/FoodSavedChart';
import { ChatbotScreen } from './components/Chatbot';
import { ProfileScreen } from './components/Profile';
import { AuthScreen } from './components/Auth';
import { FoodPost, ChatMessage, User } from './types';
import { mockFoodPosts, mockUsersDb } from './constants';
import { getChatbotResponse } from './services/geminiService';
import { ChatBubbleIcon } from './components/Icons';
import { useLanguage } from './contexts/LanguageContext';
import { TrackingMap } from './components/TrackingMap';

type ActiveScreen = 'feed' | 'create' | 'activity' | 'profile' | 'chat';
type LoginResult = { status: 'success' } | { status: 'unverified', email: string } | { status: 'error', message: string };
type SignupResult = { success: true, email: string } | { success: false, message: string };


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(mockUsersDb);
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('feed');
  const [foodPosts, setFoodPosts] = useState<FoodPost[]>(mockFoodPosts);
  const [claimModalPost, setClaimModalPost] = useState<FoodPost | null>(null);
  const [claimedItems, setClaimedItems] = useState<Map<string, number>>(new Map());
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useLanguage();

  // Chatbot state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Live tracking state
  const [trackingPost, setTrackingPost] = useState<FoodPost | null>(null);
  const [liveTrackingPosts, setLiveTrackingPosts] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Set the initial chatbot message using the translation function
    setMessages([
      {
        id: 'initial-message',
        text: t('chatbot_initial_message'),
        sender: 'bot'
      }
    ]);
  }, [t]);


  useEffect(() => {
    // Check for a logged-in user in localStorage on initial load
    const loggedInUserId = localStorage.getItem('loggedInUserId');
    if (loggedInUserId) {
      const user = users.find(u => u.id === loggedInUserId);
      if (user) {
        setCurrentUser(user);
      }
    }
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      // Load claimed items from localStorage for the current user
      const storedClaimed = localStorage.getItem(`claimedItems_${currentUser.id}`);
      if (storedClaimed) {
        try {
            setClaimedItems(new Map(JSON.parse(storedClaimed)));
        } catch (e) {
            console.error("Failed to parse claimed items from localStorage:", e);
            setClaimedItems(new Map());
        }
      } else {
        setClaimedItems(new Map());
      }
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      // Persist claimed items to localStorage whenever they change
      localStorage.setItem(`claimedItems_${currentUser.id}`, JSON.stringify(Array.from(claimedItems.entries())));
    }
  }, [claimedItems, currentUser]);


  const handleLogin = (email: string, password: string): LoginResult => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (user) {
        if (!user.verified) {
            return { status: 'unverified', email: user.email };
        }
        setCurrentUser(user);
        localStorage.setItem('loggedInUserId', user.id);
        return { status: 'success' };
    }
    return { status: 'error', message: 'Invalid email or password.' };
  };

  const handleSignup = (name: string, email: string, password: string, role: 'donor' | 'receiver'): SignupResult => {
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
          return { success: false, message: 'An account with this email already exists.' };
      }
      const newUser: User = {
          id: `user-${Date.now()}`,
          name,
          email,
          password,
          role,
          avatarUrl: `https://picsum.photos/seed/${name}/100`,
          verified: false,
      };
      setUsers([...users, newUser]);
      return { success: true, email: newUser.email };
  }
  
  const handleVerifyAccount = (email: string): boolean => {
      let userVerified = false;
      let verifiedUser: User | null = null;
      setUsers(prevUsers => prevUsers.map(u => {
          if (u.email.toLowerCase() === email.toLowerCase()) {
              userVerified = true;
              verifiedUser = { ...u, verified: true };
              return verifiedUser;
          }
          return u;
      }));

      if (userVerified && verifiedUser) {
          // Log the user in after verification
          setCurrentUser(verifiedUser);
          localStorage.setItem('loggedInUserId', verifiedUser.id);
          return true;
      }
      return false;
  }
  
  const handleResetPassword = (email: string, newPassword: string):boolean => {
      let userFound = false;
      setUsers(prevUsers => prevUsers.map(u => {
          if (u.email.toLowerCase() === email.toLowerCase()) {
              userFound = true;
              return { ...u, password: newPassword };
          }
          return u;
      }));
      return userFound;
  }

  const handleLogout = () => {
      setCurrentUser(null);
      localStorage.removeItem('loggedInUserId');
      setActiveScreen('feed');
  }


  const handleAddNewPost = async (postData: { title: string; description: string; quantity: string; imageFile: File; expiryDate: string; }) => {
    if (!currentUser) return;
    
    const getLocation = (): Promise<{ latitude: number; longitude: number; locationString: string }> => {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                console.warn("Geolocation is not supported by this browser.");
                resolve({
                    latitude: 34.0522,
                    longitude: -118.2437,
                    locationString: '123 Main St, Los Angeles (Default)'
                });
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        locationString: t('near_your_location')
                    });
                },
                (error) => {
                    console.warn("Could not get user location, falling back to default.", error.message);
                    resolve({
                        latitude: 34.0522 + (Math.random() - 0.5) * 0.1,
                        longitude: -118.2437 + (Math.random() - 0.5) * 0.1,
                        locationString: '123 Main St, Los Angeles (Default)'
                    });
                },
                { timeout: 10000, maximumAge: 60000 }
            );
        });
    };

    const { latitude, longitude, locationString } = await getLocation();

    const [quantity, ...unitParts] = postData.quantity.split(' ');
    const unit = unitParts.join(' ');

    const newPost: FoodPost = {
        id: `post-${Date.now()}`,
        donor: currentUser,
        title: postData.title,
        description: postData.description,
        quantity: parseInt(quantity, 10) || 1,
        unit: unit || 'items',
        imageUrl: URL.createObjectURL(postData.imageFile),
        pickupTime: 'Today, anytime',
        location: locationString,
        distance: '0.1 miles away',
        status: 'available',
        expiryDate: postData.expiryDate,
        latitude: latitude,
        longitude: longitude,
    };
    setFoodPosts([newPost, ...foodPosts]);
    setActiveScreen('feed');

    // Notify via Service Worker
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'NEW_POST_NOTIFICATION',
        payload: {
          title: t('new_food_notification_title'),
          body: t('new_food_notification_body', { title: newPost.title, donor: newPost.donor.name }),
        }
      });
    }
  }

  const handleOpenClaimModal = (post: FoodPost) => setClaimModalPost(post);
  const handleCloseClaimModal = () => setClaimModalPost(null);

  const handleConfirmClaim = (postId: string, quantityToClaim: number) => {
    if (!currentUser) return;

    setFoodPosts(prevPosts =>
        prevPosts.map(p => {
            if (p.id === postId) {
                const newQuantity = p.quantity - quantityToClaim;
                const isFullyClaimed = newQuantity <= 0;
                return {
                    ...p,
                    quantity: newQuantity,
                    status: isFullyClaimed ? 'pending_pickup' : 'available',
                    claimant: isFullyClaimed ? currentUser : p.claimant,
                };
            }
            return p;
        })
    );

    setClaimedItems(prevClaimed => {
        const newClaimed = new Map<string, number>(prevClaimed);
        const currentClaimed = newClaimed.get(postId) || 0;
        newClaimed.set(postId, currentClaimed + quantityToClaim);
        return newClaimed;
    });

    handleCloseClaimModal();
  };
  
  const handleUpdatePostStatus = (postId: string, status: 'picked_up' | 'cancelled') => {
      setFoodPosts(prevPosts => 
        prevPosts.map(p => {
            if (p.id === postId) {
                // Stop sharing location if pickup is confirmed or cancelled
                setLiveTrackingPosts(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(postId);
                    return newSet;
                });
                return { ...p, status };
            }
            return p;
        })
      );
  };
  
  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleSendMessage = async (messageText: string) => {
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      text: messageText,
      sender: 'user',
    };
    setMessages(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      const { text, sources } = await getChatbotResponse(messageText);
      const botMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        text,
        sender: 'bot',
        sources,
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error fetching chatbot response:", error);
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        text: t('chatbot_error'),
        sender: 'bot',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleToggleLiveTracking = (postId: string) => {
    setLiveTrackingPosts(prev => {
        const newSet = new Set(prev);
        if (newSet.has(postId)) {
            newSet.delete(postId);
        } else {
            newSet.add(postId);
        }
        return newSet;
    });
  };


  const renderScreen = () => {
    if (!currentUser) return null;

    const filteredPosts = foodPosts.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const userClaimedPosts = foodPosts.filter(p => claimedItems.has(p.id));
    const userDonatedPosts = foodPosts.filter(p => p.donor.id === currentUser.id);

    switch (activeScreen) {
      case 'feed':
        return <FoodFeed posts={filteredPosts} onClaim={handleOpenClaimModal} isSearching={searchQuery.length > 0} />;
      case 'create':
        return <CreatePostScreen onAddPost={handleAddNewPost} />;
      case 'activity':
        return <MyActivityScreen 
            claimedPosts={userClaimedPosts} 
            donatedPosts={userDonatedPosts}
            claimedQuantities={claimedItems} 
            onUpdatePostStatus={handleUpdatePostStatus}
            userRole={currentUser.role}
            onStartTracking={setTrackingPost}
            onToggleLiveTracking={handleToggleLiveTracking}
            liveTrackingPosts={liveTrackingPosts}
        />;
      case 'chat':
        return <ChatbotScreen messages={messages} onSendMessage={handleSendMessage} isLoading={isChatLoading} />;
      case 'profile':
        return <ProfileScreen 
            user={currentUser} 
            donatedPosts={userDonatedPosts}
            claimedPosts={userClaimedPosts}
            onLogout={handleLogout}
        />;
      default:
        return <FoodFeed posts={filteredPosts} onClaim={handleOpenClaimModal} isSearching={searchQuery.length > 0} />;
    }
  };

  if (!currentUser) {
    return (
        <AuthScreen 
            onLogin={handleLogin} 
            onSignup={handleSignup} 
            onVerify={handleVerifyAccount}
            onResetPassword={handleResetPassword}
        />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-primary)] font-sans">
      <TopBar searchQuery={searchQuery} onSearchChange={handleSearch} />
      <main className="pb-24 pt-16 px-4">
        {renderScreen()}
      </main>
      <BottomNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} userRole={currentUser.role} />
      {claimModalPost && (
        <ClaimModal
            post={claimModalPost}
            isOpen={!!claimModalPost}
            onClose={handleCloseClaimModal}
            onConfirm={handleConfirmClaim}
        />
      )}
      {trackingPost && (
        <TrackingMap 
          post={trackingPost}
          onClose={() => setTrackingPost(null)}
          isLive={liveTrackingPosts.has(trackingPost.id)}
        />
      )}
      {activeScreen !== 'chat' && !trackingPost && (
        <button
            onClick={() => setActiveScreen('chat')}
            className="fixed bottom-24 right-4 bg-[var(--color-accent-secondary)] text-[var(--color-text-inverted)] rounded-full p-4 shadow-lg z-20 hover:bg-[var(--color-accent-secondary-hover)] transition-transform transform hover:scale-110"
            aria-label={t('open_ai_assistant')}
        >
            <ChatBubbleIcon className="w-8 h-8" />
        </button>
      )}
      <footer className="fixed bottom-0 w-full text-center p-4 text-xs text-gray-500 -z-10">
        <p>&copy; {new Date().getFullYear()} SharePlate. {t('tagline')}</p>
      </footer>
    </div>
  );
};

export default App;