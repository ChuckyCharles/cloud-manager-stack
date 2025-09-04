import React from "react";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600">
            <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
                <p className="text-center text-gray-500 mb-4">
                    It takes a few seconds to open an account
                </p>
                <form className="space-y-4">        

                    {/* Email */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"t
                            placeholder="Enter your Email"
                            className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                    </div>             

                    {/* Password */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Enter Password <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            placeholder="Create a Password"
                            className="w-full p-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                    </div>

                    {/* Register Button */}
                    <button onClick={() => navigate('/payment')} className="w-full bg-indigo-500 text-white py-2 rounded-lg font-medium hover:bg-indigo-400 transition duration-300">
                        Register
                    </button>
                </form>

            
            </div>
        </div>
    );
};

export default Register;
