// app/api/books/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";

// ตั้งค่า Cloudinary จาก .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const title = formData.get("title") as string;
    const category = formData.get("category") as string;
    const status = formData.get("status") as string || "available";
    const coverImage = formData.get("coverImage") as File | null;
    const bookFile = formData.get("bookFile") as File | null;

    // ตรวจสอบข้อมูลที่จำเป็น
    if (!title?.trim() || !category?.trim()) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อหนังสือและหมวดหมู่ให้ครบ" },
        { status: 400 }
      );
    }

    if (!bookFile || !(bookFile instanceof File) || bookFile.size === 0) {
      return NextResponse.json(
        { error: "กรุณาอัปโหลดไฟล์หนังสือด้วย (PDF หรือ EPUB)" },
        { status: 400 }
      );
    }

    // ดึง userId จาก header (สำหรับตรวจสอบสิทธิ์ ถ้ามีระบบ login)
    const userId = req.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 });
    }

    let coverImageUrl: string | undefined;
    let bookFileUrl: string | undefined;

    // 1. อัปโหลดรูปปก (ถ้ามี)
    if (coverImage && coverImage instanceof File && coverImage.size > 0) {
      const bytes = await coverImage.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: "books-covers",
            public_id: `cover_${Date.now()}`,
            resource_type: "image",
            transformation: [
              { width: 400, height: 600, crop: "fill" },
              { quality: "auto" },
              { fetch_format: "auto" },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });

      const result = uploadResult as any;
      coverImageUrl = result.secure_url;
    }

    // 2. อัปโหลดไฟล์หนังสือ (จำเป็น) - ใช้ resource_type: "raw" สำหรับ PDF/EPUB
    {
      const bytes = await bookFile.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            folder: "books-files",
            public_id: `file_${Date.now()}`,
            resource_type: "raw", // สำคัญ! สำหรับไฟล์ที่ไม่ใช่รูป/วิดีโอ
            use_filename: true,
            overwrite: true,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });

      const result = uploadResult as any;
      bookFileUrl = result.secure_url;
    }

    // บันทึกข้อมูลหนังสือลงฐานข้อมูล
    const newBook = await prisma.book.create({
      data: {
        title: title.trim(),
        category: category.trim(),
        status,
        coverImage: coverImageUrl,
        bookFileUrl, // เก็บ URL ไฟล์หนังสือ
        // ถ้ามีเชื่อม userId → userId: userId
      },
    });

    return NextResponse.json(
      {
        message: "เพิ่มหนังสือสำเร็จ",
        book: newBook,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Add book error:", error.message || error);
    return NextResponse.json(
      { error: error.message || "เกิดข้อผิดพลาดในการเพิ่มหนังสือ" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET() {
  try {
    const books = await prisma.book.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        category: true,
        status: true,
        coverImage: true,
        createdAt: true,
        // ถ้ามี bookFileUrl ก็ select ด้วย
        bookFileUrl: true,
      },
    });
    return NextResponse.json({ books });
  } catch (error) {
    console.error("Get books error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูล" }, { status: 500 });
  }
}