
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { supabase } from './supabaseClient';
import Home from './pages/Home';
import Vote from './pages/Vote';
import Ranking from './pages/Ranking';
import PlayerDetail from './pages/PlayerDetail';
import Compare from './pages/Compare';
import AuthModal from './components/AuthModal';

function App() {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <HelmetProvider>
      <Router>
        <div className="min-h-screen bg-slate-900 text-slate-50 font-sans selection:bg-gold selection:text-slate-900">
          <header className="p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40">
            <div className="max-w-4xl mx-auto flex justify-between items-center">
              <Link to="/" className="text-2xl font-black italic tracking-tighter text-gold flex items-center gap-2">
                <span>🐐</span>
                <span className="bg-gradient-to-r from-gold to-yellow-500 bg-clip-text text-transparent">고트전쟁</span>
              </Link>
              <nav className="flex items-center gap-6 text-sm font-medium">
                <Link to="/" className="hover:text-gold transition-colors">홈</Link>
                <Link to="/compare" className="hover:text-gold transition-colors">비교</Link>
                <Link to="/ranking" className="hover:text-gold transition-colors">랭킹</Link>
                
                {user ? (
                  <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
                    <span className="text-slate-400 text-xs truncate max-w-[100px]">{user.email.split('@')[0]}</span>
                    <button onClick={handleLogout} className="text-slate-300 hover:text-white transition-colors">로그아웃</button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setShowAuthModal(true)}
                    className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-full text-gold hover:bg-gold hover:text-slate-900 transition-all font-bold text-xs"
                  >
                    로그인
                  </button>
                )}
              </nav>
            </div>
          </header>

          <main className="max-w-4xl mx-auto p-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/vote/:categoryId" element={<Vote user={user} setShowAuthModal={setShowAuthModal} />} />
              <Route path="/player/:playerId" element={<PlayerDetail />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/ranking" element={<Ranking />} />
            </Routes>
          </main>

          <footer className="p-8 text-center text-slate-500 text-sm border-t border-slate-800 mt-12">
            <p>© 2026 고트전쟁. 당신의 레전드는 누구입니까?</p>
          </footer>

          {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
        </div>
      </Router>
    </HelmetProvider>
  );
}

export default App;
