import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaLock, FaEnvelope, FaCloud, FaShieldAlt, FaLock as FaLockIcon } from "react-icons/fa";
import { useAuth } from '../../context/AuthContext';
import authService from '../../api/services/authService';
import apiClient from '../../api/client';

const Login = () => {
    const [usernameOrEmail, setUsernameOrEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [codeSent, setCodeSent] = useState(false);
    const [code, setCode] = useState('');
    const [loginEmail, setLoginEmail] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            if (!codeSent) {
                // First step: Validate credentials and request 2FA code
                if (!usernameOrEmail || !password) {
                    setError('Please enter both username/email and password');
                    setIsLoading(false);
                    return;
                }

                const response = await authService.login({
                    username_or_email: usernameOrEmail,
                    password: password,
                });
                
                // Store the email returned from backend (in case user logged in with username)
                setLoginEmail(response.email);
                setCodeSent(true);
            } else {
                // Second step: Verify 2FA code and get tokens
                if (!code || code.length !== 6) {
                    setError('Please enter a valid 6-digit code');
                    setIsLoading(false);
                    return;
                }

                const tokens = await authService.verifyLogin({
                    username_or_email: loginEmail || usernameOrEmail,
                    verification_code: code,
                });

                // IMPORTANT: attach token before calling /auth/me
                localStorage.setItem('access_token', tokens.access_token);
                localStorage.setItem('refresh_token', tokens.refresh_token);
                apiClient.defaults.headers.common['Authorization'] = `Bearer ${tokens.access_token}`;

                // Get user info (now authenticated)
                const userData = await authService.getCurrentUser();
                
                // Store tokens and user in context
                await login(tokens, userData);
                
                const from = location.state?.from?.pathname || "/dashboard";
                navigate(from, { replace: true });
            }
        } catch (err) {
            const errorMessage = err.response?.data?.detail || err.message || 'Failed to login';
            setError(errorMessage);
            
            // If it's a verification error, allow user to try again
            if (codeSent && errorMessage.includes('code')) {
                setCode('');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-slate-900">
            {/* Hexagonal Grid Pattern Background */}
            <div 
                className="absolute inset-0 opacity-10"
                style={{
                    backgroundImage: `
                        linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
                    `,
                    backgroundSize: '50px 50px',
                    transform: 'rotate(45deg)',
                    transformOrigin: 'center'
                }}
            ></div>
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-purple-900/85 to-blue-900/95"></div>
            
            {/* Animated Gradient Orbs */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
            
            {/* Decorative Cloud Icons - Scattered */}
            <div className="absolute top-20 left-10 text-blue-400/20 text-4xl animate-pulse" style={{ animationDelay: '0.5s' }}>
                <FaCloud />
            </div>
            <div className="absolute top-40 right-20 text-purple-400/20 text-3xl animate-pulse" style={{ animationDelay: '1.5s' }}>
                <FaCloud />
            </div>
            <div className="absolute bottom-32 left-1/4 text-orange-400/20 text-5xl animate-pulse" style={{ animationDelay: '2.5s' }}>
                <FaCloud />
            </div>
            <div className="absolute top-1/3 right-1/3 text-blue-400/20 text-4xl animate-pulse" style={{ animationDelay: '3s' }}>
                <FaShieldAlt />
            </div>
            <div className="absolute bottom-20 right-10 text-purple-400/20 text-3xl animate-pulse" style={{ animationDelay: '1s' }}>
                <FaLockIcon />
            </div>
            
            {/* Glowing Lines Effect */}
            <svg className="absolute inset-0 w-full h-full opacity-20" style={{ pointerEvents: 'none' }}>
                <defs>
                    <linearGradient id="lineGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f97316" stopOpacity="0.5" />
                        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.5" />
                    </linearGradient>
                    <linearGradient id="lineGradient2" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5" />
                        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0.5" />
                    </linearGradient>
                </defs>
                <line x1="10%" y1="20%" x2="30%" y2="40%" stroke="url(#lineGradient1)" strokeWidth="2" className="animate-pulse" />
                <line x1="70%" y1="30%" x2="90%" y2="60%" stroke="url(#lineGradient2)" strokeWidth="2" className="animate-pulse" style={{ animationDelay: '1s' }} />
                <line x1="20%" y1="70%" x2="60%" y2="80%" stroke="url(#lineGradient1)" strokeWidth="2" className="animate-pulse" style={{ animationDelay: '2s' }} />
            </svg>

            {/* Glassmorphism Form Container */}
            <div className="relative z-10 max-w-md w-full">
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8 backdrop-saturate-150">
                    {/* Logo and Title */}
                    <div className="text-center mb-8">
                        <div className="mx-auto h-16 w-16 bg-gradient-to-br from-orange-500 via-purple-500 to-blue-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-purple-500/50">
                            <FaCloud className="text-white text-2xl" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">Cloud Manager</h2>
                        <p className="text-gray-200">Sign in to your account</p>
                    </div>

                    {/* Login Form */}
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div className="bg-red-500/20 backdrop-blur-sm border border-red-400/50 text-red-100 px-4 py-3 rounded-lg relative" role="alert">
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}

                    {!codeSent ? (
                        // Step 1: Username/Email and Password
                        <div className="space-y-4">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaEnvelope className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="username-email"
                                    name="username-email"
                                    type="text"
                                    autoComplete="username"
                                    required
                                    className="block w-full pl-10 pr-3 py-3 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all"
                                    placeholder="Username or Email"
                                    value={usernameOrEmail}
                                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                                />
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaLock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className="block w-full pl-10 pr-3 py-3 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>
                    ) : (
                        // Step 2: Email Code Verification (2FA)
                        <div className="space-y-4">
                            <div className="text-center">
                                <FaEnvelope className="mx-auto h-12 w-12 text-purple-400 mb-4 drop-shadow-lg" />
                                <h3 className="text-lg font-medium text-white">Two-Factor Authentication</h3>
                                <p className="mt-1 text-sm text-gray-200">
                                    Enter the 6-digit code sent to {loginEmail || usernameOrEmail}
                                </p>
                            </div>
                            <div className="flex justify-center space-x-2">
                                {[...Array(6)].map((_, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength="1"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        className="w-12 h-12 text-center border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-lg font-semibold text-white bg-white/10 backdrop-blur-sm transition-all"
                                        value={code[index] || ''}
                                        onChange={(e) => {
                                            // Only allow numbers
                                            const value = e.target.value.replace(/[^0-9]/g, '');
                                            if (value.length > 1) return;
                                            
                                            const newCode = code.split('');
                                            newCode[index] = value;
                                            const updatedCode = newCode.join('');
                                            setCode(updatedCode);
                                            
                                            // Auto-focus next input
                                            if (value && e.target.nextSibling) {
                                                e.target.nextSibling.focus();
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            // Handle backspace to go to previous input
                                            if (e.key === 'Backspace' && !code[index] && e.target.previousSibling) {
                                                e.target.previousSibling.focus();
                                            }
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCodeSent(false);
                                        setCode('');
                                        setError('');
                                    }}
                                    className="text-sm text-purple-300 hover:text-purple-200 transition-colors"
                                >
                                    ← Back to login
                                </button>
                            </div>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-purple-600 via-blue-600 to-orange-500 hover:from-purple-500 hover:via-blue-500 hover:to-orange-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500/50 transition-all shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/60
                                ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : codeSent ? 'Verify' : 'Sign in'}
                        </button>
                    </div>
                </form>

                    {/* Sign Up Link */}
                    <p className="mt-6 text-center text-sm text-gray-200">
                        Don't have an account?{' '}
                        <Link to="/register" className="font-medium text-purple-300 hover:text-purple-200 transition-colors">
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
