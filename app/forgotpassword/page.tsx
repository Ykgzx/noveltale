'use client';

import { useState } from 'react';
import OTPInput from '../components/OTPInput';

export default function ForgotPasswordPage() {

    const [otp, setOtp] = useState<string[]>(Array(6).fill(''));

    const handleSubmit = () => {
    const code = otp.join('');
    console.log('Submitted OTP:', code);
    // ส่ง code ไป verify ที่ backend
  };

    return (
        <>
            <div className="min-h-screen flex justify-center items-center bg-gray-900 text-white">
                <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-96 flex flex-col gap-6">
                    <label htmlFor="" className="text-2xl font-bold flex justify-center items-center">Forgot Your Password?</label>
                    <form action="" className="flex flex-col gap-6">
                        <input  type="email" 
                                placeholder="Email" 
                                className="w-full p-3 rounded-md bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                        />
                        <input  type="password" 
                                placeholder="Enter Your New Password" 
                                className="w-full p-3 rounded-md bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                        />
                        <p className="text-center text-gray-400">
                            กรุณากรอกรหัส 6 หลักที่ส่งไปยังอีเมลของคุณ
                        </p>
                        <OTPInput value={otp} onChange={setOtp} />
                        <button
                            onClick={handleSubmit}
                            disabled={otp.join('').length !== 6}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            Change Password
                        </button>
                    </form>
                    <div className="flex justify-between">
                        <a href="/login" className="text-blue-400 hover:underline">Login</a>
                        <a href="/signup" className="text-blue-400 hover:underline ml-4">Sign Up</a>
                    </div>
                </div>
            </div>
        </>
    )
}