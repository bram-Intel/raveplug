import { RefreshCw } from "lucide-react";

function Loading() {
  return (
<div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 text-red-500 mx-auto mb-4 animate-spin" />
              <h2 className="text-2xl font-bold mb-2">
                Loading...
              </h2>
              <p className="text-gray-400">
                Please wait while we fetch the correct information.
              </p>
            </div>
          </div>
        </div>
      </div>
  )
}

export default Loading;
