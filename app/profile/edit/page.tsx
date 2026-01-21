// app/profile/edit/page.tsx
'use client';

import Navbar from "../../components/Navbar";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EditProfilePage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  // โหลดข้อมูลผู้ใช้จาก localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUsername(user.username || '');
        setEmail(user.email || '');
      } catch (err) {
        console.error('Error parsing user data:', err);
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Validation ขั้นพื้นฐาน
    if (!username.trim() || !email.trim()) {
      setError("กรุณากรอกชื่อผู้ใช้และอีเมลให้ครบ");
      setLoading(false);
      return;
    }

    // ดึง userId จาก localStorage (ใช้เป็น authentication ชั่วคราว)
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      setError("ไม่พบข้อมูลผู้ใช้ กรุณาเข้าสู่ระบบใหม่");
      setLoading(false);
      router.push('/login');
      return;
    }

    const user = JSON.parse(storedUser);
    const userId = user.id;

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId, // ส่ง userId ไปให้ API ตรวจสอบ (ใน production เปลี่ยนเป็น JWT)
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          // ถ้าอยากให้เปลี่ยนรหัสผ่านได้ก็เพิ่ม field password ตรงนี้ได้เลย
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'อัปเดตโปรไฟล์ไม่สำเร็จ');
      }

      // อัปเดตข้อมูลใน localStorage ด้วยข้อมูลใหม่
      localStorage.setItem('user', JSON.stringify(data.user));

      setSuccess(true);
      // Redirect ไปหน้าโปรไฟล์หลังจากแสดง success 1.5 วินาที
      setTimeout(() => {
        router.push('/profile');
      }, 1500);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-900 text-white pt-32 px-4">
        <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-2xl shadow-2xl border border-gray-700">
          <h1 className="text-3xl font-bold mb-8 text-center">แก้ไขโปรไฟล์</h1>

          {/* แสดง error */}
          {error && (
            <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6 text-center">
              {error}
            </div>
          )}

          {/* แสดง success */}
          {success && (
            <div className="bg-green-900/50 border border-green-500 text-green-200 px-4 py-3 rounded-lg mb-6 text-center">
              อัปเดตโปรไฟล์สำเร็จ! กำลังเปลี่ยนไปหน้าโปรไฟล์...
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-300 mb-2">ชื่อผู้ใช้</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 rounded-lg bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">อีเมล</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 rounded-lg bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
            </button>
          </form>

          <button
            onClick={() => router.back()}
            className="mt-6 w-full bg-gray-700 hover:bg-gray-600 py-3 rounded-lg font-semibold transition"
          >
            ยกเลิก
          </button>
        </div>
      </div>
    </>
  );
}