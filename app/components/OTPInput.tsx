// components/OTPInput.tsx
"use client"

import { useRef, useEffect, ChangeEvent, KeyboardEvent } from 'react';

interface OTPInputProps {
  value: string[]; // array ของ 6 หลัก เช่น ['', '', '', '', '', '']
  onChange: (value: string[]) => void;
  length?: number; // default 6
}

export default function OTPInput({ value, onChange, length = 6 }: OTPInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // เมื่อกดตัวเลข → ใส่ค่าแล้วขยับไปช่องถัดไป
  const handleChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const newValue = e.target.value.replace(/[^0-9]/g, ''); // รับเฉพาะตัวเลข
    if (newValue.length > 1) return; // ป้องกัน paste หลายหลัก

    const updatedValue = [...value];
    updatedValue[index] = newValue;

    onChange(updatedValue);

    // ขยับไปช่องถัดไปถ้ามีค่า
    if (newValue && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // เมื่อกด backspace ถ้าช่องว่าง → ขยับไปช่องก่อนหน้า
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Paste รหัสทั้งหมด (เช่น paste 123456 → แยกใส่แต่ละช่อง)
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, index: number) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (pasted.length > 0) {
      const newValue = [...value];
      for (let i = 0; i < pasted.length && index + i < length; i++) {
        newValue[index + i] = pasted[i];
      }
      onChange(newValue);

      // โฟกัสช่องสุดท้ายที่ใส่
      const nextFocus = Math.min(index + pasted.length, length - 1);
      inputRefs.current[nextFocus]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-3 my-6">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          type="text"
          maxLength={1}
          value={value[index] || ''}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={(e) => handlePaste(e, index)}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          className="w-12 h-14 text-center text-2xl font-bold bg-gray-700 text-white border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          autoComplete="one-time-code" // ช่วยให้ iOS แสดง keyboard แบบตัวเลข + auto-fill OTP
        />
      ))}
    </div>
  );
}