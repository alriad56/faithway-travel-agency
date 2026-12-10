
import { connectDB, getDB, closeDB } from "./config/db.js";

const destination = [
  {
    id: 1,
    name: "Cox's Bazar",
    country: "Bangladesh",
    category: "Beach",
    image: "https://images.unsplash.com/photo-1790359466041-88303f0cb1d3?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Home to the world's longest natural sea beach, stretching over 120 km along the Bay of Bengal. Perfect for sunsets, surfing and seafood.",
    shortDesc: "World's longest natural sea beach"
  },
  {
    id: 2,
    name: "Sajek Valley",
    country: "Bangladesh",
    category: "Mountain",
    image: "https://images.unsplash.com/photo-1658383895221-173f07c6a9d0?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Often called the Queen of Hills, Sajek Valley offers breathtaking cloud-kissed mountain views, indigenous culture and serene landscapes.",
    shortDesc: "Queen of the Hills with cloud views"
  },
  {
    id: 3,
    name: "Sylhet",
    country: "Bangladesh",
    category: "Mountain",
    image: "https://images.unsplash.com/photo-1634962546038-b7eddb268dd7?q=80&w=1152&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Famous for lush tea gardens, rolling hills, waterfalls and the spiritual shrine of Hazrat Shah Jalal. A green paradise in northeast Bangladesh.",
    shortDesc: "Tea gardens and cascading waterfalls"
  },
  {
    id: 4,
    name: "Bandarban",
    country: "Bangladesh",
    category: "Mountain",
    image: "https://images.unsplash.com/photo-1717418878623-50e09d80afcd?q=80&w=1335&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "A district of hills, waterfalls and indigenous communities. Ideal for trekking, river rafting and experiencing authentic tribal culture.",
    shortDesc: "Hills, waterfalls and tribal culture"
  },
  {
    id: 5,
    name: "Sundarbans",
    country: "Bangladesh",
    category: "Historical",
    image: "https://images.unsplash.com/photo-1607441078533-77ba814b1e5d?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "The world's largest mangrove forest and a UNESCO World Heritage Site. Home to the Royal Bengal Tiger and unique biodiversity.",
    shortDesc: "Largest mangrove forest & Royal Bengal Tiger"
  },
  {
    id: 6,
    name: "Kuakata",
    country: "Bangladesh",
    category: "Beach",
    image: "https://images.unsplash.com/photo-1710411592496-e9ee76b47806?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    description: "Tropical paradise with crystal-clear waters, overwater villas and vibrant coral reefs. Perfect for honeymoons and luxury escapes.",
    shortDesc: "Crystal waters and overwater villas"
  }
];

const sendDestination = async () => {
  try {
    await connectDB();

    const collection = getDB().collection("destinations");

    const count = await collection.countDocuments();

    if (count > 0) {
      console.log("Destinations already exist. Skipping insertion.");
      return;
    }

    const result = await collection.insertMany(destination);

    console.log(`${result.insertedCount} destinations inserted successfully!`);

  } catch (error) {
    console.error("Sending failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
};

sendDestination();
