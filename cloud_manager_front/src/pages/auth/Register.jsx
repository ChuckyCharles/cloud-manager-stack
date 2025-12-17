import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaUser, FaBuilding, FaBriefcase } from "react-icons/fa";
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
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600">
                <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
                    <div className="text-center mb-6">
                        <FaEnvelope className="mx-auto h-12 w-12 text-blue-500 mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900">Verify Your Email</h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Enter the 6-digit code sent to {registeredEmail}
                        </p>
                    </div>

                    {message && (
                        <div className={`mb-4 p-3 rounded-lg ${
                            message.includes("success") || message.includes("sent")
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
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
                                    className="w-12 h-12 text-center border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-lg"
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
                            className="w-full bg-indigo-500 text-white py-2 rounded-lg font-medium hover:bg-indigo-400 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "Verifying..." : "Verify Email"}
                        </button>

                        <div className="text-center">
                            <button
                                type="button"
                                onClick={handleResendCode}
                                disabled={isLoading}
                                className="text-sm text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
                            >
                                Resend Code
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600 py-12 px-4">
            <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
                    <p className="text-gray-600">It takes a few seconds to open an account</p>
                </div>

                {message && (
                    <div className={`mb-4 p-3 rounded-lg ${
                        message.includes("success") || message.includes("sent")
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                    }`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Full Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaUser className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                    errors.full_name ? "border-red-500" : "border-gray-400"
                                }`}
                                value={formData.full_name}
                                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            />
                        </div>
                        {errors.full_name && <span className="text-red-500 text-xs">{errors.full_name}</span>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaEnvelope className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                    errors.email ? "border-red-500" : "border-gray-400"
                                }`}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        {errors.email && <span className="text-red-500 text-xs">{errors.email}</span>}
                    </div>

                    {/* Username */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Username <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaUser className="h-5 w-5 text-gray-400" />
                            </div>
                        <input
                                type="text"
                                placeholder="Choose a username"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                    errors.username ? "border-red-500" : "border-gray-400"
                                }`}
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>
                        {errors.username && <span className="text-red-500 text-xs">{errors.username}</span>}
                    </div>             

                    {/* Password */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Password <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaLock className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="password"
                                placeholder="Create a password (min 8 characters)"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                    errors.password ? "border-red-500" : "border-gray-400"
                                }`}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                        {errors.password && <span className="text-red-500 text-xs">{errors.password}</span>}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Confirm Password <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaLock className="h-5 w-5 text-gray-400" />
                            </div>
                        <input
                            type="password"
                                placeholder="Confirm your password"
                                className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                    errors.confirmPassword ? "border-red-500" : "border-gray-400"
                                }`}
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                        </div>
                        {errors.confirmPassword && <span className="text-red-500 text-xs">{errors.confirmPassword}</span>}
                    </div>

                    {/* Company (Optional) */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Company <span className="text-gray-400 text-xs">(Optional)</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaBuilding className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Enter your company"
                                className="w-full pl-10 pr-3 py-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                                value={formData.company}
                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Job Title (Optional) */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Job Title <span className="text-gray-400 text-xs">(Optional)</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaBriefcase className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Enter your job title"
                                className="w-full pl-10 pr-3 py-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                                value={formData.job_title}
                                onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-indigo-500 text-white py-2 rounded-lg font-medium hover:bg-indigo-400 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? "Registering..." : "Register"}
                    </button>
                </form>

                {/* Login Link */}
                <p className="mt-6 text-center text-sm text-gray-600">
                    Already have an account?{" "}
                    <Link to="/" className="font-medium text-indigo-600 hover:text-indigo-500">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
