// app/login/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState(""); // email หรือ username
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "เข้าสู่ระบบไม่สำเร็จ");
      }

      setSuccess(true);

      // เก็บข้อมูลผู้ใช้ครบทุกฟิลด์ลง localStorage (รวม profilePicture ด้วย)
      localStorage.setItem("user", JSON.stringify(data.user));

      // redirect ไปหน้าแรกหรือ dashboard หลังแสดง success
      setTimeout(() => {
        window.location.href = "/"; // หรือใช้ router.push('/') ถ้าใช้ next/navigation
      }, 1500); // หน่วงเวลาให้เห็นข้อความ success ก่อน
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md flex flex-col gap-6">
        <h1 className="text-3xl font-bold text-center text-white">Login</h1>

        {/* แสดง error */}
        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg text-center">
            {error}
          </div>
        )}

        {/* แสดง success */}
        {success && (
          <div className="bg-green-900/50 border border-green-500 text-green-200 px-4 py-3 rounded-lg text-center">
            เข้าสู่ระบบสำเร็จ! กำลังเปลี่ยนไปหน้าแรก...
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <input
              type="text"
              placeholder="Email หรือ Username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value.trim())}
              className="w-full p-3 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              required
              autoComplete="username email"
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-md transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "Login"}
          </button>
        </form>

        <div className="flex justify-between text-sm text-gray-400">
          <Link href="/forgotpassword" className="text-blue-400 hover:underline">
            Forgot Password?
          </Link>
          <div className="flex gap-2">
            <p>Don't have an account?</p>
            <Link href="/signup" className="text-blue-400 hover:underline">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}