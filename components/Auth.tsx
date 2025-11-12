
import React, { useState, FormEvent } from 'react';
import { LogoIcon } from './Icons';
import { User } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

type LoginResult = { status: 'success' } | { status: 'unverified', email: string } | { status: 'error', message: string };
type SignupResult = { success: true, email: string } | { success: false, message: string };

interface AuthScreenProps {
    onLogin: (email: string, password: string) => LoginResult;
    onSignup: (name: string, email: string, password: string, role: User['role']) => SignupResult;
    onVerify: (email: string) => boolean;
    onResetPassword: (email: string, newPassword: string) => boolean;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onSignup, onVerify, onResetPassword }) => {
    const { t } = useLanguage();
    const [view, setView] = useState<'login' | 'signup' | 'verify' | 'resetPassword'>('login');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    
    // Form fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState<User['role']>('receiver');
    const [emailForAction, setEmailForAction] = useState('');

    const clearFormState = () => {
        setError('');
        setMessage('');
        setEmail('');
        setPassword('');
        setNewPassword('');
        setName('');
        setRole('receiver');
    }

    const handleLoginSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        const result = onLogin(email, password);
        if (result.status === 'error') {
            setError(t('error_invalid_credentials'));
        } else if (result.status === 'unverified') {
            setEmailForAction(result.email);
            setView('verify');
        }
    };

    const handleSignupSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name || !email || !password) {
            setError(t('error_all_fields_required'));
            return;
        }
        const result = onSignup(name, email, password, role);
        if (result.success) {
            setEmailForAction(result.email);
            setView('verify');
        } else {
            setError(t('error_email_exists'));
        }
    };

    const handleVerifySubmit = () => {
        onVerify(emailForAction);
    };

    const handleResetPasswordSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        const success = onResetPassword(email, newPassword);
        if(success) {
            setMessage(t('reset_password_success'));
            setView('login');
            clearFormState();
        } else {
            setError(t('error_no_account_found'));
        }
    }
    
    const switchView = (newView: 'login' | 'signup' | 'resetPassword') => {
        setView(newView);
        clearFormState();
    }
    
    const renderHeader = () => (
        <div className="text-center mb-8">
            <LogoIcon className="h-12 w-12 text-[var(--color-accent)] mx-auto" />
            <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mt-4">{t('welcome_to_shareplate')}</h1>
            <p className="text-[var(--color-text-secondary)] mt-2">{t('tagline')}</p>
        </div>
    );
    
    const renderLoginForm = () => (
        <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] text-center mb-6">{t('log_in')}</h2>
            {error && <p className="bg-red-500/20 text-[var(--color-danger)] text-sm p-3 rounded-md mb-4 text-center">{error}</p>}
            {message && <p className="bg-green-500/20 text-[var(--color-success)] text-sm p-3 rounded-md mb-4 text-center">{message}</p>}
            <form onSubmit={handleLoginSubmit} className="space-y-6">
                <FormInput id="email" label={t('email_address')} type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <div>
                    <FormInput id="password" label={t('password')} type="password" value={password} onChange={setPassword} placeholder="••••••••" />
                    <button type="button" onClick={() => switchView('resetPassword')} className="text-xs text-[var(--color-accent)] hover:underline mt-2 text-right w-full">{t('forgot_password')}</button>
                </div>
                <SubmitButton text={t('log_in')} />
            </form>
            <AuthSwitchLink text={t('dont_have_account')} buttonText={t('sign_up')} onClick={() => switchView('signup')} />
        </div>
    );
    
    const renderSignupForm = () => (
         <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] text-center mb-6">{t('create_account')}</h2>
            {error && <p className="bg-red-500/20 text-[var(--color-danger)] text-sm p-3 rounded-md mb-4 text-center">{error}</p>}
            <form onSubmit={handleSignupSubmit} className="space-y-6">
                <FormInput id="name" label={t('full_name')} type="text" value={name} onChange={setName} placeholder={t('full_name_placeholder')} />
                <FormInput id="email" label={t('email_address')} type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <FormInput id="password" label={t('password')} type="password" value={password} onChange={setPassword} placeholder="••••••••" />
                <RoleSelector role={role} setRole={setRole} />
                <SubmitButton text={t('sign_up')} />
            </form>
            <AuthSwitchLink text={t('already_have_account')} buttonText={t('log_in')} onClick={() => switchView('login')} />
        </div>
    );
    
    const renderVerifyScreen = () => (
         <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">{t('verify_email_title')}</h2>
            <p className="text-[var(--color-text-secondary)] mb-6">{t('verify_email_desc')} <span className="font-bold text-[var(--color-text-primary)]">{emailForAction}</span>. {t('verify_email_instruction')}</p>
             <p className="text-xs text-[var(--color-text-secondary)] mb-6">({t('verify_email_simulation')})</p>
            <button onClick={handleVerifySubmit} className="w-full bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-3 px-4 rounded-lg hover:bg-[var(--color-accent-hover)] transition duration-300">
                {t('verify_account_and_login')}
            </button>
             <button onClick={() => switchView('login')} className="text-sm text-[var(--color-text-secondary)] hover:underline mt-6">
                {t('back_to_login')}
            </button>
        </div>
    );
    
    const renderResetPasswordForm = () => (
        <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] text-center mb-6">{t('reset_password')}</h2>
            {error && <p className="bg-red-500/20 text-[var(--color-danger)] text-sm p-3 rounded-md mb-4 text-center">{error}</p>}
            <form onSubmit={handleResetPasswordSubmit} className="space-y-6">
                <FormInput id="email" label={t('your_email_address')} type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <FormInput id="newPassword" label={t('new_password')} type="password" value={newPassword} onChange={setNewPassword} placeholder="••••••••" />
                <SubmitButton text={t('reset_password')} />
            </form>
             <AuthSwitchLink text={t('remembered_password')} buttonText={t('log_in')} onClick={() => switchView('login')} />
        </div>
    );

    const renderContent = () => {
        switch(view) {
            case 'login': return renderLoginForm();
            case 'signup': return renderSignupForm();
            case 'verify': return renderVerifyScreen();
            case 'resetPassword': return renderResetPasswordForm();
            default: return renderLoginForm();
        }
    }

    return (
        <div className="min-h-screen bg-[var(--color-primary)] flex flex-col justify-center items-center p-4">
            <div className="max-w-md w-full mx-auto">
                {renderHeader()}
                {renderContent()}
            </div>
        </div>
    );
};

