
import React, { useState } from 'react';
import { UserRole } from '../types';

interface LandingPageProps {
  onStart: (role: UserRole) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* Navbar */}
      <nav className="border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">
              S
            </div>
            <span className="font-bold text-xl tracking-tight">SocialGenius</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold tracking-wide border border-blue-200 uppercase">Beta</span>
          </div>
          <div className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">Capabilities</a>
            <a href="#pros-cons" className="hover:text-blue-600 transition-colors">Pros & Cons</a>
            <a href="#faq" className="hover:text-blue-600 transition-colors">FAQ</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden pt-20 pb-28 px-6">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-tr from-blue-100 via-indigo-50 to-white rounded-full blur-3xl -z-10 opacity-60"></div>
        
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6">
            Social Media Content, <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Solved by AI.</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Generate tailored posts, carousels, and visuals for LinkedIn, Twitter, and Instagram in seconds using Gemini 2.5 & 3.0.
          </p>
          
          <div className="pt-8 flex flex-col items-center gap-4">
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Select your role to start</p>
            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
              <button 
                onClick={() => onStart('agent')}
                className="group relative px-8 py-4 bg-white border-2 border-slate-200 hover:border-blue-500 rounded-xl transition-all hover:shadow-lg hover:-translate-y-1 text-left w-full sm:w-64"
              >
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">I am a</span>
                <span className="block text-lg font-bold text-slate-800 group-hover:text-blue-600">Real Estate Agent</span>
                <span className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </span>
              </button>
              
              <button 
                onClick={() => onStart('general')}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl transition-all hover:shadow-lg hover:shadow-blue-200 hover:-translate-y-1 text-left w-full sm:w-64"
              >
                <span className="block text-xs font-bold text-blue-100 uppercase mb-1">I am a</span>
                <span className="block text-lg font-bold">Creator / Business</span>
                <span className="absolute top-4 right-4">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Capabilities Grid */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Powerful Capabilities</h2>
            <p className="text-slate-500">Everything you need to maintain a consistent online presence.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { 
                title: "Idea to Post", 
                desc: "Turn a simple thought into professionally formatted posts for LinkedIn, X, and Instagram simultaneously.",
                icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg> 
              },
              { 
                title: "Video Analysis", 
                desc: "Upload a raw video. We extract context, mood, and actions to write the perfect caption automatically.",
                icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              },
              { 
                title: "Instagram Carousels", 
                desc: "Generate full 5-slide carousels with cohesive storytelling, text overlays, and AI visuals.",
                icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
              },
              { 
                title: "AI Image Generation", 
                desc: "Create 1K, 2K, or 4K images tailored to each platform's aspect ratio (16:9, 1:1, etc.).",
                icon: <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              }
            ].map((f, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pros & Cons */}
      <section id="pros-cons" className="py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Is this right for you?</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-green-50/50 rounded-3xl p-8 border border-green-100">
              <h3 className="text-green-800 font-bold text-xl mb-6 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Pros
              </h3>
              <ul className="space-y-4">
                {[
                  "Saves hours of writing time",
                  "Consistent brand voice across platforms",
                  "Visual storytelling without design skills",
                  "Video context analysis included",
                  "Free to use (requires API Key)"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-700">
                    <span className="mt-1.5 w-1.5 h-1.5 bg-green-500 rounded-full shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-orange-50/50 rounded-3xl p-8 border border-orange-100">
              <h3 className="text-orange-800 font-bold text-xl mb-6 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Cons
              </h3>
              <ul className="space-y-4">
                {[
                  "Requires a paid Google Gemini API Key",
                  "AI images may occasionally have artifacts",
                  "Currently in Beta (features may change)",
                  "Video analysis limited to <20MB files",
                  "No direct posting (manual copy/paste)"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-700">
                    <span className="mt-1.5 w-1.5 h-1.5 bg-orange-500 rounded-full shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Who is SocialGenius for?</h2>
            <p className="text-slate-400">Tailored experiences for different needs.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
              <div className="text-4xl mb-4">🏘️</div>
              <h3 className="text-xl font-bold mb-2">Real Estate Agents</h3>
              <p className="text-slate-400 text-sm">Turn property walkthroughs into engaging listings, carousel tours, and market updates instantly.</p>
            </div>
            <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-xl font-bold mb-2">Solo Founders</h3>
              <p className="text-slate-400 text-sm">Maintain a thought-leadership presence on LinkedIn and X without hiring a marketing team.</p>
            </div>
            <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
              <div className="text-4xl mb-4">📸</div>
              <h3 className="text-xl font-bold mb-2">Content Creators</h3>
              <p className="text-slate-400 text-sm">Repurpose your raw video clips into polished Instagram Reels captions and stories.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 max-w-3xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: "Is SocialGenius free?", a: "The app interface is free to use. However, you need your own Google Gemini API Key, which may incur costs from Google based on usage." },
            { q: "What is the 'Real Estate' mode?", a: "We are currently building specialized prompts for agents to better describe properties, neighborhoods, and market trends. Selecting this role helps us tailor the experience." },
            { q: "Can I post directly to social media?", a: "Not yet. Currently, we generate the content for you to copy, paste, and post manually. Direct integration is on our roadmap." },
            { q: "What data is stored?", a: "We do not store your API keys or content on our servers. Everything runs locally in your browser session." }
          ].map((item, i) => (
            <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
              <button 
                onClick={() => toggleFaq(i)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-slate-50 transition-colors"
              >
                <span className="font-semibold text-slate-800">{item.q}</span>
                <svg className={`w-5 h-5 text-slate-400 transform transition-transform ${faqOpen === i ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </button>
              {faqOpen === i && (
                <div className="p-6 pt-0 text-slate-600 leading-relaxed bg-slate-50/50">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-6 h-6 bg-slate-200 rounded-md flex items-center justify-center text-slate-600 font-bold text-xs">S</div>
          <span className="font-bold text-slate-700">SocialGenius</span>
        </div>
        <p className="text-slate-400 text-sm">© 2024 SocialGenius Beta. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};
