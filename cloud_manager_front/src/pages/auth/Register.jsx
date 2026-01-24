import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaUser, FaBuilding, FaBriefcase, FaCloud, FaShieldAlt, FaLock as FaLockIcon } from "react-icons/fa";
import authService from "../../api/services/authService";

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: "",
        username: "",
        full_name: "",
        password: "",
        confirmPassword: "",
        company: "",
        job_title: "",
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [showVerification, setShowVerification] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [registeredEmail, setRegisteredEmail] = useState("");

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email) {
            newErrors.email = "Email is required";
        } else if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
        }

        if (!formData.username) {
            newErrors.username = "Username is required";
        } else if (formData.username.length < 3) {
            newErrors.username = "Username must be at least 3 characters";
        }

        if (!formData.full_name) {
            newErrors.full_name = "Full name is required";
        } else if (formData.full_name.length < 2) {
            newErrors.full_name = "Full name must be at least 2 characters";
        }

        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (formData.password.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        setMessage("");
        setErrors({});

        try {
            const { confirmPassword, ...registerData } = formData;
            const response = await authService.register(registerData);
            
            setMessage(response.message || "Registration successful! Please check your email for verification code.");
            setRegisteredEmail(formData.email);
            setShowVerification(true);
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.message || "Registration failed";
            setMessage(errorMessage);
            if (error.response?.status === 400) {
                // Handle validation errors
                if (errorMessage.includes("Email")) {
                    setErrors({ email: errorMessage });
                } else if (errorMessage.includes("Username")) {
                    setErrors({ username: errorMessage });
                }
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        
        if (!verificationCode || verificationCode.length !== 6) {
            setMessage("Please enter a valid 6-digit code");
            return;
        }

        setIsLoading(true);
        setMessage("");

        try {
            await authService.verifyEmail(registeredEmail, verificationCode);
            setMessage("Email verified successfully! You can now login.");
            setTimeout(() => {
                navigate("/");
            }, 2000);
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.message || "Verification failed";
            setMessage(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendCode = async () => {
        setIsLoading(true);
        setMessage("");

        try {
            await authService.resendVerificationCode(registeredEmail);
            setMessage("Verification code resent to your email");
        } catch (error) {
            const errorMessage = error.response?.data?.detail || error.message || "Failed to resend code";
            setMessage(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    if (showVerification) {
        return (
            <div className="flex items-center justify-center min-h-screen py-12 px-4 relative overflow-hidden bg-slate-900">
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

                <div className="relative z-10 w-full max-w-md">
                    <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8 backdrop-saturate-150">
                        <div className="text-center mb-6">
                            <FaEnvelope className="mx-auto h-12 w-12 text-purple-400 mb-4 drop-shadow-lg" />
                            <h2 className="text-2xl font-bold text-white">Verify Your Email</h2>
                            <p className="mt-2 text-sm text-gray-200">
                                Enter the 6-digit code sent to {registeredEmail}
                            </p>
                        </div>

                        {message && (
                            <div className={`mb-4 p-3 rounded-lg backdrop-blur-sm ${
                                message.includes("success") || message.includes("sent")
                                    ? "bg-green-500/20 border border-green-400/50 text-green-100"
                                    : "bg-red-500/20 border border-red-400/50 text-red-100"
                            }`}>
                                {message}
                            </div>
                        )}

                    <form onSubmit={handleVerifyEmail} className="space-y-4">
                        <div className="flex justify-center space-x-2">
                            {[...Array(6)].map((_, index) => (
                                <input
                                    key={index}
                                    type="text"
                                    maxLength="1"
                                    className="w-12 h-12 text-center border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-lg text-white bg-white/10 backdrop-blur-sm font-semibold transition-all"
                                    value={verificationCode[index] || ""}
                                    onChange={(e) => {
                                        const newCode = verificationCode.split("");
                                        newCode[index] = e.target.value;
                                        setVerificationCode(newCode.join(""));
                                        if (e.target.value && e.target.nextSibling) {
                                            e.target.nextSibling.focus();
                                        }
                                    }}
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading || verificationCode.length !== 6}
                            className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-orange-500 hover:from-purple-500 hover:via-blue-500 hover:to-orange-400 text-white py-2 rounded-lg font-medium transition-all shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/60 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "Verifying..." : "Verify Email"}
                        </button>

                        <div className="text-center">
                            <button
                                type="button"
                                onClick={handleResendCode}
                                disabled={isLoading}
                                className="text-sm text-purple-300 hover:text-purple-200 transition-colors disabled:opacity-50"
                            >
                                Resend Code
                            </button>
                        </div>
                    </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen py-12 px-4 relative overflow-hidden bg-slate-900">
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

            <div className="relative z-10 w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8 backdrop-saturate-150">
                    <div className="text-center mb-6">
                        <div className="mx-auto h-16 w-16 bg-gradient-to-br from-orange-500 via-purple-500 to-blue-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-purple-500/50">
                            <FaCloud className="text-white text-2xl" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">Create Account</h2>
                        <p className="text-gray-200">It takes a few seconds to open an account</p>
                    </div>

                    {message && (
                        <div className={`mb-4 p-3 rounded-lg backdrop-blur-sm ${
                            message.includes("success") || message.includes("sent")
                                ? "bg-green-500/20 border border-green-400/50 text-green-100"
                                : "bg-red-500/20 border border-red-400/50 text-red-100"
                        }`}>
                            {message}
                        </div>
                    )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Full Name <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaUser className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all ${
                                    errors.full_name ? "border-red-400/50" : "border-white/30"
                                }`}
                                value={formData.full_name}
                                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            />
                        </div>
                        {errors.full_name && <span className="text-red-300 text-xs mt-1 block">{errors.full_name}</span>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Email <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaEnvelope className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all ${
                                    errors.email ? "border-red-400/50" : "border-white/30"
                                }`}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        {errors.email && <span className="text-red-300 text-xs mt-1 block">{errors.email}</span>}
                    </div>

                    {/* Username */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Username <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaUser className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="text"
                                placeholder="Choose a username"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all ${
                                    errors.username ? "border-red-400/50" : "border-white/30"
                                }`}
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>
                        {errors.username && <span className="text-red-300 text-xs mt-1 block">{errors.username}</span>}
                    </div>             

                    {/* Password */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Password <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaLock className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="password"
                                placeholder="Create a password (min 8 characters)"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all ${
                                    errors.password ? "border-red-400/50" : "border-white/30"
                                }`}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                        {errors.password && <span className="text-red-300 text-xs mt-1 block">{errors.password}</span>}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Confirm Password <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaLock className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="password"
                                placeholder="Confirm your password"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all ${
                                    errors.confirmPassword ? "border-red-400/50" : "border-white/30"
                                }`}
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                        </div>
                        {errors.confirmPassword && <span className="text-red-300 text-xs mt-1 block">{errors.confirmPassword}</span>}
                    </div>

                    {/* Company (Optional) */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Company <span className="text-gray-400 text-xs">(Optional)</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaBuilding className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="text"
                                placeholder="Enter your company"
                                className="w-full pl-10 pr-3 py-2 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all"
                                value={formData.company}
                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Job Title (Optional) */}
                    <div>
                        <label className="block text-gray-200 font-medium mb-1">
                            Job Title <span className="text-gray-400 text-xs">(Optional)</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaBriefcase className="h-5 w-5 text-gray-300" />
                            </div>
                            <input
                                type="text"
                                placeholder="Enter your job title"
                                className="w-full pl-10 pr-3 py-2 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 text-white bg-white/10 backdrop-blur-sm placeholder-gray-300 transition-all"
                                value={formData.job_title}
                                onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-orange-500 hover:from-purple-500 hover:via-blue-500 hover:to-orange-400 text-white py-2 rounded-lg font-medium transition-all shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/60 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? "Registering..." : "Register"}
                    </button>
                </form>

                {/* Login Link */}
                <p className="mt-6 text-center text-sm text-gray-200">
                    Already have an account?{" "}
                    <Link to="/" className="font-medium text-purple-300 hover:text-purple-200 transition-colors">
                        Sign in
                    </Link>
                </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
