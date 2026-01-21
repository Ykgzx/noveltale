// app/profile/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from "../components/Navbar";
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  username: string;
  email: string;
  profilePicture?: string;
  createdAt: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // โหลดข้อมูลผู้ใช้จาก localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser) as User;
        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  // ฟังก์ชัน logout
  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  // แปลงวันที่ให้อ่านง่าย
  const formatDate = (dateString: string) => {
    if (!dateString) return 'ไม่ระบุ';
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // ฟังก์ชันอัปโหลดรูปโปรไฟล์
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('profilePicture', file);

      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'x-user-id': user.id,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'อัปโหลดรูปไม่สำเร็จ');
      }

      // อัปเดต localStorage และ state
      const updatedUser = { ...user, profilePicture: data.user.profilePicture };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      alert('อัปโหลดรูปโปรไฟล์สำเร็จ!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ''; // reset input
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">กำลังโหลดข้อมูล...</div>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-900 text-white pt-26 pb-12 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Card โปรไฟล์หลัก */}
          <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-700">
            {/* Header กับรูปโปรไฟล์ */}
            <div className="relative h-48 bg-gradient-to-r from-blue-600 to-purple-600">
              <div className="absolute -bottom-16 left-8">
                <div className="relative">
                  <img
                    src={user.profilePicture || "/ng.png"}
                    alt="Profile"
                    className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover bg-gray-700"
                  />
                  {/* ปุ่มอัปโหลดรูป */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>

                  {/* Input file ซ่อน */}
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* ข้อมูลผู้ใช้ */}
            <div className="pt-20 px-8 pb-8">
              <h1 className="text-4xl font-bold mb-2">{user.username}</h1>
              <p className="text-gray-400 text-lg mb-6">{user.email}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-700 p-4 rounded-xl">
                  <p className="text-gray-400 text-sm">สมัครเมื่อ</p>
                  <p className="text-xl font-semibold">{formatDate(user.createdAt)}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded-xl">
                  <p className="text-gray-400 text-sm">สถานะ</p>
                  <p className="text-xl font-semibold text-green-400">สมาชิกปกติ</p>
                </div>
              </div>

              {/* ปุ่มต่าง ๆ */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/profile/edit" className="flex-1">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition transform hover:scale-105">
                    แก้ไขโปรไฟล์
                  </button>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-lg font-semibold transition"
                >
                  ออกจากระบบ
                </button>
              </div>
            </div>
          </div>

          {/* ส่วนเพิ่มเติม */}
          <div className="mt-10 bg-gray-800 rounded-2xl p-8 shadow-xl border border-gray-700">
            <h2 className="text-2xl font-bold mb-6">การ์ตูนที่อ่านล่าสุด</h2>
            <p className="text-gray-400">ยังไม่มีข้อมูลการอ่านการ์ตูน</p>
          </div>
        </div>
      </div>
    </>
  );
}