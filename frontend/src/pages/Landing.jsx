export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* HERO SECTION */}
      <section className="relative h-[60vh] flex items-center justify-center bg-gradient-to-r from-purple-700 to-indigo-800">
        <div className="text-center">
          <h1 className="text-5xl font-extrabold mb-4">
            Play • Compete • Win 💰
          </h1>
          <p className="text-xl text-gray-200 max-w-2xl mx-auto">
            Join tournaments for FIFA, BGMI, Free Fire, Valorant & more.  
            Battle players & win real rewards!
          </p>

          <button className="mt-6 px-8 py-3 bg-yellow-400 text-black rounded-lg font-bold hover:bg-yellow-300 transition">
            Join Now
          </button>
        </div>
      </section>

      {/* POPULAR GAMES */}
      <section className="py-12 px-6 md:px-16">
        <h2 className="text-4xl font-bold mb-8 text-center">
          Popular Games
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {/* FIFA */}
          <div className="bg-gray-900 rounded-xl shadow-lg overflow-hidden hover:scale-105 transition cursor-pointer">
            <img
              src="https://wallpapercave.com/wp/wp8729980.jpg"
              className="h-52 w-full object-cover"
              alt="FIFA"
            />
            <div className="p-5">
              <h3 className="text-2xl font-bold">FIFA</h3>
              <p className="text-gray-400">Football e-sports tournaments</p>
            </div>
          </div>

          {/* BGMI */}
          <div className="bg-gray-900 rounded-xl shadow-lg overflow-hidden hover:scale-105 transition cursor-pointer">
            <img
              src="https://wallpapercave.com/wp/wp7902961.jpg"
              className="h-52 w-full object-cover"
              alt="BGMI"
            />
            <div className="p-5">
              <h3 className="text-2xl font-bold">BGMI</h3>
              <p className="text-gray-400">Battle royale madness!</p>
            </div>
          </div>

          {/* Free Fire */}
          <div className="bg-gray-900 rounded-xl shadow-lg overflow-hidden hover:scale-105 transition cursor-pointer">
            <img
              src="https://wallpapercave.com/wp/wp6126238.jpg"
              className="h-52 w-full object-cover"
              alt="Free Fire"
            />
            <div className="p-5">
              <h3 className="text-2xl font-bold">Free Fire</h3>
              <p className="text-gray-400">Fast-paced competitive rooms</p>
            </div>
          </div>
        </div>
      </section>

      {/* TOURNAMENT LIST */}
      <section className="py-12 px-6 md:px-16 bg-gray-900">
        <h2 className="text-4xl font-bold mb-8 text-center">
          Ongoing Tournaments
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Tournament Card */}
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-2xl font-semibold">BGMI | Squad Tournament</h3>
            <p className="text-gray-400">Entry: ₹50 • Prize: ₹5000</p>
            <p className="text-gray-400">Slots: 20/25</p>

            <button className="mt-4 px-6 py-2 bg-blue-600 rounded hover:bg-blue-500 font-bold">
              Join Tournament
            </button>
          </div>

          {/* Tournament Card */}
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-2xl font-semibold">FIFA 23 | Solo Cup</h3>
            <p className="text-gray-400">Entry: ₹20 • Prize: ₹2000</p>
            <p className="text-gray-400">Slots: 8/16</p>

            <button className="mt-4 px-6 py-2 bg-blue-600 rounded hover:bg-blue-500 font-bold">
              Join Tournament
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center py-6 mt-10 bg-black text-gray-400">
        © 2025 PlayZone Esports — All Rights Reserved
      </footer>
    </div>
  );
}
