
import React from 'react';
import { ImageSize, Platform } from '../types';

interface InputSectionProps {
  idea: string;
  setIdea: (val: string) => void;
  imageSize: ImageSize;
  setImageSize: (val: ImageSize) => void;
  selectedPlatforms: Platform[];
  setSelectedPlatforms: (val: Platform[]) => void;
  onAnalyze: () => void;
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

export const InputSection: React.FC<InputSectionProps> = ({
  idea,
  setIdea,
  imageSize,
  setImageSize,
  selectedPlatforms,
  setSelectedPlatforms,
  onAnalyze,
  isGenerating,
}) => {

  const togglePlatform = (p: Platform) => {
    if (selectedPlatforms.includes(p)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter(id => id !== p));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, p]);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-1">Content Idea</h2>
        <p className="text-sm text-slate-500 mb-3">What do you want to post about?</p>
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="e.g., We just launched our new eco-friendly coffee cup line..."
          className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none resize-none text-slate-700 placeholder:text-slate-400"
        />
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
        onClick={onAnalyze}
        disabled={!idea.trim() || isGenerating}
        className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
          !idea.trim() || isGenerating
            ? 'bg-slate-300 cursor-not-allowed shadow-none'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-blue-200/50 hover:scale-[1.02] active:scale-[0.98]'
        }`}
      >
        {isGenerating ? 'Processing...' : 'Analyze Strategy'}
      </button>
    </div>
  );
};
