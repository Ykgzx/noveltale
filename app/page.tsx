'use client';

import { useState, useEffect } from 'react';
import Navbar from "./components/Navbar";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

interface Book {
  id: string;
  title: string;
  category: string;
  status: string;
  coverImage?: string;
  createdAt: string;
}

export default function Home() {
  const [trendingBooks, setTrendingBooks] = useState<Book[]>([]);
  const [latestBooks, setLatestBooks] = useState<Book[]>([]);
  const [lastReadBooks, setLastReadBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ดึงข้อมูลหนังสือทั้งหมดเมื่อโหลดหน้า
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await fetch('/api/books');
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'ไม่สามารถดึงข้อมูลหนังสือได้');
        }

        const books: Book[] = data.books || [];

        // Trending: สมมติเรียงตาม createdAt ล่าสุด + status available (12 เล่ม)
        setTrendingBooks(
          books
            .filter(b => b.status === 'available')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 12)
        );

        // Latest Updates: เรียงตาม createdAt ล่าสุด (12 เล่ม)
        setLatestBooks(
          books
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 12)
        );

        // Last Read: สมมติดึงล่าสุด 6 เล่ม (หรือจะปรับเป็นจาก user history ในอนาคต)
        setLastReadBooks(books.slice(0, 6));
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // ฟังก์ชันแปลงเวลา relative (เช่น "2 ชม. ที่ผ่านมา")
  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins} นาที ที่ผ่านมา`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} ชม. ที่ผ่านมา`;
    return `${Math.floor(diffMins / 1440)} วัน ที่ผ่านมา`;
  };

  // Banner (ยัง hardcode ไว้ ถ้าอยากดึงจาก DB บอกมาได้เลย)
  const banners = [
    {
      id: 1,
      title: "The Omniscient Reader's Viewpoint",
      description: "ตอนล่าสุดอัปเดตแล้ว อย่าพลาด!",
      image: "/OmniscientReader.png",
      buttonText: "อ่านเลย",
      link: "/manga/omniscient-reader",
    },
    {
      id: 2,
      title: "Solo Leveling",
      description: "การผจญภัยครั้งใหม่ของ Sung Jin-Woo",
      image: "/sololeveling.jpg",
      buttonText: "เริ่มอ่าน",
      link: "/manga/solo-leveling",
    },
    {
      id: 3,
      title: "Mercenary Enrollment",
      description: "ตอนใหม่มาแรงทุกสัปดาห์!",
      image: "/mercenaryenrollment.jpg",
      buttonText: "ดูตอนล่าสุด",
      link: "/manga/mercenary-enrollment",
    },
  ];

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-900 text-white pt-16 md:pt-24">
        {/* Hero Banner */}
        <section className="relative h-[450px] md:h-[550px] lg:h-[650px] overflow-hidden">
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            spaceBetween={0}
            slidesPerView={1}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation={true}
            loop={true}
            className="h-full"
          >
            {banners.map((banner) => (
              <SwiperSlide key={banner.id}>
                <div className="relative h-full w-full">
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${banner.image})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="text-center px-6 max-w-4xl">
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 drop-shadow-lg">
                        {banner.title}
                      </h1>
                      <p className="text-lg md:text-xl lg:text-2xl mb-8 drop-shadow-md">
                        {banner.description}
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <a
                          href={banner.link}
                          className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-full font-semibold text-lg transition transform hover:scale-105"
                        >
                          {banner.buttonText}
                        </a>
                        <div className="w-full max-w-md sm:max-w-xl">
                          <input
                            type="text"
                            placeholder="ค้นหาการ์ตูน... (เช่น One Piece, Solo Leveling)"
                            className="w-full px-6 py-4 rounded-full bg-gray-900/70 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        {/* Genres */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">แนวการ์ตูนยอดนิยม</h2>
          <div className="flex flex-wrap gap-3">
            {["Action", "Romance", "Fantasy", "Horror", "Comedy", "Adventure", "Drama", "Sci-Fi", "Slice of Life", "Isekai"].map((genre) => (
              <button
                key={genre}
                className="px-5 py-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"
              >
                {genre}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="text-center text-red-400 py-8">{error}</div>
        )}

        {/* Last Read */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">Last Read</h2>
          {loading ? (
            <div className="text-center text-gray-400">กำลังโหลด...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {lastReadBooks.map((book) => (
                <div key={book.id} className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition">
                  <div className="aspect-[3/4] bg-gray-700 relative">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Cover</div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold truncate">{book.title}</h3>
                    <p className="text-sm text-gray-400">Chapter 1</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Trending */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">Trending การ์ตูน</h2>
          {loading ? (
            <div className="text-center text-gray-400">กำลังโหลด...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {trendingBooks.map((book) => (
                <div key={book.id} className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition">
                  <div className="aspect-[3/4] bg-gray-700 relative">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Cover</div>
                    )}
                    <span className="absolute top-2 left-2 bg-red-600 text-xs px-2 py-1 rounded">
                      Hot
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold truncate">{book.title}</h3>
                    <p className="text-sm text-gray-400">{book.category}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Latest Updates */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">อัปเดตใหม่ล่าสุด</h2>
          {loading ? (
            <div className="text-center text-gray-400">กำลังโหลด...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {latestBooks.map((book) => (
                <div key={book.id} className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition">
                  <div className="aspect-[3/4] bg-gray-700 relative">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">No Cover</div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold truncate">{book.title}</h3>
                    <p className="text-sm text-green-400">
                      Chapter 1 • {getRelativeTime(book.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}