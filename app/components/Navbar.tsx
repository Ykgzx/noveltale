// components/Navbar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  username: string;
  email: string;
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
    router.push("/login"); // หรือ redirect ไปหน้าแรกก็ได้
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
          // Login แล้ว: แสดงชื่อผู้ใช้ + Logout
          <div className="flex items-center gap-6">
            <button
              onClick={handleLogout}
              className=" px-6 py-2 rounded-md font-semibold transition transform hover:scale-105" 
            >
              Logout
            </button>
            <div className="flex items-center gap-6">
              <span className="text-lg font-semibold">{user.username}</span>
              <img
                src="/ng.png" // เปลี่ยนเป็นรูปโปรไฟล์จริงของผู้ใช้ในอนาคตได้
                alt="Profile"
                className="w-12 h-12 rounded-full border-2 border-white object-cover"
              />
            </div>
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