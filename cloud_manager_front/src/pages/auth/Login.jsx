import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaLock, FaEnvelope, FaQrcode } from "react-icons/fa";
import { useAuth } from '../../context/AuthContext';
// import logo from '../../assets/toggle-logo.png';  // Commented out missing logo

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showAuthenticator, setShowAuthenticator] = useState(false);
    const [authCode, setAuthCode] = useState('');
    const [emailError, setEmailError] = useState('');
    const [codeSent, setCodeSent] = useState(false);
    const [code, setCode] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const validateEmail = (value) => {
        const re = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
        return re.test(value);
    };

    const handleEmailChange = (e) => {
        setEmail(e.target.value);
        if (!validateEmail(e.target.value)) {
            setEmailError('Please enter a valid email address.');
        } else {
            setEmailError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            if (!codeSent) {
                // Validate email
                if (!validateEmail(email)) {
                    setEmailError('Please enter a valid email address.');
                    setIsLoading(false);
                    return;
                }
                // First step: email/password validation
                // Call backend to send code to email
                // await api.sendLoginCode(email, password); // implement this in your service
                setCodeSent(true);
            } else {
                // Second step: code verification
                await login({ email, code });
                const from = location.state?.from?.pathname || "/dashboard";
                navigate(from, { replace: true });
            }
        } catch (err) {
            setError(err.message || 'Failed to login');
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
                        // Step 1: Email and Password
                        <div className="space-y-4">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaEnvelope className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="email-address"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={handleEmailChange}
                                />
                                {emailError && <span className="text-red-500 text-xs">{emailError}</span>}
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

                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                               
                                </div>
                            </div>
                        </div>
                    ) : (
                        // Step 2: Email Code Verification
                        <div className="space-y-4">
                            <div className="text-center">
                                <FaEnvelope className="mx-auto h-12 w-12 text-green-500 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900">Email Verification</h3>
                                <p className="mt-1 text-sm text-gray-500">
                                    Enter the 6-digit code sent to your email address
                                </p>
                            </div>
                            <div className="flex justify-center space-x-2">
                                {[...Array(6)].map((_, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength="1"
                                        className="w-12 h-12 text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg"
                                        value={code[index] || ''}
                                        onChange={(e) => {
                                            const newCode = code.split('');
                                            newCode[index] = e.target.value;
                                            setCode(newCode.join(''));
                                            if (e.target.value && e.target.nextSibling) {
                                                e.target.nextSibling.focus();
                                            }
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => setCodeSent(false)}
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
