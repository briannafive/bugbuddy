import { useState } from "react";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Insect } from "@shared/schema";

interface ResultsScreenProps {
  insect: Insect;
  uploadedImage: string | null;
  onBack: () => void;
  onFindAnother: () => void;
  onShare: () => void;
}

export default function ResultsScreen({ insect, uploadedImage, onBack, onFindAnother, onShare }: ResultsScreenProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const playFacts = async () => {
    if (isPlaying) {
      // Stop current audio if playing
      const audioElements = document.querySelectorAll('audio');
      audioElements.forEach(audio => {
        audio.pause();
        audio.remove();
      });
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    
    try {
      // Create a more personable and kid-friendly speech
      const excitingOpeners = [
        "Wow, you found an amazing",
        "How exciting! You discovered a", 
        "Great job! You spotted a",
        "Awesome discovery! That's a"
      ];
      
      const opener = excitingOpeners[Math.floor(Math.random() * excitingOpeners.length)];
      const factsText = `${opener} ${insect.name}! Let me tell you some super cool things about it! ${insect.facts.join('. Did you know that ')}. Isn't that incredible? Keep exploring and finding more bugs!`;
      
      // Use OpenAI TTS API
      const response = await fetch('/api/text-to-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: factsText }),
      });

      if (!response.ok) {
        throw new Error('TTS request failed');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
        console.error('Audio playback failed');
      };
      
      await audio.play();
      
    } catch (error) {
      console.error('TTS error:', error);
      setIsPlaying(false);
      
      // Fallback to browser speech synthesis
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const excitingOpeners = [
          "Wow, you found an amazing",
          "How exciting! You discovered a",
          "Great job! You spotted a", 
          "Awesome discovery! That's a"
        ];
        
        const opener = excitingOpeners[Math.floor(Math.random() * excitingOpeners.length)];
        const factsText = `${opener} ${insect.name}! Let me tell you some super cool things about it! ${insect.facts.join('. Did you know that ')}. Isn't that incredible? Keep exploring and finding more bugs!`;
        
        const utterance = new SpeechSynthesisUtterance(factsText);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 0.9;
        
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-kid-bg z-50 overflow-y-auto" data-testid="results-screen">
      <div className="p-4">
        {/* Header with back button */}
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={onBack}
            className="justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 rounded-full p-4 shadow-lg active:scale-95 transform transition-all border-4 border-white flex items-center space-x-2 text-[#f0f1f2] bg-[#c5c5f000]"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold text-sm">Camera</span>
          </Button>
          <h2 className="text-2xl font-fredoka text-kid-pink" data-testid="results-title">
            Bug Discovery!
          </h2>
          <div className="w-24"></div> {/* Spacer to balance the wider back button */}
        </div>

        {/* Insect Result Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-6">
          {/* Insect Image */}
          <div className="text-center mb-6">
            <div className="relative w-48 h-48 mx-auto">
              <img
                src={uploadedImage || insect.imageUrl}
                alt={`${insect.name} - ${insect.scientificName}`}
                className="w-full h-full object-cover rounded-2xl shadow-lg border-4 border-kid-yellow bg-white"
                data-testid="insect-image"
                onError={(e) => {
                  console.error('Image failed to load:', uploadedImage || insect.imageUrl);
                  // Fallback to a reliable default image if the URL fails
                  e.currentTarget.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjU5ZTBiIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNHB4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkJ1ZyBJbWFnZTwvdGV4dD48L3N2Zz4=";
                }}
                onLoad={() => {
                  console.log('Image loaded successfully:', uploadedImage || insect.imageUrl);
                }}
                style={{ minHeight: '192px', minWidth: '192px' }}
              />
            </div>
          </div>

          {/* Insect Name */}
          <div className="text-center mb-6">
            <h3 className="text-4xl font-fredoka text-kid-pink mb-2" data-testid="insect-name">
              {insect.name}
            </h3>
            <p className="text-lg text-gray-600 font-semibold" data-testid="scientific-name">
              {insect.scientificName}
            </p>
            <div className="flex justify-center mt-2">
              <span className="text-3xl animate-pulse" data-testid="insect-emoji">
                {insect.emoji}
              </span>
            </div>
          </div>
        </div>

        {/* Fun Facts Section */}
        <div className="bg-gradient-to-r from-kid-yellow to-kid-mint rounded-3xl p-6 mb-6 border-4 border-kid-turquoise">
          <div className="flex items-center justify-center mb-4">
            <h4 className="text-2xl font-fredoka text-kid-blue drop-shadow-lg">Fun Facts!</h4>
            <span className="text-2xl ml-2">✨</span>
          </div>
          
          {/* Audio Controls */}
          <div className="flex justify-center mb-4">
            <Button
              onClick={playFacts}
              className="gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 rounded-full p-6 shadow-2xl active:scale-95 transform transition-all border-4 border-white flex items-center justify-center text-[#f0f1f2] bg-[#66a3de]"
              data-testid="play-facts-button"
            >
              {isPlaying ? (
                <VolumeX className="w-8 h-8 text-kid-blue" />
              ) : (
                <Volume2 className="w-8 h-8 text-kid-blue" />
              )}
            </Button>
          </div>
          <div className="text-center mb-4">
            <p className="text-white font-bold text-lg">
              {isPlaying ? "🔊 Playing Facts!" : "🎵 Tap to Hear Facts!"}
            </p>
            <p className="text-white/80 text-sm">
              High-quality AI voice narration
            </p>
          </div>

          {/* Facts List */}
          <div className="space-y-3" data-testid="facts-list">
            {insect.facts.map((fact, index) => (
              <div key={index} className="bg-white/80 rounded-2xl p-4">
                <p className="text-lg font-semibold text-gray-700" data-testid={`fact-${index}`}>
                  {fact}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button
            onClick={onFindAnother}
            className="w-full gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 rounded-2xl shadow-lg active:scale-95 transform transition-all border-0 text-[#f0f1f2] bg-[#66a3de] text-xl font-fredoka py-6"
            data-testid="find-another-button"
          >
            Find Another Bug! 🔍
          </Button>
          
          <Button
            onClick={onShare}
            className="inline-flex items-center justify-center px-4 w-full gap-2 whitespace-nowrap font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 rounded-2xl shadow-lg active:scale-95 transform transition-all border-0 text-[#f0f1f2] text-xl font-fredoka py-6 bg-[#d7c5e8]"
            data-testid="share-button"
          >
            Share My Discovery! 📱
          </Button>
        </div>
      </div>
    </div>
  );
}