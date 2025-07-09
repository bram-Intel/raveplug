export default function StatsSection() {
  return (
    <section className="py-16 bg-gradient-to-r from-red-900/10 via-black to-red-900/10">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8 text-center">
          <div className="group">
            <div className="text-5xl font-bold text-red-500 mb-2 group-hover:scale-110 transition-transform">
              1K+
            </div>
            <div className="text-gray-300">Active Users</div>
            <div className="w-12 h-1 bg-red-500 mx-auto mt-2 group-hover:w-16 transition-all"></div>
          </div>
          <div className="group">
            <div className="text-5xl font-bold text-red-500 mb-2 group-hover:scale-110 transition-transform">
              15+
            </div>
            <div className="text-gray-300">Events Monthly</div>
            <div className="w-12 h-1 bg-red-500 mx-auto mt-2 group-hover:w-16 transition-all"></div>
          </div>
          <div className="group">
            <div className="text-5xl font-bold text-red-500 mb-2 group-hover:scale-110 transition-transform">
              All
            </div>
            <div className="text-gray-300">Cities Nationwide</div>
            <div className="w-12 h-1 bg-red-500 mx-auto mt-2 group-hover:w-16 transition-all"></div>
          </div>
          <div className="group">
            <div className="text-5xl font-bold text-red-500 mb-2 group-hover:scale-110 transition-transform">
              24/7
            </div>
            <div className="text-gray-300">Support & Events</div>
            <div className="w-12 h-1 bg-red-500 mx-auto mt-2 group-hover:w-16 transition-all"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
