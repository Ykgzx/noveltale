// app/api/profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";

// ตั้งค่า Cloudinary ครั้งเดียว (ใช้ค่าจาก .env)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();

export async function PATCH(req: NextRequest) {
  try {
    const formData = await req.formData();

    const username = formData.get("username") as string | null;
    const email = formData.get("email") as string | null;
    const password = formData.get("password") as string | null;
    const profilePicture = formData.get("profilePicture") as File | null;

    // ดึง userId จาก header (ส่งมาจาก frontend)
    const userId = req.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อน" }, { status: 401 });
    }

    // ตรวจสอบว่ามีข้อมูลให้อัปเดตอย่างน้อย 1 ฟิลด์
    if (!username && !email && !password && !profilePicture) {
      return NextResponse.json({ error: "ไม่มีข้อมูลสำหรับอัปเดต" }, { status: 400 });
    }

    // ตรวจสอบซ้ำ username/email (ถ้ามีการส่งมา)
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
      const bytes = await profilePicture.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "profiles", // สร้าง folder ใน Cloudinary ชื่อ profiles
            public_id: `user_${userId}`, // ชื่อไฟล์ใช้ userId เพื่อแทนที่รูปเก่า
            overwrite: true, // แทนที่รูปเก่าถ้ามี
            resource_type: "image",
            transformation: [
              { width: 400, height: 400, crop: "fill" }, // ทำให้เป็นสี่เหลี่ยมจัตุรัส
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
      updateData.profilePicture = result.secure_url; // ได้ URL แบบ https://res.cloudinary.com/...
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

  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์" }, { status: 500 });
  } finally {
    // ปิดการเชื่อมต่อ Prisma (ดีสำหรับ production)
    await prisma.$disconnect();
  }
}