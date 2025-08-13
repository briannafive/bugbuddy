import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface ErrorScreenProps {
  onTryAgain: () => void;
}

export default function ErrorScreen({ onTryAgain }: ErrorScreenProps) {
  return (
    <div className="fixed inset-0 bg-kid-bg z-50 flex items-center justify-center" data-testid="error-screen">
      <div className="text-center p-6">
        <div className="text-8xl mb-6">🤔</div>
        <h2 className="text-3xl font-fredoka text-kid-pink mb-4" data-testid="error-title">
          Oops! I can't see a bug clearly!
        </h2>
        <p className="text-xl font-semibold text-gray-600 mb-8" data-testid="error-message">
          Try getting a little closer or make sure it's bright enough!
        </p>
        
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-lg">
            <p className="text-lg font-semibold text-gray-700 mb-2">💡 Tips for better photos:</p>
            <ul className="text-left space-y-1 text-gray-600" data-testid="photo-tips">
              <li>• Get closer to the bug</li>
              <li>• Make sure there's good light</li>
              <li>• Hold the camera steady</li>
              <li>• Wait for the bug to stop moving</li>
            </ul>
          </div>
        </div>
        
        <Button
          onClick={onTryAgain}
          className="mt-6 bg-kid-pink hover:bg-pink-600 text-white text-xl font-fredoka py-6 px-8 rounded-2xl shadow-lg hover:shadow-xl active:scale-95 transform transition-all border-0"
          data-testid="try-again-button"
        >
          Try Again! 📸
        </Button>
      </div>
    </div>
  );
}