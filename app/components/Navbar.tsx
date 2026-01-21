// components/Navbar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  username: string;
  email: string;
  profilePicture?: string; // เพิ่มฟิลด์นี้เพื่อรองรับรูปโปรไฟล์จริง
}

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  // โหลดข้อมูลผู้ใช้จาก localStorage เมื่อ component mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  // ฟังก์ชัน logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  return (
    <div className="w-full h-24 bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-between px-8 fixed top-0 z-50 shadow-lg">
      {/* Logo */}
      <div className="text-white text-2xl font-bold">
        <Link href="/">
          <img
            src="/farytail.png"
            alt="Farytail Logo"
            className="w-16 h-16 rounded-full object-cover hover:opacity-90 transition"
          />
        </Link>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-8 text-white">
        {user ? (
          // Login แล้ว: แสดงรูปโปรไฟล์จริง + ชื่อผู้ใช้ + Logout
          <div className="flex items-center gap-6">
            {/* ปุ่ม Logout */}
            <button
              onClick={handleLogout}
              className="px-6 py-2 rounded-md font-semibold transition transform hover:scale-105"
            >
              Logout
            </button>
            {/* ชื่อผู้ใช้ + รูปโปรไฟล์ (คลิกไปหน้าโปรไฟล์) */}
            <Link href="/profile" className="flex items-center gap-6 hover:opacity-90 transition">
              <span className="text-lg font-semibold hidden md:block">
                {user.username}
              </span>
              <img
                src={user.profilePicture || "/ng.png"} // ใช้รูปจริงจาก DB หรือ fallback เป็น default
                alt={`${user.username}'s profile`}
                className="w-16 h-16 rounded-full border-2 border-white object-cover shadow-md"
              />
            </Link>
          </div>
        ) : (
          // ยังไม่ได้ login: แสดง Login
          <Link
            href="/login"
            className="bg-white text-blue-600 hover:bg-gray-100 px-6 py-2 rounded-md font-semibold transition transform hover:scale-105"
          >
            Login
          </Link>
        )}
      </div>
    </div>
  );
}