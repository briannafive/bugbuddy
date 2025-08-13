import { Bug, Search } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-kid-bg z-50 flex items-center justify-center" data-testid="loading-screen">
      <div className="text-center">
        <div className="relative">
          {/* Animated search icon */}
          <div className="text-8xl animate-spin">
            <Search className="w-20 h-20 text-kid-turquoise mx-auto" />
          </div>
          <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
            <div className="text-4xl animate-bounce">
              <Bug className="w-10 h-10 text-kid-pink" />
            </div>
          </div>
        </div>
        <h2 className="text-3xl font-fredoka text-kid-pink mt-6 mb-4" data-testid="loading-title">
          Looking for your bug...
        </h2>
        <div className="flex justify-center space-x-1">
          <div className="w-3 h-3 bg-kid-turquoise rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-kid-yellow rounded-full animate-bounce delay-75"></div>
          <div className="w-3 h-3 bg-kid-mint rounded-full animate-bounce delay-150"></div>
        </div>
      </div>
    </div>
  );
}