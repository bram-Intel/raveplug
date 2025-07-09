"use client";

export default function VideoSection() {
  return (
    <section className="relative py-20 overflow-hidden">
      <div className="absolute inset-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/rave-video.mp4" type="video/mp4" />
          {/* Fallback for browsers that don't support video */}
          <div className="w-full h-full bg-gradient-to-r from-red-900/50 to-black"></div>
        </video>
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-red-900/30 via-transparent to-red-900/30"></div>
      </div>

      <div className="relative container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
            RAVE THROUGH THE SUMMER
          </h2>
          <p className="text-xl lg:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto">
            Immerse yourself in the ultimate experience by buying tickets here.
          </p>

          {/* Floating stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold text-red-500 mb-2">
                24/7
              </div>
              <div className="text-sm text-gray-300">Non-Stop Operational</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold text-red-500 mb-2">
                ∞
              </div>
              <div className="text-sm text-gray-300">Endless Events</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-bold text-red-500 mb-2">
                1
              </div>
              <div className="text-sm text-gray-300">United Community</div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated pulse effect */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="w-6 h-6 bg-red-500 rounded-full animate-pulse"></div>
      </div>
    </section>
  );
}
