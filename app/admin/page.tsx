'use client';

import Navbar from "../components/Navbar";
import Link from "next/link";

export default function AdminPage() {
    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gray-900 text-white pt-16 md:pt-24">
                <h1>admin page</h1>
                <div className="bg-sky-700 w-64 h-12 rounded-md flex justify-center items-center text-lg font-bold">
                    <Link href="/addbooks">
                        Go to add books page
                    </Link>
                </div>
            </div>
        </>
    )
}