
import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter, Routes, Route, useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Navbar, Footer } from './components/Layout';
import { Hero } from './components/Hero';
import { ToolCard } from './components/ToolCard';
import { TOOLS } from './tools/ToolRegistry';
import { CATEGORIES } from './constants';
import { ChevronLeft, Grid, Zap, Shield, Lock, Cookie, Mail, MapPin, Send } from 'lucide-react';
import { ToolCategory } from './types';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageWrapper: React.FC<{ children: React.ReactNode; title: string; subtitle?: string; icon: React.ReactNode }> = ({ children, title, subtitle, icon }) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen pt-12 pb-24 px-4">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate('/')}
          className="group flex items-center space-x-3 text-slate-400 hover:text-indigo-600 transition-all font-black uppercase text-[10px] tracking-widest mb-10"
        >
          <div className="p-3 bg-white rounded-full border border-slate-100 group-hover:border-indigo-100 shadow-sm transition-all">
             <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          </div>
          <span>Back to Home</span>
        </button>

        <div className="mb-14 flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 text-center md:text-left">
          <div className="p-6 rounded-[2.5rem] shadow-2xl border-2 border-slate-100 bg-white ring-8 ring-slate-50 flex-shrink-0">
            {icon}
          </div>
          <div className="flex-1">
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight md:leading-none mb-2">{title}</h1>
            {subtitle && <p className="text-lg text-slate-500 font-medium">{subtitle}</p>}
          </div>
        </div>

        <div className="bg-white rounded-[3rem] md:rounded-[4rem] shadow-2xl border-2 border-slate-100 p-8 md:p-20 relative overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

const PrivacyPage = () => (
  <PageWrapper title="Privacy Policy" subtitle="How we protect your data" icon={<Shield className="w-10 h-10 text-emerald-500" />}>
    <div className="prose prose-slate max-w-none space-y-8 text-slate-600 font-medium">
      <section>
        <h2 className="text-2xl font-black text-slate-900">1. Data Ownership</h2>
        <p>At MERAstore, we believe your data belongs to you. Most of our tools process files directly in your browser, meaning your data never reaches our servers.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">2. Information We Collect</h2>
        <p>We do not require accounts or logins. We only collect anonymous usage statistics to improve our tools, such as which modules are most popular.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">3. AI Tool Processing</h2>
        <p>When using our AI features, prompts may be processed by Google's Gemini API. We recommend not sharing highly sensitive or personal information with AI models.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">4. Third-Party Services</h2>
        <p>We use industry-standard CDN providers and analytics to ensure MERAstore stays fast and reliable globally.</p>
      </section>
    </div>
  </PageWrapper>
);

const TermsPage = () => (
  <PageWrapper title="Terms of Use" subtitle="Rules for using our platform" icon={<Lock className="w-10 h-10 text-indigo-500" />}>
    <div className="prose prose-slate max-w-none space-y-8 text-slate-600 font-medium">
      <section>
        <h2 className="text-2xl font-black text-slate-900">1. Acceptance of Terms</h2>
        <p>By using MERAstore, you agree to these terms. Our tools are provided "as is" without warranty of any kind.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">2. Fair Use</h2>
        <p>You may use our tools for personal or commercial projects. However, automated scraping or abuse of our free API endpoints is strictly prohibited.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">3. Limitation of Liability</h2>
        <p>MERAstore is not responsible for any data loss or damages resulting from the use of our suite. Always keep backups of your original files.</p>
      </section>
    </div>
  </PageWrapper>
);

const CookiesPage = () => (
  <PageWrapper title="Cookie Policy" subtitle="Transparency about tracking" icon={<Cookie className="w-10 h-10 text-amber-500" />}>
    <div className="prose prose-slate max-w-none space-y-8 text-slate-600 font-medium">
      <section>
        <h2 className="text-2xl font-black text-slate-900">1. Essential Cookies</h2>
        <p>We use essential cookies to remember your theme preferences and filter settings across sessions.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">2. Analytics</h2>
        <p>We use light-weight analytics to understand global traffic patterns. This data is fully anonymized.</p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-slate-900">3. Managing Cookies</h2>
        <p>You can clear your cookies at any time via your browser settings. MERAstore will continue to function perfectly without them.</p>
      </section>
    </div>
  </PageWrapper>
);

