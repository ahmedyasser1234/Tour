import Image from "next/image";
import Link from "next/link";

export default function SeaPage() {
  const activities = [
    { id: 7, name: "Luxury Yacht VIP Trip", duration: "Full Day", price: 150, img: "/sea.png", desc: "A private yacht experience on the Red Sea with gourmet lunch and snorkeling stops." },
    { id: 8, name: "Ras Mohammed Diving", duration: "8 hours", price: 65, img: "/sea.png", desc: "Explore the world-famous coral reefs of Ras Mohammed National Park." },
    { id: 9, name: "Parasailing Adventure", duration: "1 hour", price: 40, img: "/sea.png", desc: "Fly above the crystal clear waters and enjoy a bird's eye view of the coast." },
  ];

  return (
    <main className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-[#0B3D91] mb-4">Sea & Water Activities</h1>
        <p className="text-gray-600 mb-12 text-lg">Dive into the unparalleled beauty of the Red Sea.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {activities.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="relative h-64 w-full group">
                <Image src={a.img} alt={a.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#111111] mb-2">{a.name}</h2>
                  <p className="text-sm text-gray-500 mb-4">⏱️ {a.duration}</p>
                  <p className="text-gray-600 mb-6">{a.desc}</p>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <p className="text-3xl font-bold text-[#0B3D91]">${a.price}</p>
                  <Link href={`/book?service=${a.id}`} className="bg-[#C5A059] text-[#111111] px-6 py-2 rounded-xl font-bold hover:bg-[#b5952f] transition-colors">
                    Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
