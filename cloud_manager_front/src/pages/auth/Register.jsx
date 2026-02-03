import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../../api/services/authService";
import authBackground from '../../assets/auth-background.png';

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

    const inputClassName =
        "w-full px-4 py-3 rounded-lg bg-white/10 border border-white/25 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40";

    if (showVerification) {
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

                        <p className="mt-6 text-center text-white/90 font-medium">
                            Verify your email
                        </p>
                        <p className="mt-1 text-center text-sm text-white/70">
                            Enter the 6-digit code sent to {registeredEmail}
                        </p>

                        {message && (
                            <div
                                className={`mt-5 p-3 rounded-lg backdrop-blur-sm border ${
                                    message.toLowerCase().includes("success") ||
                                    message.toLowerCase().includes("sent")
                                        ? "bg-green-500/20 border-green-400/40 text-green-100"
                                        : "bg-red-500/20 border-red-400/40 text-red-100"
                                }`}
                            >
                                {message}
                            </div>
                        )}

                        <form onSubmit={handleVerifyEmail} className="mt-6 space-y-4">
                            <div className="flex justify-center space-x-2">
                                {[...Array(6)].map((_, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength="1"
                                        inputMode="numeric"
                                        pattern="[0-9]*"
                                        className="w-12 h-12 text-center border border-white/25 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 text-lg font-semibold text-white bg-white/10 backdrop-blur-sm"
                                        value={verificationCode[index] || ""}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/[^0-9]/g, "");
                                            if (value.length > 1) return;

                                            const newCode = verificationCode.split("");
                                            newCode[index] = value;
                                            setVerificationCode(newCode.join(""));

                                            if (value && e.target.nextSibling) {
                                                e.target.nextSibling.focus();
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === "Backspace" &&
                                                !verificationCode[index] &&
                                                e.target.previousSibling
                                            ) {
                                                e.target.previousSibling.focus();
                                            }
                                        }}
                                    />
                                ))}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || verificationCode.length !== 6}
                                className={`w-full flex justify-center items-center py-3 px-4 rounded-lg border border-white/25 bg-white/15 text-white font-medium hover:bg-white/20 transition-colors ${
                                    isLoading || verificationCode.length !== 6
                                        ? "opacity-70 cursor-not-allowed"
                                        : ""
                                }`}
                            >
                                {isLoading ? "Verifying..." : "Verify Email"}
                            </button>

                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={handleResendCode}
                                    disabled={isLoading}
                                    className={`text-sm text-white/70 hover:text-white/90 transition-colors ${
                                        isLoading ? "opacity-60 cursor-not-allowed" : ""
                                    }`}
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
        <div
            className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${authBackground})` }}
        >
            <div className="absolute inset-0 bg-slate-950/60" />

            <div className="relative z-10 w-full max-w-lg">
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8">
                    <h1 className="text-center text-white/90 text-sm font-semibold tracking-[0.25em]">
                        CLOUD MANAGEMENT PLATFORM
                    </h1>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-4 max-h-[80vh] overflow-y-auto pr-1 scrollbar-hide"
                    >
                        {message && (
                            <div
                                className={`p-3 rounded-lg backdrop-blur-sm border ${
                                    message.toLowerCase().includes("success") ||
                                    message.toLowerCase().includes("sent")
                                        ? "bg-green-500/20 border-green-400/40 text-green-100"
                                        : "bg-red-500/20 border-red-400/40 text-red-100"
                                }`}
                            >
                                {message}
                            </div>
                        )}

                        <div>
                            <input
                                type="text"
                                placeholder="Full name"
                                className={`${inputClassName} ${
                                    errors.full_name ? "border-red-400/40" : ""
                                }`}
                                value={formData.full_name}
                                onChange={(e) =>
                                    setFormData({ ...formData, full_name: e.target.value })
                                }
                            />
                            {errors.full_name && (
                                <p className="mt-1 text-xs text-red-200">{errors.full_name}</p>
                            )}
                        </div>

                        <div>
                            <input
                                type="email"
                                placeholder="Email"
                                className={`${inputClassName} ${
                                    errors.email ? "border-red-400/40" : ""
                                }`}
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({ ...formData, email: e.target.value })
                                }
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-red-200">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <input
                                type="text"
                                placeholder="Username"
                                className={`${inputClassName} ${
                                    errors.username ? "border-red-400/40" : ""
                                }`}
                                value={formData.username}
                                onChange={(e) =>
                                    setFormData({ ...formData, username: e.target.value })
                                }
                            />
                            {errors.username && (
                                <p className="mt-1 text-xs text-red-200">{errors.username}</p>
                            )}
                        </div>

                        <div>
                            <input
                                type="password"
                                placeholder="Password"
                                className={`${inputClassName} ${
                                    errors.password ? "border-red-400/40" : ""
                                }`}
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({ ...formData, password: e.target.value })
                                }
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-200">{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <input
                                type="password"
                                placeholder="Confirm password"
                                className={`${inputClassName} ${
                                    errors.confirmPassword ? "border-red-400/40" : ""
                                }`}
                                value={formData.confirmPassword}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        confirmPassword: e.target.value,
                                    })
                                }
                            />
                            {errors.confirmPassword && (
                                <p className="mt-1 text-xs text-red-200">
                                    {errors.confirmPassword}
                                </p>
                            )}
                        </div>

                        <div>
                            <input
                                type="text"
                                placeholder="Company (optional)"
                                className={inputClassName}
                                value={formData.company}
                                onChange={(e) =>
                                    setFormData({ ...formData, company: e.target.value })
                                }
                            />
                        </div>

                        <div>
                            <input
                                type="text"
                                placeholder="Job title (optional)"
                                className={inputClassName}
                                value={formData.job_title}
                                onChange={(e) =>
                                    setFormData({ ...formData, job_title: e.target.value })
                                }
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full flex justify-center items-center py-3 px-4 rounded-lg border border-white/25 bg-white/15 text-white font-medium hover:bg-white/20 transition-colors ${
                                isLoading ? "opacity-70 cursor-not-allowed" : ""
                            }`}
                        >
                            {isLoading ? "Registering..." : "Register"}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-white/70">
                        Already have an account?{" "}
                        <Link
                            to="/"
                            className="font-medium text-white/90 hover:text-white transition-colors underline underline-offset-4"
                        >
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
