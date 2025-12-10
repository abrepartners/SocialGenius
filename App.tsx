
import React, { useState } from 'react';
import { InputSection } from './components/InputSection';
import { VideoInputSection } from './components/VideoInputSection';
import { PlatformCard } from './components/PlatformCard';
import { LandingPage } from './components/LandingPage';
import { generateSocialImage, analyzeContextFromIdea, analyzeContextFromVideo, generateFinalContent } from './services/geminiService';
import { AppMode, AspectRatio, ContentState, ImageSize, Platform, Tone, CarouselSlide, UserRole, AnalysisResult } from './types';

const INITIAL_STATE: ContentState = {
  linkedin: { platform: 'linkedin', postContent: '', imagePrompt: '', isGeneratingImage: false, aspectRatio: '16:9' },
  twitter: { platform: 'twitter', postContent: '', imagePrompt: '', isGeneratingImage: false, aspectRatio: '16:9' },
  instagram: { platform: 'instagram', postContent: '', imagePrompt: '', isGeneratingImage: false, aspectRatio: '1:1' },
  instagram_carousel: { platform: 'instagram_carousel', postContent: '', imagePrompt: '', isGeneratingImage: false, aspectRatio: '1:1', slides: [] },
  youtube: { platform: 'youtube', postContent: '', imagePrompt: '', isGeneratingImage: false, aspectRatio: '16:9' },
  facebook: { platform: 'facebook', postContent: '', imagePrompt: '', isGeneratingImage: false, aspectRatio: '4:3' },
};

