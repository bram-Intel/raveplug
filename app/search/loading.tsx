import { Search } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="relative mb-8">
              <div className="w-20 h-20 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <Search className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Searching Events...</h2>
            <p className="text-gray-400">Finding the perfect rave for you</p>
          </div>
        </div>
      </div>
    </div>
  );
}
