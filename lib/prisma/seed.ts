// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const books = [
    {
    "title": "One Piece Vol. 108",
    "category": "Shonen, Adventure",
    "status": "available",
    "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/onepiece_vol108.jpg",
    "createdAt": "2025-12-01T10:00:00.000Z"
    },
    {
        "title": "Solo Leveling Vol. 5",
        "category": "Action, Fantasy",
        "status": "borrowed",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/sololeveling_vol5.jpg",
        "createdAt": "2025-12-05T14:30:00.000Z"
    },
    {
        "title": "Jujutsu Kaisen Vol. 25",
        "category": "Shonen, Supernatural",
        "status": "available",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/jjk_vol25.jpg",
        "createdAt": "2025-12-10T09:15:00.000Z"
    },
    {
        "title": "Chainsaw Man Vol. 12",
        "category": "Action, Horror",
        "status": "maintenance",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/chainsawman_vol12.jpg",
        "createdAt": "2025-12-15T18:45:00.000Z"
    },
    {
        "title": "Spy x Family Vol. 10",
        "category": "Comedy, Action",
        "status": "available",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/spyxfamily_vol10.jpg",
        "createdAt": "2025-12-18T11:20:00.000Z"
    },
    {
        "title": "The Beginning After The End Vol. 9",
        "category": "Fantasy, Isekai",
        "status": "available",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/tbate_vol9.jpg",
        "createdAt": "2025-12-20T16:00:00.000Z"
    },
    {
        "title": "Omniscient Reader's Viewpoint Vol. 7",
        "category": "Action, Fantasy",
        "status": "borrowed",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/omniscient_vol7.jpg",
        "createdAt": "2025-12-22T08:30:00.000Z"
    },
    {
        "title": "Tower of God Season 3 Vol. 1",
        "category": "Fantasy, Adventure",
        "status": "available",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/tog_s3_vol1.jpg",
        "createdAt": "2025-12-25T13:45:00.000Z"
    },
    {
        "title": "My Hero Academia Vol. 40",
        "category": "Shonen, Superhero",
        "status": "available",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/mha_vol40.jpg",
        "createdAt": "2025-12-28T17:10:00.000Z"
    },
    {
        "title": "Blue Lock Vol. 25",
        "category": "Sports, Shonen",
        "status": "maintenance",
        "coverImage": "https://res.cloudinary.com/your-cloud-name/image/upload/v1234567890/books-covers/bluelock_vol25.jpg",
        "createdAt": "2025-12-30T20:00:00.000Z"
    }
  ];

  for (const book of books) {
    // ตรวจสอบว่ามีหนังสือชื่อนี้อยู่แล้วหรือไม่
    const existing = await prisma.book.findFirst({
      where: { title: book.title },
    });

    if (!existing) {
      await prisma.book.create({
        data: book,
      });
      console.log(`Created: ${book.title}`);
    } else {
      console.log(`Already exists: ${book.title} (skipped)`);
    }
  }

  console.log('Seed books completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });