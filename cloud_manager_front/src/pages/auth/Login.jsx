import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import authService from '../../api/services/authService';
import apiClient from '../../api/client';
import authBackground from '../../assets/auth-background.png';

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

    const inputClassName =
        "w-full px-4 py-3 rounded-lg bg-white/10 border border-white/25 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40";

    return (
        <div
            className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${authBackground})` }}
        >
            <div className="absolute inset-0 bg-slate-950/60" />

            <div className="relative z-10 w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8">
                    <h1 className="text-center text-white/90 text-sm font-semibold tracking-[0.25em]">
                        CLOUD MANAGEMENT PLATFORM
                    </h1>

                    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                        {error && (
                            <div
                                className="bg-red-500/20 backdrop-blur-sm border border-red-400/40 text-red-100 px-4 py-3 rounded-lg"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}

                        {!codeSent ? (
                            <>
                                <input
                                    id="username-email"
                                    name="username-email"
                                    type="text"
                                    autoComplete="username"
                                    required
                                    className={inputClassName}
                                    placeholder="Username"
                                    value={usernameOrEmail}
                                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                                />

                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className={inputClassName}
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </>
                        ) : (
                            <div className="space-y-4">
                                <div className="text-center">
                                    <p className="text-white/90 font-medium">
                                        Two-Factor Authentication
                                    </p>
                                    <p className="mt-1 text-sm text-white/70">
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
                                            className="w-12 h-12 text-center border border-white/25 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 text-lg font-semibold text-white bg-white/10 backdrop-blur-sm"
                                            value={code[index] || ""}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/[^0-9]/g, "");
                                                if (value.length > 1) return;

                                                const newCode = code.split("");
                                                newCode[index] = value;
                                                const updatedCode = newCode.join("");
                                                setCode(updatedCode);

                                                if (value && e.target.nextSibling) {
                                                    e.target.nextSibling.focus();
                                                }
                                            }}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === "Backspace" &&
                                                    !code[index] &&
                                                    e.target.previousSibling
                                                ) {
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
                                            setCode("");
                                            setError("");
                                        }}
                                        className="text-sm text-white/70 hover:text-white/90 transition-colors"
                                    >
                                        Back
                                    </button>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full flex justify-center items-center py-3 px-4 rounded-lg border border-white/25 bg-white/15 text-white font-medium hover:bg-white/20 transition-colors ${
                                isLoading ? "opacity-70 cursor-not-allowed" : ""
                            }`}
                        >
                            {isLoading ? (
                                <svg
                                    className="animate-spin h-5 w-5 text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    ></circle>
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                </svg>
                            ) : codeSent ? (
                                "Verify"
                            ) : (
                                "Login"
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-white/70">
                        Don&apos;t have an account?{" "}
                        <Link
                            to="/register"
                            className="font-medium text-white/90 hover:text-white transition-colors underline underline-offset-4"
                        >
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
