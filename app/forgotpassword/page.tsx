// app/forgotpassword/page.tsx
'use client';

import { useState } from 'react';
import OTPInput from '../components/OTPInput';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [step, setStep] = useState<'email' | 'otp'>('email'); // ขั้นตอน: email → otp
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // ส่ง OTP ไปอีเมล
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถส่ง OTP ได้');
      }

      setSuccess('ส่งรหัส OTP ไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึง Junk/Spam)');
      setStep('otp');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ยืนยัน OTP + เปลี่ยนรหัสผ่าน
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const otpCode = otp.join('');

    if (otpCode.length !== 6) {
      setError('กรุณากรอกรหัส OTP ให้ครบ 6 หลัก');
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          otp: otpCode,
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ');
      }

      setSuccess('เปลี่ยนรหัสผ่านสำเร็จ! กำลังเปลี่ยนไปหน้าเข้าสู่ระบบ...');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white px-4">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md flex flex-col gap-6">
        <h1 className="text-3xl font-bold text-center text-white">ลืมรหัสผ่าน?</h1>

        {/* แสดง error */}
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-center">
            {error}
          </div>
        )}

        {/* แสดง success */}
        {success && (
          <div className="bg-green-900/50 border border-green-500 text-green-200 px-4 py-3 rounded-lg text-center">
            {success}
          </div>
        )}

        {/* ขั้นตอน 1: กรอกอีเมล */}
        {step === 'email' && (
          <form onSubmit={handleSendOTP} className="flex flex-col gap-6">
            <div>
              <label className="block text-gray-300 mb-2">อีเมลของคุณ</label>
              <input
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim())}
                className="w-full p-3 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                required
                autoComplete="email"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'กำลังส่ง OTP...' : 'ส่งรหัส OTP'}
            </button>
          </form>
        )}

        {/* ขั้นตอน 2: กรอก OTP + รหัสผ่านใหม่ */}
        {step === 'otp' && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-6">
            <div>
              <label className="block text-gray-300 mb-2">อีเมลของคุณ</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full p-3 rounded-md bg-gray-600 text-gray-400 border border-gray-600 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">รหัสผ่านใหม่</label>
              <input
                type="password"
                placeholder="อย่างน้อย 6 ตัวอักษร"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-3 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>

            <p className="text-center text-gray-400 text-sm">
              กรุณากรอกรหัส 6 หลักที่ส่งไปยังอีเมลของคุณ
            </p>

            <OTPInput value={otp} onChange={setOtp} />

            <button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'กำลังเปลี่ยนรหัสผ่าน...' : 'เปลี่ยนรหัสผ่าน'}
            </button>
          </form>
        )}

        {/* ลิงก์ไปหน้า Login / Sign Up */}
        <div className="flex justify-between text-sm text-gray-400">
          <Link href="/login" className="text-blue-400 hover:underline">
            กลับไปเข้าสู่ระบบ
          </Link>
          <Link href="/signup" className="text-blue-400 hover:underline">
            สมัครสมาชิก
          </Link>
        </div>
      </div>
    </div>
  );
}