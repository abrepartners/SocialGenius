
import React, { useRef, useState, DragEvent } from 'react';
import { ImageSize, Platform } from '../types';

interface VideoInputSectionProps {
  onAnalyze: (videoData: string, mimeType: string) => void;
  imageSize: ImageSize;
  setImageSize: (val: ImageSize) => void;
  selectedPlatforms: Platform[];
  setSelectedPlatforms: (val: Platform[]) => void;
  isGenerating: boolean;
}

const ALL_PLATFORMS: {id: Platform, label: string}[] = [
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'twitter', label: 'Twitter / X' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'instagram_carousel', label: 'Insta Carousel' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'youtube', label: 'YouTube' },
];

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB limit

export const VideoInputSection: React.FC<VideoInputSectionProps> = ({
  onAnalyze,
  imageSize,
  setImageSize,
  selectedPlatforms,
  setSelectedPlatforms,
  isGenerating,
}) => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const togglePlatform = (p: Platform) => {
    if (selectedPlatforms.includes(p)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter(id => id !== p));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, p]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    setVideoFile(null);
    setPreviewUrl(null);
    setProgress(0);

    if (!file.type.startsWith('video/')) {
      setError("Invalid file type. Please upload a video file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size too large. Please upload a video under 20MB.");
      return;
    }

    setVideoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleProcess = () => {
    if (!videoFile) return;

    setProgress(1); // Start progress
    const reader = new FileReader();

    reader.onprogress = (data) => {
      if (data.lengthComputable) {
        const percent = Math.round((data.loaded / data.total) * 100);
        setProgress(percent);
      }
    };

    reader.onloadend = () => {
      setProgress(100);
      const base64String = (reader.result as string).split(',')[1];
      setTimeout(() => {
        onAnalyze(base64String, videoFile.type);
      }, 500);
    };

    reader.onerror = () => {
      setError("Failed to read the video file. Please try again.");
      setProgress(0);
    };

    reader.readAsDataURL(videoFile);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-1">Video Analysis</h2>
        <p className="text-sm text-slate-500 mb-4">Upload a video to get AI-powered context and posts.</p>
        
        <div 
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all relative overflow-hidden ${
            dragActive 
              ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
              : error 
                ? 'border-red-300 bg-red-50 hover:border-red-400'
                : videoFile
                  ? 'border-green-300 bg-green-50'
                  : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            accept="video/*" 
            className="hidden" 
            onChange={handleFileChange}
          />
          
          {previewUrl ? (
            <div className="w-full relative group">
               <video src={previewUrl} controls className="w-full rounded-lg max-h-48 object-cover bg-black shadow-sm" />
               <button 
                 onClick={(e) => { 
                   e.stopPropagation(); 
                   setVideoFile(null); 
                   setPreviewUrl(null); 
                   setError(null);
                   setProgress(0);
                 }}
                 className="absolute -top-2 -right-2 bg-white text-slate-500 rounded-full p-1 shadow-md hover:text-red-500 hover:scale-110 transition-all border border-slate-200"
               >
                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>
          ) : (
            <>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors ${dragActive ? 'bg-blue-200 text-blue-700' : 'bg-blue-100 text-blue-600'}`}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              </div>
              <p className="text-sm font-medium text-slate-700 text-center">
                {dragActive ? "Drop video here" : "Click or Drag to upload video"}
              </p>
              <p className="text-xs text-slate-400 mt-1">MP4, MOV up to 20MB</p>
            </>
          )}

          {dragActive && (
            <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center backdrop-blur-[1px] rounded-xl pointer-events-none">
              <span className="text-blue-600 font-bold bg-white/90 px-4 py-2 rounded-lg shadow-sm">Drop file here</span>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 text-red-600 text-xs bg-red-50 p-3 rounded-lg border border-red-100 animate-fadeIn">
            <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{error}</span>
          </div>
        )}

        {(progress > 0 || isGenerating) && (
          <div className="mt-4">
             <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
               <span>{isGenerating ? 'Analyzing...' : 'Processing Upload...'}</span>
               <span>{progress}%</span>
             </div>
             <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
               <div 
                 className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                 style={{ width: `${progress}%` }}
               ></div>
             </div>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Target Platforms</h2>
        <div className="grid grid-cols-2 gap-2">
          {ALL_PLATFORMS.map((platform) => (
            <button
              key={platform.id}
              onClick={() => togglePlatform(platform.id)}
              className={`text-xs px-3 py-2 rounded-lg border flex items-center justify-between transition-all ${
                selectedPlatforms.includes(platform.id)
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
              }`}
            >
              <span className="font-medium">{platform.label}</span>
              {selectedPlatforms.includes(platform.id) && (
                <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Image Quality</h2>
        <div className="flex bg-slate-100 p-1 rounded-lg w-fit">
          {(['1K', '2K', '4K'] as ImageSize[]).map((size) => (
            <button
              key={size}
              onClick={() => setImageSize(size)}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                imageSize === size
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleProcess}
        disabled={!videoFile || isGenerating}
        className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
          !videoFile || isGenerating
            ? 'bg-slate-300 cursor-not-allowed shadow-none'
            : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 hover:shadow-purple-200/50 hover:scale-[1.02] active:scale-[0.98]'
        }`}
      >
        {isGenerating ? 'Analyzing...' : 'Analyze Video'}
      </button>
    </div>
  );
};