const ContactPage = () => {
  const [submitted, setSubmitted] = useState(false);
  return (
    <PageWrapper title="Contact Us" subtitle="Get in touch with the team" icon={<Mail className="w-10 h-10 text-pink-500" />}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
        <div className="space-y-8 md:space-y-10 text-center md:text-left">
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-slate-900">Say Hello!</h3>
            <p className="text-slate-500 font-medium">Have feedback or a tool request? We'd love to hear from you. Our team typically responds within 24 hours.</p>
          </div>
          
          <div className="space-y-6 flex flex-col items-center md:items-start">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100"><Mail className="w-5 h-5" /></div>
              <div className="text-left"><p className="text-[10px] font-black uppercase text-slate-400">Email</p><p className="font-bold text-slate-700">hello@merastore.pro</p></div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100"><MapPin className="w-5 h-5" /></div>
              <div className="text-left"><p className="text-[10px] font-black uppercase text-slate-400">Location</p><p className="font-bold text-slate-700">Remote • Global</p></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-xl shadow-emerald-100 border-4 border-white">
                <Send className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-black text-slate-900">Message Sent!</h4>
              <p className="text-sm text-slate-500 font-medium">Thanks for reaching out. We'll be in touch soon.</p>
              <button onClick={() => setSubmitted(false)} className="text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:underline pt-4">Send another</button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Full Name</label>
                <input required type="text" className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Enter name" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Email Address</label>
                <input required type="email" className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all" placeholder="Enter email" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Message</label>
                <textarea required rows={4} className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none" placeholder="Your feedback..." />
              </div>
              <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center justify-center space-x-3">
                <Send className="w-4 h-4" />
                <span>Dispatch Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

const Home: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredTools = useMemo(() => {
    return TOOLS.filter(tool => {
      const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          tool.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory ? tool.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const categoryStyles: Record<string, { bg: string; border: string; text: string; activeBg: string }> = {
    [ToolCategory.AI]: {
      bg: 'bg-purple-100',
      border: 'border-purple-200',
      text: 'text-purple-700',
      activeBg: 'bg-purple-600 text-white border-purple-600'
    },
    [ToolCategory.IMAGE]: {
      bg: 'bg-rose-100',
      border: 'border-rose-200',
      text: 'text-rose-700',
      activeBg: 'bg-rose-600 text-white border-rose-600'
    },
    [ToolCategory.PDF]: {
      bg: 'bg-amber-100',
      border: 'border-amber-200',
      text: 'text-amber-700',
      activeBg: 'bg-amber-600 text-white border-amber-600'
    },
    [ToolCategory.SOCIAL]: {
      bg: 'bg-sky-100',
      border: 'border-sky-200',
      text: 'text-sky-700',
      activeBg: 'bg-sky-600 text-white border-sky-600'
    },
    [ToolCategory.UTILITY]: {
      bg: 'bg-emerald-100',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      activeBg: 'bg-emerald-600 text-white border-emerald-600'
    },
  };

  return (
    <main className="pb-20">
      <Hero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Categories Bar */}
        <div className="mb-12 md:mb-16">
          <div className="flex flex-wrap gap-3 md:gap-4 justify-center items-center">
            <button 
              onClick={() => setSelectedCategory(null)}
              className={`px-6 md:px-10 py-4 md:py-6 rounded-[2rem] md:rounded-[2.5rem] text-xs font-black uppercase tracking-widest transition-all border-2 ${
                selectedCategory === null 
                ? 'bg-slate-900 text-white border-slate-900 shadow-xl scale-105' 
                : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'
              }`}
            >
              All Access
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 md:px-10 py-4 md:py-6 rounded-[2rem] md:rounded-[2.5rem] text-xs font-black uppercase tracking-widest transition-all border-2 flex items-center space-x-3 ${
                  selectedCategory === cat.id 
                  ? categoryStyles[cat.id]?.activeBg + ' shadow-xl scale-105' 
                  : `${categoryStyles[cat.id]?.bg} ${categoryStyles[cat.id]?.text} ${categoryStyles[cat.id]?.border} hover:scale-105`
                }`}
              >
                <div className={`p-1.5 md:p-2 rounded-xl bg-white/50 hidden sm:block`}>
                  <span className="scale-90">{cat.icon}</span>
                </div>
                <span>{cat.id}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Catalog Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 border-b border-slate-100 pb-10 gap-6 text-center md:text-left">
          <div className="space-y-1">
             <h2 className={`text-3xl md:text-4xl font-black tracking-tight ${!selectedCategory ? 'rainbow-text' : 'text-slate-900'}`}>
              {searchQuery ? `Searching for "${searchQuery}"` : selectedCategory || 'Global Catalog'}
            </h2>
            <p className="text-slate-400 font-medium">{filteredTools.length} free modules ready to use</p>
          </div>
          <div className="flex items-center justify-center space-x-3">
             <div className="flex items-center space-x-2 px-6 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 font-bold text-xs uppercase tracking-wider">
               <Zap className="w-4 h-4 text-emerald-500" />
               <span>Always 100% Free</span>
             </div>
          </div>
        </div>

        {/* Tools Grid */}
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10 tool-grid-animation">
            {filteredTools.map(tool => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 md:py-40 bg-slate-50 rounded-[3rem] md:rounded-[5rem] border-2 border-dashed border-slate-200">
            <div className="bg-white w-20 md:w-24 h-20 md:h-24 rounded-[2.5rem] md:rounded-[3rem] flex items-center justify-center mx-auto mb-6 shadow-sm">
               <Grid className="w-8 md:w-10 h-8 md:h-10 text-slate-200" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800">No modules found</h3>
            <p className="text-slate-400 mt-2 font-medium">Adjust your search or category filter.</p>
            <button 
              onClick={() => {setSearchQuery(''); setSelectedCategory(null);}}
              className="mt-8 px-10 py-5 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

const ToolPage: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const navigate = useNavigate();
  const tool = TOOLS.find(t => t.id === toolId);

  if (!tool) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">Module not found</h2>
        <Link to="/" className="text-indigo-600 font-bold hover:underline">Back to Catalog</Link>
      </div>
    );
  }

  const ToolComponent = tool.component;

  const toolColorMap: Record<string, string> = {
    red: 'text-red-600 border-red-100 bg-red-50',
    rose: 'text-rose-600 border-rose-100 bg-rose-50',
    pink: 'text-pink-600 border-pink-100 bg-pink-50',
    fuchsia: 'text-fuchsia-600 border-fuchsia-100 bg-fuchsia-50',
    purple: 'text-purple-600 border-purple-100 bg-purple-50',
    violet: 'text-violet-600 border-violet-100 bg-violet-50',
    indigo: 'text-indigo-600 border-indigo-100 bg-indigo-50',
    blue: 'text-blue-600 border-blue-100 bg-blue-50',
    sky: 'text-sky-600 border-sky-100 bg-sky-50',
    cyan: 'text-cyan-600 border-cyan-100 bg-cyan-50',
    teal: 'text-teal-600 border-teal-100 bg-teal-50',
    emerald: 'text-emerald-600 border-emerald-100 bg-emerald-50',
    lime: 'text-lime-600 border-lime-100 bg-lime-50',
    amber: 'text-amber-600 border-amber-100 bg-amber-50',
    orange: 'text-orange-600 border-orange-100 bg-orange-50',
  };

  return (
    <div className="min-h-screen pt-12 pb-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <button 
            onClick={() => navigate('/')}
            className="group flex items-center space-x-3 text-slate-400 hover:text-indigo-600 transition-all font-black uppercase text-[10px] tracking-widest"
          >
            <div className="p-3 bg-white rounded-full border border-slate-100 group-hover:border-indigo-100 shadow-sm transition-all">
               <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            </div>
            <span>Catalog</span>
          </button>
          <div className="flex items-center space-x-2 px-6 py-2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 font-black text-[9px] uppercase tracking-[0.2em]">
             Free Access
          </div>
        </div>

        <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-10 text-center md:text-left">
          <div className="space-y-6 max-w-3xl flex flex-col items-center md:items-start">
            <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
              <div className={`p-6 rounded-[2.5rem] shadow-2xl border-2 transition-all ${toolColorMap[tool.color] || toolColorMap.indigo} ring-8 ring-white/50 flex-shrink-0`}>
                {tool.icon}
              </div>
              <div className="flex flex-col space-y-1 items-center md:items-start">
                <div className="flex items-center space-x-3">
                   <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em]">{tool.category}</span>
                   <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">FREE MODULE</span>
                </div>
                <h1 className="text-4xl md:text-7xl font-black text-slate-900 tracking-tight leading-tight md:leading-none">{tool.name}</h1>
              </div>
            </div>
            <p className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed max-w-2xl">{tool.description}</p>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] md:rounded-[5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.05)] border-2 border-slate-100 p-6 md:p-20 mb-20 relative overflow-hidden rainbow-border">
          <div className="relative z-10">
            <ToolComponent />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-10">
          {[
            { icon: <Shield />, title: "No Payments", desc: "Every tool is 100% free for everyone. Zero tracking and no subscriptions.", color: 'text-orange-500' },
            { icon: <Grid />, title: "Unlimited Use", desc: "No limits on processing. Use this tool as much as you need, no hidden paywalls.", color: 'text-green-500' },
            { icon: <Lock />, title: "Privacy First", desc: "Your data stays on your machine. We process everything client-side for absolute security.", color: 'text-blue-500' }
          ].map((item, i) => (
            <div key={i} className="group p-10 md:p-12 bg-white rounded-[2.5rem] md:rounded-[3.5rem] border-2 border-slate-100 hover:border-indigo-100 hover:shadow-2xl hover:shadow-indigo-50/50 transition-all duration-500">
              <div className={`w-14 md:w-16 h-14 md:h-16 bg-slate-50 rounded-[1.5rem] md:rounded-[1.8rem] flex items-center justify-center ${item.color} mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-all border border-slate-100`}>{item.icon}</div>
              <h4 className="text-xl md:text-2xl font-black text-slate-900 mb-4">{item.title}</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col selection:bg-pink-100 selection:text-pink-600">
        <Navbar />
        <div className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tool/:toolId" element={<ToolPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/cookies" element={<CookiesPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;