// --- Subcomponents for AuthScreen ---

const FormInput: React.FC<{id: string, label: string, value: string, onChange: (val: string) => void, placeholder: string, type?: string}> = ({id, label, value, onChange, placeholder, type = 'text'}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            {label}
        </label>
        <input
            type={type} id={id} name={id} value={value}
            onChange={e => onChange(e.target.value)}
            className="w-full bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-lg p-3 text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            placeholder={placeholder} required
        />
    </div>
);

const RoleSelector: React.FC<{role: User['role'], setRole: (role: User['role']) => void}> = ({role, setRole}) => {
    const { t } = useLanguage();
    return (
        <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">{t('i_am_a')}</label>
            <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setRole('receiver')} className={`p-3 rounded-lg text-sm font-semibold transition ${role === 'receiver' ? 'bg-[var(--color-accent)] text-white ring-2 ring-offset-2 ring-offset-[var(--color-secondary)] ring-[var(--color-accent)]' : 'bg-[var(--color-tertiary)] hover:bg-[var(--color-border)]'}`}>{t('receiver')}</button>
                <button type="button" onClick={() => setRole('donor')} className={`p-3 rounded-lg text-sm font-semibold transition ${role === 'donor' ? 'bg-[var(--color-accent)] text-white ring-2 ring-offset-2 ring-offset-[var(--color-secondary)] ring-[var(--color-accent)]' : 'bg-[var(--color-tertiary)] hover:bg-[var(--color-border)]'}`}>{t('donor')}</button>
            </div>
        </div>
    );
}

const SubmitButton: React.FC<{text: string}> = ({text}) => (
     <button type="submit" className="w-full bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-3 px-4 rounded-lg hover:bg-[var(--color-accent-hover)] transition duration-300">
        {text}
    </button>
);

const AuthSwitchLink: React.FC<{text: string, buttonText: string, onClick: () => void}> = ({text, buttonText, onClick}) => (
    <p className="text-center text-sm text-[var(--color-text-secondary)] mt-6">
        {text}
        <button type="button" onClick={onClick} className="font-medium text-[var(--color-accent)] hover:underline ml-2">
            {buttonText}
        </button>
    </p>
);
