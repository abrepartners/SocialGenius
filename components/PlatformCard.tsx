
import React, { useState } from 'react';
import { AspectRatio, ImageSize, Platform, PlatformContent } from '../types';

interface PlatformCardProps {
  platform: Platform;
  content: PlatformContent;
  onRegenerateImage: (platform: Platform, ratio: AspectRatio, slideIndex?: number) => void;
  globalImageSize: ImageSize;
}

const PLATFORM_CONFIG: Record<Platform, { icon: React.ReactElement; label: string; color: string; defaultRatio: AspectRatio }> = {
  linkedin: {
    label: 'LinkedIn',
    color: 'text-[#0077b5]',
    defaultRatio: '16:9',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
    )
  },
  twitter: {
    label: 'Twitter / X',
    color: 'text-slate-900',
    defaultRatio: '16:9',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
    )
  },
  instagram: {
    label: 'Instagram',
    color: 'text-[#E1306C]',
    defaultRatio: '1:1',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4 4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
    )
  },
  instagram_carousel: {
    label: 'Instagram Carousel',
    color: 'text-[#833AB4]',
    defaultRatio: '1:1',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M21 17H3V7h18v10zm2-12H1v14h22V5zM6 10h12v4H6v-4z"/></svg>
    )
  },
  youtube: {
    label: 'YouTube',
    color: 'text-[#FF0000]',
    defaultRatio: '16:9',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/></svg>
    )
  },
  facebook: {
    label: 'Facebook',
    color: 'text-[#1877F2]',
    defaultRatio: '4:3',
    icon: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
    )
  }
};

const ASPECT_RATIOS: AspectRatio[] = ['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'];

export const PlatformCard: React.FC<PlatformCardProps> = ({
  platform,
  content,
  onRegenerateImage,
  globalImageSize
}) => {
  const config = PLATFORM_CONFIG[platform];
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>(content.aspectRatio || config.defaultRatio);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const isCarousel = platform === 'instagram_carousel';
  const slides = content.slides || [];
  const currentSlide = isCarousel && slides.length > 0 ? slides[currentSlideIndex] : null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content.postContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImageRegen = () => {
    if (isCarousel) {
      onRegenerateImage(platform, selectedRatio, currentSlideIndex);
    } else {
      onRegenerateImage(platform, selectedRatio);
    }
  };

  if (!content.postContent && !content.isGeneratingImage) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col items-center justify-center min-h-[400px] text-slate-400">
         <div className={`mb-4 opacity-20 ${config.color}`}>
           {React.cloneElement(config.icon as React.ReactElement<{ className?: string }>, { className: "w-16 h-16" })}
         </div>
         <p>Waiting for generation...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className={config.color}>{config.icon}</div>
          <h3 className="font-semibold text-slate-800">{config.label}</h3>
        </div>
        <div className="text-xs font-mono text-slate-400 px-2 py-1 bg-slate-100 rounded">
          {content.aspectRatio} • {globalImageSize} {isCarousel && `• Slide ${currentSlideIndex + 1}/${slides.length}`}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col gap-6">
        {/* Text / Caption */}
        <div className="relative group">
          <textarea
            className="w-full h-32 text-sm text-slate-700 leading-relaxed resize-none outline-none bg-transparent"
            value={content.postContent}
            readOnly
            placeholder="Generated caption..."
          />
          <button
            onClick={handleCopy}
            className="absolute top-0 right-0 p-2 text-slate-400 hover:text-blue-600 bg-white/80 backdrop-blur-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
            title="Copy Text"
          >
            {copied ? (
              <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            )}
          </button>
        </div>

        {/* Carousel Navigation (Only if > 1 slide) */}
        {isCarousel && slides.length > 1 && (
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <button 
              onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))}
              disabled={currentSlideIndex === 0}
              className="px-2 py-1 rounded hover:bg-slate-100 disabled:opacity-30 flex items-center gap-1"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              Prev Slide
            </button>
            <span>Slide {currentSlideIndex + 1} of {slides.length}</span>
            <button 
              onClick={() => setCurrentSlideIndex(Math.min(slides.length - 1, currentSlideIndex + 1))}
              disabled={currentSlideIndex === slides.length - 1}
              className="px-2 py-1 rounded hover:bg-slate-100 disabled:opacity-30 flex items-center gap-1"
            >
              Next Slide
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        )}

        {/* Image Area */}
        <div className="relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 group">
          {/* Controls */}
          <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
             <select
               value={selectedRatio}
               onChange={(e) => setSelectedRatio(e.target.value as AspectRatio)}
               className="text-xs bg-black/70 text-white backdrop-blur-md px-2 py-1 rounded border border-white/20 outline-none"
             >
               {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
             </select>
             <button
               onClick={handleImageRegen}
               disabled={isCarousel ? currentSlide?.isGenerating : content.isGeneratingImage}
               className="p-1 bg-black/70 text-white backdrop-blur-md rounded border border-white/20 hover:bg-black/90"
               title="Regenerate Image"
             >
                <svg className={`w-4 h-4 ${((isCarousel && currentSlide?.isGenerating) || (!isCarousel && content.isGeneratingImage)) ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
             </button>
          </div>

          {/* Carousel Text Overlay Info */}
          {isCarousel && currentSlide && (
            <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm text-white p-3 text-xs z-10 transform translate-y-full group-hover:translate-y-0 transition-transform">
              <span className="font-bold block mb-0.5 text-white/70">Slide Content:</span>
              {currentSlide.textOverlay}
            </div>
          )}

          {/* Logic to determine what to show */}
          {(() => {
            const isGen = isCarousel ? currentSlide?.isGenerating : content.isGeneratingImage;
            const url = isCarousel ? currentSlide?.imageUrl : content.imageUrl;

            if (isGen) {
              return (
                <div className="aspect-video w-full flex flex-col items-center justify-center text-slate-400 gap-2 min-h-[250px]">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs font-medium">Creating visual...</span>
                </div>
              );
            }

            if (url) {
              return (
                <img
                  src={url}
                  alt={`Generated content for ${platform}`}
                  className="w-full h-auto object-cover transition-all hover:scale-105 duration-700 min-h-[200px]"
                />
              );
            }

            return (
              <div className="aspect-video w-full flex items-center justify-center text-slate-400 min-h-[250px]">
                 <span className="text-xs">Image will appear here</span>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