type AppStep = 'input' | 'review' | 'generating' | 'results';

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>('general');
  const [step, setStep] = useState<AppStep>('input');
  
  const [mode, setMode] = useState<AppMode>('text');
  const [idea, setIdea] = useState('');
  
  // Staging state for Video
  const [videoData, setVideoData] = useState<{base64: string, mime: string} | null>(null);

  // Analysis State
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | undefined>(undefined);
  
  // Generation Settings
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [contentState, setContentState] = useState<ContentState>(INITIAL_STATE);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(['linkedin', 'twitter', 'instagram']);
  
  // UI State
  const [isProcessing, setIsProcessing] = useState(false);
  const [apiKeyError, setApiKeyError] = useState(false);

  const handleStartApp = (role: UserRole) => {
    setUserRole(role);
    setShowLanding(false);
  };

  const checkApiKey = async () => {
    try {
      if (!(window as any).aistudio) return true;
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await (window as any).aistudio.openSelectKey();
        return true;
      }
      return true;
    } catch (e) {
      if ((e as Error).message.includes("Requested entity was not found")) {
         await (window as any).aistudio.openSelectKey();
         return true;
      }
      return false;
    }
  };

  const resetContentState = () => {
    const newState = { ...INITIAL_STATE };
    selectedPlatforms.forEach(p => {
       newState[p] = { ...INITIAL_STATE[p], isGeneratingImage: true };
    });
    setContentState(newState);
  };

  // --- STEP 1: ANALYZE ---

  const handleAnalyzeText = async () => {
    setApiKeyError(false);
    if (!(await checkApiKey())) { setApiKeyError(true); return; }

    setIsProcessing(true);
    try {
      const result = await analyzeContextFromIdea(idea, userRole);
      setAnalysisResult(result);
      setStep('review');
    } catch (e) {
      console.error("Analysis Failed", e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnalyzeVideo = async (base64: string, mime: string) => {
    setApiKeyError(false);
    if (!(await checkApiKey())) { setApiKeyError(true); return; }

    setIsProcessing(true);
    setVideoData({ base64, mime });
    try {
      const result = await analyzeContextFromVideo(base64, mime, userRole);
      setAnalysisResult(result);
      setStep('review');
    } catch (e) {
      console.error("Analysis Failed", e);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- STEP 2: GENERATE ---

  const handleGenerateFinal = async () => {
    if (!analysisResult) return;
    setApiKeyError(false);
    if (!(await checkApiKey())) { setApiKeyError(true); return; }

    setIsProcessing(true);
    setStep('generating');
    resetContentState();

    try {
      const source = mode === 'text' 
        ? { type: 'text' as const, content: idea }
        : { type: 'video' as const, data: videoData!.base64, mime: videoData!.mime };

      const results = await generateFinalContent(source, analysisResult, selectedPlatforms);
      
      const newState = { ...INITIAL_STATE, analysis: analysisResult };

      selectedPlatforms.forEach(p => {
        if (results[p]) {
          if (p === 'instagram_carousel') {
             newState[p] = {
               ...INITIAL_STATE[p],
               ...results[p],
               isGeneratingImage: true,
               slides: results[p].slides.map((s: any) => ({ ...s, isGenerating: true }))
             };
          } else {
             newState[p] = {
               ...INITIAL_STATE[p],
               ...results[p],
               isGeneratingImage: true
             };
          }
        }
      });
      
      setContentState(newState);
      setStep('results');
      triggerImageGenerations(newState, selectedPlatforms);

    } catch (e) {
      console.error("Generation failed", e);
      setStep('review'); // Go back to review on failure
    } finally {
      setIsProcessing(false);
    }
  };

  const triggerImageGenerations = (state: ContentState, platformsToGen: Platform[]) => {
    platformsToGen.forEach(p => {
      const item = state[p];

      // Handle Carousel
      if (p === 'instagram_carousel' && item.slides) {
        item.slides.forEach((slide, index) => {
          generateSocialImage(slide.imagePrompt, item.aspectRatio, imageSize)
            .then(url => {
               setContentState(prev => {
                 const currentSlides = [...(prev.instagram_carousel.slides || [])];
                 if (currentSlides[index]) {
                    currentSlides[index] = { ...currentSlides[index], imageUrl: url, isGenerating: false };
                 }
                 const allDone = currentSlides.every(s => !s.isGenerating);
                 return {
                   ...prev,
                   instagram_carousel: { 
                     ...prev.instagram_carousel, 
                     slides: currentSlides,
                     isGeneratingImage: !allDone
                   }
                 };
               });
            })
            .catch(err => {
               console.error(`Failed to generate slide ${index}`, err);
               setContentState(prev => {
                 const currentSlides = [...(prev.instagram_carousel.slides || [])];
                 if (currentSlides[index]) currentSlides[index].isGenerating = false;
                 return { ...prev, instagram_carousel: { ...prev.instagram_carousel, slides: currentSlides }};
               });
            });
        });
        return;
      }

      // Handle Single Image Platforms
      if (!item.imagePrompt) return;
      
      generateSocialImage(item.imagePrompt, item.aspectRatio, imageSize)
        .then(url => {
          setContentState(prev => ({
            ...prev,
            [p]: { ...prev[p], imageUrl: url, isGeneratingImage: false }
          }));
        })
        .catch(err => {
          console.error(`Failed to generate image for ${p}`, err);
          setContentState(prev => ({
            ...prev,
            [p]: { ...prev[p], isGeneratingImage: false }
          }));
        });
    });
  };

  const handleRegenerateImage = async (platform: Platform, ratio: AspectRatio, slideIndex?: number) => {
    await checkApiKey();

    if (platform === 'instagram_carousel' && slideIndex !== undefined) {
       setContentState(prev => {
         const slides = [...(prev.instagram_carousel.slides || [])];
         if (slides[slideIndex]) slides[slideIndex].isGenerating = true;
         return {
           ...prev,
           instagram_carousel: { ...prev.instagram_carousel, aspectRatio: ratio, slides }
         };
       });

       try {
         const slides = contentState.instagram_carousel.slides || [];
         if (!slides[slideIndex]) return;

         const url = await generateSocialImage(slides[slideIndex].imagePrompt, ratio, imageSize);
         
         setContentState(prev => {
           const newSlides = [...(prev.instagram_carousel.slides || [])];
           if (newSlides[slideIndex]) {
             newSlides[slideIndex] = { ...newSlides[slideIndex], imageUrl: url, isGenerating: false };
           }
           return { ...prev, instagram_carousel: { ...prev.instagram_carousel, slides: newSlides }};
         });
       } catch (e) {
          setContentState(prev => {
           const newSlides = [...(prev.instagram_carousel.slides || [])];
           if (newSlides[slideIndex]) newSlides[slideIndex].isGenerating = false;
           return { ...prev, instagram_carousel: { ...prev.instagram_carousel, slides: newSlides }};
          });
       }
       return;
    }

    setContentState(prev => ({
      ...prev,
      [platform]: { ...prev[platform], isGeneratingImage: true, aspectRatio: ratio }
    }));

    try {
      const url = await generateSocialImage(contentState[platform].imagePrompt, ratio, imageSize);
      setContentState(prev => ({
        ...prev,
        [platform]: { ...prev[platform], imageUrl: url, isGeneratingImage: false }
      }));
    } catch (e) {
      setContentState(prev => ({
        ...prev,
        [platform]: { ...prev[platform], isGeneratingImage: false }
      }));
    }
  };

  if (showLanding) {
    return <LandingPage onStart={handleStartApp} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setShowLanding(true); setStep('input'); }}>
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">S</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">SocialGenius</h1>
          </div>
          
          <div className="flex items-center gap-4">
             {step === 'results' && (
                <button 
                  onClick={() => setStep('input')} 
                  className="text-sm text-slate-500 hover:text-slate-900 font-medium"
                >
                  Start Over
                </button>
             )}
            <div className="hidden md:block text-xs font-medium px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
              Powered by Gemini
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Loading Overlay */}
        {isProcessing && (
           <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
             <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
             <h2 className="text-xl font-bold text-slate-800">
               {step === 'input' ? 'Analyzing Context...' : 'Generating Content...'}
             </h2>
             <p className="text-slate-500">This magic might take a moment.</p>
           </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT PANEL: Inputs (Always visible unless in results, or we can keep it?) */}
          {/* Let's hide Inputs in Results mode to focus on content, or keep them if easy. 
              The prompt asked for a flow where analysis happens first. */}
          
          {step === 'input' && (
            <div className="lg:col-span-6 lg:col-start-4 space-y-6">
              <div className="flex bg-slate-100 p-1 rounded-lg w-fit mx-auto mb-6">
                 <button onClick={() => setMode('text')} className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${mode === 'text' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>Idea to Post</button>
                 <button onClick={() => setMode('video')} className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${mode === 'video' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>Video to Post</button>
              </div>

              {mode === 'text' ? (
                 <InputSection
                   idea={idea}
                   setIdea={setIdea}
                   selectedPlatforms={selectedPlatforms}
                   setSelectedPlatforms={setSelectedPlatforms}
                   onAnalyze={handleAnalyzeText}
                   isGenerating={isProcessing}
                   imageSize={imageSize}
                   setImageSize={setImageSize}
                 />
               ) : (
                 <VideoInputSection
                   onAnalyze={handleAnalyzeVideo}
                   selectedPlatforms={selectedPlatforms}
                   setSelectedPlatforms={setSelectedPlatforms}
                   isGenerating={isProcessing}
                   imageSize={imageSize}
                   setImageSize={setImageSize}
                 />
               )}
               {apiKeyError && <div className="p-4 bg-red-50 text-red-700 rounded-xl text-center">Please select a valid paid API Key.</div>}
            </div>
          )}

          {step === 'review' && analysisResult && (
            <div className="lg:col-span-8 lg:col-start-3 space-y-8 animate-fadeIn">
               <div className="bg-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden">
                 <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-bold">Strategy Dashboard</h2>
                      <p className="text-indigo-100 text-sm">Review the AI's understanding before generating posts.</p>
                    </div>
                    <button onClick={() => setStep('input')} className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-white">Back</button>
                 </div>
                 
                 <div className="p-8 space-y-8">
                    {/* Identity & Tone */}
                    <div className="grid md:grid-cols-2 gap-6">
                       <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Inferred Category</label>
                          <div className="flex gap-2">
                             <input 
                               value={analysisResult.inferredCategory} 
                               onChange={(e) => setAnalysisResult({...analysisResult, inferredCategory: e.target.value})}
                               className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                             />
                             <div className="flex gap-1">
                                <button className="p-2 text-slate-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg></button>
                                <button className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" /></svg></button>
                             </div>
                          </div>
                          <p className="text-xs text-slate-400">Edit this if it doesn't match your profession.</p>
                       </div>

                       <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Suggested Tone</label>
                          <select 
                            value={analysisResult.suggestedTone}
                            onChange={(e) => setAnalysisResult({...analysisResult, suggestedTone: e.target.value as Tone})}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                          >
                            {['Professional', 'Witty', 'Urgent', 'Empathetic', 'Bold'].map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                       </div>
                    </div>

                    {/* Carousel Tip */}
                    <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 flex gap-4">
                       <div className="bg-yellow-100 p-2 rounded-lg h-fit text-yellow-600">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                       </div>
                       <div>
                          <h4 className="font-bold text-yellow-800 text-sm mb-1">IG Carousel Strategy</h4>
                          <p className="text-yellow-700 text-sm italic">"{analysisResult.carouselTip}"</p>
                       </div>
                    </div>

                    {/* Video Analysis Detail (if exists) */}
                    {analysisResult.videoAnalysis && (
                       <div className="border-t border-slate-100 pt-6">
                          <h3 className="font-bold text-slate-700 mb-4">Video Context</h3>
                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                             <div className="bg-slate-50 p-4 rounded-xl">
                                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Summary</span>
                                <p className="text-slate-700">{analysisResult.videoAnalysis.summary}</p>
                             </div>
                             <div className="bg-slate-50 p-4 rounded-xl">
                                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Mood</span>
                                <p className="text-slate-700">{analysisResult.videoAnalysis.mood}</p>
                             </div>
                          </div>
                       </div>
                    )}

                    <button 
                      onClick={handleGenerateFinal}
                      className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl text-lg hover:bg-slate-800 hover:scale-[1.01] transition-all shadow-xl shadow-slate-200"
                    >
                      Confirm Strategy & Generate Posts
                    </button>
                 </div>
               </div>
            </div>
          )}

          {step === 'results' && (
            <div className="lg:col-span-12 space-y-8 animate-fadeIn">
              <div className="flex justify-between items-center">
                 <h2 className="text-2xl font-bold text-slate-800">Generated Content</h2>
                 <div className="flex gap-2">
                    <button onClick={() => setStep('review')} className="text-sm font-medium text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">Edit Strategy</button>
                    <button onClick={() => setStep('input')} className="text-sm font-medium text-slate-500 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors">New Post</button>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {selectedPlatforms.map(p => (
                   <PlatformCard 
                     key={p}
                     platform={p}
                     content={contentState[p]}
                     onRegenerateImage={handleRegenerateImage}
                     globalImageSize={imageSize}
                   />
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
