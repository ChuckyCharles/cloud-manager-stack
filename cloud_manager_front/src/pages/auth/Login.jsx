import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaLock, FaEnvelope } from "react-icons/fa";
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
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full">
                {/* Logo and Title */}
                <div className="text-center">
                    {/* <img src={logo} alt="Logo" className="mx-auto h-16 w-auto mb-4" /> */}
                    <div className="mx-auto h-16 w-16 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                        <span className="text-white font-bold text-xl">CM</span>
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Cloud Manager</h2>
                    <p className="text-gray-600">Sign in to your account</p>
                </div>

                {/* Login Form */}
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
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
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                                <FaEnvelope className="mx-auto h-12 w-12 text-green-500 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900">Two-Factor Authentication</h3>
                                <p className="mt-1 text-sm text-gray-500">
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
                                        className="w-12 h-12 text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg font-semibold"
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
                                    className="text-sm text-green-600 hover:text-green-500"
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
                            className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors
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
                <p className="mt-8 text-center text-sm text-gray-600">
                    Don't have an account?{' '}
                    <Link to="/register" className="font-medium text-green-600 hover:text-green-500">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
