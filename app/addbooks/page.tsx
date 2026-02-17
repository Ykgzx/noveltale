'use client';

import { useState, useEffect } from 'react';
import Navbar from "../components/Navbar";

interface Book {
  id: string;
  title: string;
  category: string;
  status: string;
  coverImage?: string;
  createdAt: string;
}

export default function AddbooksPage() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('available');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [bookFile, setBookFile] = useState<File | null>(null); // ไฟล์หนังสือ
  const [bookFileName, setBookFileName] = useState<string>(''); // ชื่อไฟล์เพื่อแสดง
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // ดึงรายการหนังสือทั้งหมดเมื่อโหลดหน้า
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/books');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถดึงรายการหนังสือได้');
      }

      setBooks(data.books || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // อัปโหลดรูปปก + preview
  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // อัปโหลดไฟล์หนังสือ + แสดงชื่อไฟล์
  const handleBookFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBookFile(file);
      setBookFileName(file.name);
    }
  };

  // ส่งข้อมูลไป API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitLoading(true);

    if (!title.trim() || !category.trim()) {
      setError('กรุณากรอกชื่อหนังสือและหมวดหมู่ให้ครบ');
      setSubmitLoading(false);
      return;
    }

    if (!bookFile) {
      setError('กรุณาอัปโหลดไฟล์หนังสือด้วย');
      setSubmitLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category.trim());
      formData.append('status', status);

      if (coverFile) {
        formData.append('coverImage', coverFile);
      }

      // อัปโหลดไฟล์หนังสือ
      formData.append('bookFile', bookFile);

      // ดึง userId จาก localStorage (ถ้ามีระบบ login)
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;
      const userId = user?.id;

      const res = await fetch('/api/books', {
        method: 'POST',
        headers: userId ? { 'x-user-id': userId } : undefined,
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เพิ่มหนังสือไม่สำเร็จ');
      }

      setSuccess('เพิ่มหนังสือสำเร็จ!');
      
      // รีเซ็ตฟอร์ม
      setTitle('');
      setCategory('');
      setStatus('available');
      setImagePreview(null);
      setCoverFile(null);
      setBookFile(null);
      setBookFileName('');

      // รีเฟรชรายการ
      fetchBooks();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white pt-28 pb-12 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          {/* หัวข้อ */}
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            เพิ่มหนังสือเล่มใหม่
          </h1>

          {/* แสดง error / success */}
          {error && (
            <div className="bg-red-900/50 border border-red-500 text-red-200 px-6 py-4 rounded-xl mb-8 text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-900/50 border border-green-500 text-green-200 px-6 py-4 rounded-xl mb-8 text-center animate-pulse">
              {success}
            </div>
          )}

          {/* Form เพิ่มหนังสือ */}
          <div className="bg-gray-800/80 backdrop-blur-md p-8 md:p-10 rounded-2xl shadow-2xl border border-gray-700 mb-16">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-gray-300 font-medium mb-2">ชื่อหนังสือ</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="เช่น One Piece Vol. 108"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-300 font-medium mb-2">หมวดหมู่</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="เช่น Shonen, Romance, Fantasy"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-2">สถานะ</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                >
                  <option value="available">มีให้ยืม</option>
                  <option value="borrowed">ถูกยืมไปแล้ว</option>
                  <option value="maintenance">ซ่อมบำรุง</option>
                </select>
              </div>

              {/* อัปโหลดรูปปก + ไฟล์หนังสือ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* รูปปก */}
                <div>
                  <label className="block text-gray-300 font-medium mb-2">รูปปกหนังสือ</label>
                  <div className="flex flex-col gap-4">
                    <div className="w-full h-56 bg-gray-700 rounded-lg overflow-hidden border-2 border-dashed border-gray-600 flex items-center justify-center mx-auto md:mx-0">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-gray-400 text-center text-sm px-2">ยังไม่มีรูป</span>
                      )}
                    </div>

                    <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-medium transition text-center">
                      เลือกรูปปก
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-sm text-gray-400 text-center">ขนาดแนะนำ 400x600 px (JPG/PNG)</p>
                  </div>
                </div>

                {/* ไฟล์หนังสือ */}
                <div>
                  <label className="block text-gray-300 font-medium mb-2">ไฟล์หนังสือ</label>
                  <div className="flex flex-col gap-4">
                    <div className="w-full h-56 bg-gray-700 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center px-4 text-center">
                      {bookFileName ? (
                        <span className="text-green-400 truncate">{bookFileName}</span>
                      ) : (
                        <span className="text-gray-400">ยังไม่มีไฟล์ (PDF, EPUB)</span>
                      )}
                    </div>

                    <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-medium transition text-center">
                      เลือกไฟล์หนังสือ
                      <input
                        type="file"
                        accept=".pdf,.epub"
                        onChange={handleBookFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-sm text-gray-400 text-center">รองรับ PDF, EPUB (ขนาดไม่เกิน 50MB)</p>
                  </div>
                </div>
              </div>

              {/* ปุ่มส่ง */}
              <button
                type="submit"
                disabled={submitLoading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-bold text-lg transition transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    กำลังเพิ่ม...
                  </>
                ) : (
                  'เพิ่มหนังสือ'
                )}
              </button>
            </form>
          </div>

          {/* รายการหนังสือทั้งหมด */}
          <div className="bg-gray-800/80 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-gray-700">
            <h2 className="text-3xl font-bold text-center mb-10 bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">
              หนังสือทั้งหมด
            </h2>

            {loading ? (
              <div className="text-center py-10">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-400">กำลังโหลดรายการหนังสือ...</p>
              </div>
            ) : error ? (
              <p className="text-center text-red-400 text-lg">{error}</p>
            ) : books.length === 0 ? (
              <p className="text-center text-gray-400 text-lg">ยังไม่มีหนังสือในระบบ</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="bg-gray-700/50 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition transform hover:scale-[1.03] border border-gray-600"
                  >
                    <div className="h-64 bg-gray-600 flex items-center justify-center">
                      {book.coverImage ? (
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder-book.jpg';
                          }}
                        />
                      ) : (
                        <span className="text-gray-400">ไม่มีรูปปก</span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-1 truncate">{book.title}</h3>
                      <p className="text-sm text-gray-400">{book.category}</p>
                      <p className={`text-sm mt-2 font-medium ${
                        book.status === 'available' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {book.status === 'available' ? 'มีให้ยืม' : 
                         book.status === 'borrowed' ? 'ถูกยืม' : 'ซ่อมบำรุง'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}