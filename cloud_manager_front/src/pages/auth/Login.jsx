import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaLock, FaEnvelope, FaCloud, FaShieldAlt, FaLock as FaLockIcon, FaAws, FaDocker, FaServer, FaWindows, FaDatabase } from "react-icons/fa";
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
        <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-slate-950">
            {/* Hexagonal Grid Pattern Background */}
            <div 
                className="absolute inset-0 opacity-5"
                style={{
                    backgroundImage: `
                        linear-gradient(rgba(59, 130, 246, 0.15) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(59, 130, 246, 0.15) 1px, transparent 1px)
                    `,
                    backgroundSize: '40px 40px'
                }}
            ></div>
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950/98 via-indigo-950/95 to-purple-950/98"></div>
            
            {/* Animated Gradient Orbs - Larger and More Vibrant */}
            <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-orange-500/15 rounded-full blur-[100px] animate-pulse"></div>
            <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-blue-600/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1.5s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '3s' }}></div>
            
            {/* Cloud Provider Logo Nodes */}
            <div className="absolute inset-0 opacity-50">
                {/* AWS */}
                <div className="absolute top-[15%] left-[12%] group cursor-pointer">
                    <div className="relative">
                        {/* Glowing ring effect */}
                        <div className="absolute inset-0 w-20 h-20 -left-2 -top-2 bg-orange-500/20 rounded-xl animate-ping" style={{ animationDuration: '2s' }}></div>
                        <div className="w-16 h-16 bg-gradient-to-br from-orange-500/40 to-orange-600/50 rounded-xl backdrop-blur-md border-2 border-orange-400/60 flex items-center justify-center shadow-2xl shadow-orange-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '0s' }}>
                            <FaAws className="text-orange-300 text-3xl drop-shadow-lg" />
                        </div>
                        {/* Corner sparkles */}
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                    </div>
                </div>
                
                {/* Azure */}
                <div className="absolute top-[25%] right-[15%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-20 h-20 -left-2 -top-2 bg-blue-500/20 rounded-xl animate-ping" style={{ animationDuration: '2s', animationDelay: '0.3s' }}></div>
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500/40 to-blue-600/50 rounded-xl backdrop-blur-md border-2 border-blue-400/60 flex items-center justify-center shadow-2xl shadow-blue-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '0.5s' }}>
                            <FaWindows className="text-blue-300 text-3xl drop-shadow-lg" />
                        </div>
                        <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                    </div>
                </div>
                
                {/* GCP */}
                <div className="absolute top-[50%] left-[8%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-20 h-20 -left-2 -top-2 bg-yellow-500/20 rounded-xl animate-ping" style={{ animationDuration: '2s', animationDelay: '0.6s' }}></div>
                        <div className="w-16 h-16 bg-gradient-to-br from-red-500/40 via-yellow-500/40 to-blue-500/40 rounded-xl backdrop-blur-md border-2 border-yellow-400/60 flex items-center justify-center shadow-2xl shadow-yellow-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '1s' }}>
                            <FaCloud className="text-yellow-300 text-3xl drop-shadow-lg" />
                        </div>
                        <div className="absolute -top-1 -left-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '1.5s' }}></div>
                    </div>
                </div>
                
                {/* IBM Cloud */}
                <div className="absolute bottom-[25%] left-[18%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-20 h-20 -left-2 -top-2 bg-cyan-500/20 rounded-xl animate-ping" style={{ animationDuration: '2s', animationDelay: '0.9s' }}></div>
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-600/40 to-cyan-500/50 rounded-xl backdrop-blur-md border-2 border-cyan-400/60 flex items-center justify-center shadow-2xl shadow-cyan-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '1.5s' }}>
                            <span className="text-cyan-300 font-bold text-lg drop-shadow-lg">IBM</span>
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
                    </div>
                </div>
                
                {/* Alibaba Cloud */}
                <div className="absolute top-[40%] right-[10%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-20 h-20 -left-2 -top-2 bg-orange-500/20 rounded-xl animate-ping" style={{ animationDuration: '2s', animationDelay: '1.2s' }}></div>
                        <div className="w-16 h-16 bg-gradient-to-br from-orange-600/40 to-red-600/50 rounded-xl backdrop-blur-md border-2 border-orange-400/60 flex items-center justify-center shadow-2xl shadow-orange-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '2s' }}>
                            <span className="text-orange-300 font-bold text-sm drop-shadow-lg">Alibaba</span>
                        </div>
                        <div className="absolute top-0 right-0 w-2 h-2 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '2.5s' }}></div>
                    </div>
                </div>
                
                {/* DigitalOcean */}
                <div className="absolute bottom-[15%] right-[20%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-20 h-20 -left-2 -top-2 bg-blue-400/20 rounded-xl animate-ping" style={{ animationDuration: '2s', animationDelay: '1.5s' }}></div>
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-400/40 to-blue-600/50 rounded-xl backdrop-blur-md border-2 border-blue-300/60 flex items-center justify-center shadow-2xl shadow-blue-400/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '2.5s' }}>
                            <FaDocker className="text-blue-200 text-3xl drop-shadow-lg" />
                        </div>
                        <div className="absolute -top-1 left-1/2 w-2 h-2 bg-blue-300 rounded-full animate-pulse" style={{ animationDelay: '3s' }}></div>
                    </div>
                </div>
                
                {/* VMware */}
                <div className="absolute top-[70%] left-[25%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-16 h-16 -left-1 -top-1 bg-gray-400/20 rounded-lg animate-ping" style={{ animationDuration: '2s', animationDelay: '1.8s' }}></div>
                        <div className="w-14 h-14 bg-gradient-to-br from-slate-400/40 to-slate-600/50 rounded-lg backdrop-blur-md border-2 border-slate-400/60 flex items-center justify-center shadow-2xl shadow-slate-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '3s' }}>
                            <FaServer className="text-slate-200 text-2xl drop-shadow-lg" />
                        </div>
                        <div className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-slate-300 rounded-full animate-pulse" style={{ animationDelay: '3.5s' }}></div>
                    </div>
                </div>
                
                {/* OpenStack */}
                <div className="absolute top-[18%] left-[40%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-16 h-16 -left-1 -top-1 bg-red-500/20 rounded-lg animate-ping" style={{ animationDuration: '2s', animationDelay: '2.1s' }}></div>
                        <div className="w-14 h-14 bg-gradient-to-br from-red-500/40 to-red-700/50 rounded-lg backdrop-blur-md border-2 border-red-400/60 flex items-center justify-center shadow-2xl shadow-red-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '3.5s' }}>
                            <FaCloud className="text-red-300 text-2xl drop-shadow-lg" />
                        </div>
                        <div className="absolute -right-1 top-1/2 w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" style={{ animationDelay: '4s' }}></div>
                    </div>
                </div>
                
                {/* Kubernetes */}
                <div className="absolute bottom-[35%] right-[35%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-16 h-16 -left-1 -top-1 bg-indigo-500/20 rounded-lg animate-ping" style={{ animationDuration: '2s', animationDelay: '2.4s' }}></div>
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500/40 to-indigo-600/50 rounded-lg backdrop-blur-md border-2 border-indigo-400/60 flex items-center justify-center shadow-2xl shadow-indigo-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '4s' }}>
                            <FaDocker className="text-indigo-300 text-2xl drop-shadow-lg" />
                        </div>
                        <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" style={{ animationDelay: '4.5s' }}></div>
                    </div>
                </div>
                
                {/* CloudStack */}
                <div className="absolute top-[60%] right-[25%] group cursor-pointer">
                    <div className="relative">
                        <div className="absolute inset-0 w-16 h-16 -left-1 -top-1 bg-green-500/20 rounded-lg animate-ping" style={{ animationDuration: '2s', animationDelay: '2.7s' }}></div>
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-500/40 to-green-700/50 rounded-lg backdrop-blur-md border-2 border-emerald-400/60 flex items-center justify-center shadow-2xl shadow-emerald-500/40 hover:scale-110 transition-all animate-pulse" style={{ animationDelay: '4.5s' }}>
                            <FaServer className="text-emerald-300 text-xl drop-shadow-lg" />
                        </div>
                        <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '5s' }}></div>
                    </div>
                </div>
            </div>
            
            {/* Animated Connection Lines */}
            <svg className="absolute inset-0 w-full h-full opacity-20" style={{ pointerEvents: 'none' }}>
                <defs>
                    <linearGradient id="lineGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f97316" stopOpacity="0.6" />
                        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.6" />
                    </linearGradient>
                    <linearGradient id="lineGradient2" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
                        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#f97316" stopOpacity="0.6" />
                    </linearGradient>
                    <linearGradient id="lineGradient3" x1="50%" y1="0%" x2="50%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
                        <stop offset="50%" stopColor="#6366f1" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#ec4899" stopOpacity="0.6" />
                    </linearGradient>
                </defs>
                {/* AWS to Azure */}
                <line x1="12%" y1="15%" x2="85%" y2="25%" stroke="url(#lineGradient1)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" />
                {/* Azure to GCP */}
                <line x1="85%" y1="25%" x2="8%" y2="50%" stroke="url(#lineGradient2)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '1s' }} />
                {/* GCP to IBM */}
                <line x1="8%" y1="50%" x2="18%" y2="75%" stroke="url(#lineGradient3)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '2s' }} />
                {/* IBM to DigitalOcean */}
                <line x1="18%" y1="75%" x2="80%" y2="85%" stroke="url(#lineGradient1)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '3s' }} />
                {/* DigitalOcean to Alibaba */}
                <line x1="80%" y1="85%" x2="90%" y2="40%" stroke="url(#lineGradient2)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '4s' }} />
                {/* Kubernetes connections */}
                <line x1="65%" y1="65%" x2="40%" y2="18%" stroke="url(#lineGradient3)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '1.5s' }} />
                <line x1="65%" y1="65%" x2="25%" y2="70%" stroke="url(#lineGradient1)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '2.5s' }} />
                {/* OpenStack to center */}
                <line x1="40%" y1="18%" x2="50%" y2="50%" stroke="url(#lineGradient2)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '3.5s' }} />
                {/* CloudStack connections */}
                <line x1="75%" y1="60%" x2="50%" y2="50%" stroke="url(#lineGradient3)" strokeWidth="1.5" strokeDasharray="5,5" className="animate-pulse" style={{ animationDelay: '4.5s' }} />
            </svg>
            
            {/* Enhanced Floating Data Particles & Sparkles */}
            <div className="absolute top-10 left-20 w-3 h-3 bg-blue-400 rounded-full animate-ping shadow-lg shadow-blue-400/50" style={{ animationDelay: '0s', animationDuration: '2s' }}></div>
            <div className="absolute top-40 right-32 w-3 h-3 bg-purple-400 rounded-full animate-ping shadow-lg shadow-purple-400/50" style={{ animationDelay: '0.5s', animationDuration: '2s' }}></div>
            <div className="absolute bottom-20 left-40 w-3 h-3 bg-orange-400 rounded-full animate-ping shadow-lg shadow-orange-400/50" style={{ animationDelay: '1s', animationDuration: '2s' }}></div>
            <div className="absolute bottom-40 right-20 w-3 h-3 bg-emerald-400 rounded-full animate-ping shadow-lg shadow-emerald-400/50" style={{ animationDelay: '1.5s', animationDuration: '2s' }}></div>
            <div className="absolute top-1/3 left-1/4 w-3 h-3 bg-cyan-400 rounded-full animate-ping shadow-lg shadow-cyan-400/50" style={{ animationDelay: '2s', animationDuration: '2s' }}></div>
            <div className="absolute top-1/2 right-1/4 w-3 h-3 bg-pink-400 rounded-full animate-ping shadow-lg shadow-pink-400/50" style={{ animationDelay: '0.7s', animationDuration: '2s' }}></div>
            <div className="absolute bottom-1/3 left-1/3 w-3 h-3 bg-yellow-400 rounded-full animate-ping shadow-lg shadow-yellow-400/50" style={{ animationDelay: '1.3s', animationDuration: '2s' }}></div>
            <div className="absolute top-20 right-1/3 w-3 h-3 bg-red-400 rounded-full animate-ping shadow-lg shadow-red-400/50" style={{ animationDelay: '1.8s', animationDuration: '2s' }}></div>
            <div className="absolute bottom-1/4 right-1/5 w-3 h-3 bg-indigo-400 rounded-full animate-ping shadow-lg shadow-indigo-400/50" style={{ animationDelay: '2.3s', animationDuration: '2s' }}></div>
            
            {/* Glitter Stars */}
            <div className="absolute top-[30%] left-[15%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s', animationDuration: '1.5s' }}></div>
            <div className="absolute top-[45%] right-[18%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.8s', animationDuration: '1.5s' }}></div>
            <div className="absolute bottom-[30%] left-[30%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '1.4s', animationDuration: '1.5s' }}></div>
            <div className="absolute top-[55%] right-[40%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '2s', animationDuration: '1.5s' }}></div>
            <div className="absolute bottom-[45%] left-[45%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.5s', animationDuration: '1.5s' }}></div>

            {/* Glassmorphism Form Container */}
            <div className="relative z-20 max-w-md w-full">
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
