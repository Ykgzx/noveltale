// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

// ฟังก์ชันสร้าง OTP 6 หลัก
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "กรุณากรอกอีเมล" }, { status: 400 });
    }

    // ค้นหาผู้ใช้
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ error: "ไม่พบอีเมลนี้ในระบบ" }, { status: 404 });
    }

    // สร้าง OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // หมดอายุ 10 นาที

    // บันทึก OTP ในฐานข้อมูล (สมมติมีฟิลด์ otp และ otpExpires ใน model User)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        otp,
        otpExpires,
      },
    });

    // TODO: ส่งอีเมลจริง (ใช้ Nodemailer, Resend, SendGrid ฯลฯ)
    // ตัวอย่างข้อความอีเมล (สมมติใช้ console.log ก่อน)
    console.log(`ส่ง OTP ไป ${email}: ${otp}`);

    // ใน production ให้ใช้ library ส่งอีเมลจริง เช่น:
    // await sendEmail(email, "รหัส OTP สำหรับรีเซ็ตรหัสผ่าน", `รหัส OTP ของคุณคือ: ${otp} (หมดอายุใน 10 นาที)`);

    return NextResponse.json({
      message: "ส่งรหัส OTP ไปยังอีเมลของคุณแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึง Junk/Spam)",
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด กรุณาลองใหม่" }, { status: 500 });
  }
}