// app/page.tsx
'use client';

import Navbar from "./components/Navbar";
// สมมติว่ามี Carousel component หรือใช้ library เช่น swiper/react
// import Carousel from "./components/Carousel";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

// นำเข้า CSS ของ Swiper (สำคัญมาก!)
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export default function Home() {

  const banners = [
    {
      id: 1,
      title: "The Omniscient Reader's Viewpoint",
      description: "ตอนล่าสุดอัปเดตแล้ว อย่าพลาด!",
      image: "/OmniscientReader.png",
      buttonText: "อ่านเลย",
      link: "/manga/one-piece",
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
      link: "/manga/jujutsu-kaisen",
    },
    // เพิ่มได้ตามต้องการ
  ];

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-900 text-white pt-16 md:pt-24">
        {/* Hero Banner - Swiper Slider */}
        <section className="relative h-[450px] md:h-[550px] lg:h-[650px] overflow-hidden">
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            spaceBetween={0}
            slidesPerView={1}
            autoplay={{
              delay: 5000, // เปลี่ยนสไลด์ทุก 5 วินาที
              disableOnInteraction: false,
            }}
            pagination={{ clickable: true }}
            navigation={true}
            loop={true}
            className="h-full"
          >
            {banners.map((banner) => (
              <SwiperSlide key={banner.id}>
                <div className="relative h-full w-full">
                  {/* ภาพพื้นหลัง */}
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${banner.image})` }}
                  />

                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

                  {/* ข้อความตรงกลาง */}
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="text-center px-6 max-w-4xl">
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 drop-shadow-lg">
                        {banner.title}
                      </h1>
                      <p className="text-lg md:text-xl lg:text-2xl mb-8 drop-shadow-md">
                        {banner.description}
                      </p>

                      {/* ปุ่ม + Search Bar */}
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <a
                          href={banner.link}
                          className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-full font-semibold text-lg transition transform hover:scale-105"
                        >
                          {banner.buttonText}
                        </a>

                        {/* Search Bar ข้าง ๆ ปุ่ม (optional) */}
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

        {/* Genres / Categories */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">แนวการ์ตูนยอดนิยม</h2>
          <div className="flex flex-wrap gap-3">
            {[
              "Action", "Romance", "Fantasy", "Horror", "Comedy",
              "Adventure", "Drama", "Sci-Fi", "Slice of Life", "Isekai"
            ].map((genre) => (
              <button
                key={genre}
                className="px-5 py-2 bg-gray-800 rounded-full hover:bg-gray-700 transition"
              >
                {genre}
              </button>
            ))}
          </div>
        </section>

        {/* Last Read - ส่วนที่คุณมี */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">Last Read</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition">
                <div className="aspect-[3/4] bg-gray-700" /> {/* Placeholder รูปปกการ์ตูน */}
                <div className="p-3">
                  <h3 className="font-semibold truncate">The Omniscient Reader's Viewpoint #{i + 1000}</h3>
                  <p className="text-sm text-gray-400">Chapter {i + 1}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Popular / Trending */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">Trending การ์ตูน</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition">
                <div className="aspect-[3/4] bg-gray-700 relative">
                  <span className="absolute top-2 left-2 bg-red-600 text-xs px-2 py-1 rounded">
                    Hot
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold truncate">Solo Leveling</h3>
                  <p className="text-sm text-gray-400">Chapter 250+</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Latest Updates */}
        <section className="py-8 px-4 md:px-8">
          <h2 className="text-2xl font-bold mb-6">อัปเดตใหม่ล่าสุด</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition">
                <div className="aspect-[3/4] bg-gray-700" />
                <div className="p-3">
                  <h3 className="font-semibold truncate">Mercenary Enrollment</h3>
                  <p className="text-sm text-green-400">Chapter {i + 1} • 2 ชม. ที่ผ่านมา</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}