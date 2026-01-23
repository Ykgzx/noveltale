// app/api/profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";

// ตรวจสอบ env ก่อนตั้งค่า Cloudinary
if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  console.error("Cloudinary credentials missing in .env file!");
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();

export async function PATCH(req: NextRequest) {
  try {
    // ตรวจสอบ Content-Type เพื่อเลือกวิธีอ่านข้อมูล
    const contentType = req.headers.get("content-type") || "";

    let username: string | null = null;
    let email: string | null = null;
    let password: string | null = null;
    let profilePicture: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      // กรณีอัปโหลดไฟล์ (ใช้ formData)
      const formData = await req.formData();
      username = formData.get("username") as string | null;
      email = formData.get("email") as string | null;
      password = formData.get("password") as string | null;
      profilePicture = formData.get("profilePicture") as File | null;
    } else if (contentType.includes("application/json")) {
      // กรณีอัปเดตข้อมูลปกติ (ไม่มีไฟล์) ใช้ JSON
      const body = await req.json();
      username = body.username || null;
      email = body.email || null;
      password = body.password || null;
    } else {
      return NextResponse.json(
        { error: "Content-Type ไม่ถูกต้อง (ต้องเป็น multipart/form-data หรือ application/json)" },
        { status: 415 }
      );
    }

    const userId = req.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 });
    }

    // ตรวจสอบว่ามีข้อมูลให้อัปเดตอย่างน้อย 1 ฟิลด์
    if (!username && !email && !password && !profilePicture) {
      return NextResponse.json({ error: "ไม่มีข้อมูลสำหรับอัปเดต" }, { status: 400 });
    }

    // ตรวจสอบซ้ำ username/email
    if (username || email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            username ? { username: { equals: username, mode: "insensitive" } } : {},
            email ? { email: { equals: email, mode: "insensitive" } } : {},
          ],
          NOT: { id: userId },
        },
      });

      if (existingUser) {
        if (username && existingUser.username?.toLowerCase() === username.toLowerCase()) {
          return NextResponse.json({ error: "ชื่อผู้ใช้นี้ถูกใช้ไปแล้ว" }, { status: 409 });
        }
        if (email && existingUser.email?.toLowerCase() === email.toLowerCase()) {
          return NextResponse.json({ error: "อีเมลนี้ถูกใช้ไปแล้ว" }, { status: 409 });
        }
      }
    }

    const updateData: any = {};

    if (username) updateData.username = username.trim();
    if (email) updateData.email = email.trim();
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    // จัดการอัปโหลดรูปโปรไฟล์ไป Cloudinary
    if (profilePicture && profilePicture instanceof File && profilePicture.size > 0) {
      if (!process.env.CLOUDINARY_CLOUD_NAME) {
        throw new Error("Cloudinary credentials not configured");
      }

      const bytes = await profilePicture.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "profiles",
            public_id: `user_${userId}`,
            overwrite: true,
            resource_type: "image",
            transformation: [
              { width: 400, height: 400, crop: "fill" },
              { quality: "auto" },
              { fetch_format: "auto" },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(buffer);
      });

      const result = uploadResult as any;
      updateData.profilePicture = result.secure_url;
    }

    // อัปเดตข้อมูลใน Prisma
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        profilePicture: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: "อัปเดตโปรไฟล์สำเร็จ",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Update profile error:", error.message || error);
    return NextResponse.json(
      {
        error:
          error.message ||
          "เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์ (ตรวจสอบ console server เพื่อดูรายละเอียด)",
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}