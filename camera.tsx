import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Camera, Bug, Volume2, ArrowLeft, RotateCcw, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import LoadingScreen from "../components/ui/loading-screen";
import ResultsScreen from "../components/ui/results-screen";
import ErrorScreen from "../components/ui/error-screen";
import { apiRequest } from "@/lib/queryClient";
import type { Insect, IdentificationResult } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

type ScreenType = 'camera' | 'loading' | 'results' | 'error';

export default function CameraPage() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('camera');
  const [identifiedInsect, setIdentifiedInsect] = useState<Insect | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);
  const [cameraAvailable, setCameraAvailable] = useState(true);
  const [showTips, setShowTips] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const identifyMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const response = await apiRequest('POST', '/api/identify', { imageData });
      return response.json() as Promise<IdentificationResult>;
    },
    onSuccess: (result) => {
      if (result.success && result.insect) {
        setIdentifiedInsect(result.insect);
        setCurrentScreen('results');
      } else {
        setCurrentScreen('error');
      }
    },
    onError: () => {
      setCurrentScreen('error');
      toast({
        title: "Oops!",
        description: "Something went wrong. Let's try again!",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false // Explicitly disable audio to clarify this is for photos only
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
      setStream(mediaStream);
      setCameraAvailable(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      setCameraAvailable(false);
      toast({
        title: "No Camera Available",
        description: "Don't worry! You can still upload a photo to identify bugs!",
        variant: "default"
      });
    }
  };

  const capturePhoto = () => {
    if (cameraAvailable && videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      if (!context) return;

      // Set canvas size to video dimensions
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw current video frame to canvas
      context.drawImage(video, 0, 0);
      
      // Show focus indicator
      setFocusVisible(true);
      setTimeout(() => setFocusVisible(false), 500);
      
      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      // Store the captured image
      setUploadedImage(imageData);
      
      // Start identification process
      setCurrentScreen('loading');
      identifyMutation.mutate(imageData);
    } else {
      // Fallback to file input
      fileInputRef.current?.click();
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Compress the image before sending
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Set canvas to a reasonable size (max 800px width)
      const maxWidth = 800;
      const scale = maxWidth / img.width;
      canvas.width = Math.min(img.width, maxWidth);
      canvas.height = img.height * scale;
      
      // Draw and compress the image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressedImageData = canvas.toDataURL('image/jpeg', 0.7);
      
      // Store the uploaded image
      setUploadedImage(compressedImageData);
      
      setCurrentScreen('loading');
      identifyMutation.mutate(compressedImageData);
    };
    
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const returnToCamera = () => {
    setCurrentScreen('camera');
    setIdentifiedInsect(null);
    setUploadedImage(null);
  };

  const shareDiscovery = async () => {
    if (!identifiedInsect) return;
    
    const shareData = {
      title: `I found a ${identifiedInsect.name}!`,
      text: `Check out this cool ${identifiedInsect.name} I discovered with Bug Buddy! ${identifiedInsect.emoji}`,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers without native sharing
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        toast({
          title: "Copied to clipboard!",
          description: "Share your discovery with friends!",
        });
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (currentScreen === 'loading') {
    return <LoadingScreen />;
  }

  if (currentScreen === 'results' && identifiedInsect) {
    return (
      <ResultsScreen
        insect={identifiedInsect}
        uploadedImage={uploadedImage}
        onBack={returnToCamera}
        onFindAnother={returnToCamera}
        onShare={shareDiscovery}
      />
    );
  }

  if (currentScreen === 'error') {
    return <ErrorScreen onTryAgain={returnToCamera} />;
  }

  return (
    <div className="relative min-h-screen bg-black" style={{ minHeight: 'max(100vh, -webkit-fill-available)' }}>
      {/* Full-screen camera interface */}
      <div className="relative w-full h-screen" style={{ height: 'max(100vh, -webkit-fill-available)' }}>
        {/* Camera Viewfinder or Upload Area - Full Screen */}
        <div className="relative w-full h-full">
          {cameraAvailable ? (
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
                muted
                disablePictureInPicture
                data-testid="camera-feed"
              />
              
              {/* Camera overlay elements */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Viewfinder corners */}
                <div className="absolute top-8 left-8 w-8 h-8 border-l-4 border-t-4 border-kid-yellow rounded-tl-lg"></div>
                <div className="absolute top-8 right-8 w-8 h-8 border-r-4 border-t-4 border-kid-yellow rounded-tr-lg"></div>
                <div className="absolute bottom-32 left-8 w-8 h-8 border-l-4 border-b-4 border-kid-yellow rounded-bl-lg"></div>
                <div className="absolute bottom-32 right-8 w-8 h-8 border-r-4 border-b-4 border-kid-yellow rounded-br-lg"></div>
                
                {/* Focus indicator */}
                <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-4 border-kid-pink rounded-full transition-opacity duration-300 ${focusVisible ? 'opacity-100 animate-pulse' : 'opacity-0'}`}>
                  <div className="absolute inset-2 border-2 border-kid-yellow rounded-full"></div>
                </div>
              </div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-kid-blue to-kid-turquoise flex items-center justify-center">
              <div className="text-center text-white p-8">
                <div className="text-6xl mb-4">📷</div>
                <h3 className="text-2xl font-fredoka mb-4">Take or Upload a Bug Photo!</h3>
                <p className="text-lg font-semibold mb-4">
                  No camera? No problem! 
                </p>
                <p className="text-base">
                  Tap the photo button below to choose from your device
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Top overlay - App branding */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex items-center justify-center p-4 pt-8">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-br from-kid-pink to-kid-purple rounded-full p-2 shadow-lg">
                <Bug className="text-white w-6 h-6" />
              </div>
              <h1 className="text-2xl font-fredoka text-white drop-shadow-lg">
                Bug Buddy
              </h1>
              <div className="text-xl">🐛</div>
            </div>
          </div>
        </div>

        {/* Instruction text overlay */}
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-6 py-2 shadow-lg">
            <p className="text-sm font-semibold text-gray-700 text-center" data-testid="instruction-text">
              {cameraAvailable ? "Point at a bug and snap a photo!" : "Tap the photo button to upload!"}
            </p>
          </div>
        </div>

        {/* Photography Tips Overlay */}
        {showTips && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-20 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full mx-4 shadow-2xl">
              <div className="bg-gradient-to-r from-kid-pink to-kid-purple p-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="text-2xl">📸</div>
                    <h3 className="text-xl font-fredoka text-white">Bug Photo Tips!</h3>
                  </div>
                  <Button
                    onClick={() => setShowTips(false)}
                    className="bg-white/20 hover:bg-white/30 text-white w-8 h-8 rounded-full p-0"
                    data-testid="close-tips-button"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="text-xl">🔍</div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">Get Close!</h4>
                      <p className="text-sm text-gray-600">Move your camera closer to the bug for better details.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="text-xl">☀️</div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">Good Light</h4>
                      <p className="text-sm text-gray-600">Find bright areas or natural sunlight for clearer photos.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="text-xl">🤚</div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">Hold Steady</h4>
                      <p className="text-sm text-gray-600">Keep your hands still when taking the photo.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="text-xl">🐛</div>
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-1">Don't Worry!</h4>
                      <p className="text-sm text-gray-600">Even blurry photos can help identify bugs. Just try your best!</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <Button
                    onClick={() => setShowTips(false)}
                    className="w-full bg-gradient-to-r from-kid-pink to-kid-purple hover:from-kid-pink/90 hover:to-kid-purple/90 text-white font-semibold py-3 rounded-xl transition-all duration-200"
                    data-testid="got-it-button"
                  >
                    Got it! Let's find bugs! 🕵️
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom overlay - Camera controls */}
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center justify-center pb-28 pt-20" style={{ paddingBottom: 'max(7rem, env(safe-area-inset-bottom, 7rem))' }}>
            <div className="flex items-center space-x-8">
              {/* Gallery/Upload Button */}
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={identifyMutation.isPending}
                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white w-16 h-16 rounded-full shadow-lg border-2 border-white/30 p-0"
                data-testid="upload-button"
              >
                <div className="flex items-center justify-center">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                  </svg>
                </div>
              </Button>

              {/* Main Capture Button */}
              <Button
                onClick={capturePhoto}
                disabled={identifyMutation.isPending}
                className="bg-white hover:bg-gray-100 active:scale-95 transform transition-all duration-200 w-20 h-20 rounded-full shadow-2xl p-0 border-4 border-white"
                data-testid="capture-button"
              >
                <div className="bg-gradient-to-br from-kid-pink to-kid-purple w-16 h-16 rounded-full flex items-center justify-center shadow-inner">
                  <Camera className="text-white w-8 h-8 drop-shadow-sm" />
                </div>
              </Button>

              {/* Info Button */}
              <Button
                onClick={() => setShowTips(!showTips)}
                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white w-16 h-16 rounded-full shadow-lg border-2 border-white/30 p-0 transition-all duration-200"
                data-testid="info-button"
              >
                <div className="flex items-center justify-center">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                  </svg>
                </div>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Hidden file input for upload fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
        data-testid="file-input"
      />
    </div>
  );
}
