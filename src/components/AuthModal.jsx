
import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';

const AuthModal = ({ onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password
        });
        if (error) throw error;
        alert('가입 확인 메일을 보냈습니다! 메일 확인 후 로그인해주세요.');
        setIsLogin(true); // Switch to login view
      }
      onClose(); // Close modal on success (or let them check email)
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-8 relative shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">✕</button>
        
        <h2 className="text-2xl font-bold mb-6 text-center text-gold">
          {isLogin ? '돌아오신 것을 환영합니다!' : '고트전쟁에 참전하세요'}
        </h2>

        {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">이메일</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded focus:border-gold outline-none text-white"
              required 
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">비밀번호</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded focus:border-gold outline-none text-white"
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-gold text-slate-900 font-bold rounded hover:bg-yellow-500 transition-colors mt-2"
          >
            {loading ? '처리 중...' : (isLogin ? '로그인' : '회원가입')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          {isLogin ? "계정이 없으신가요? " : "이미 계정이 있으신가요? "}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-gold font-bold hover:underline ml-1"
          >
            {isLogin ? '회원가입' : '로그인'}
          </button>
        </div>

        {/* Lotto Integration Note */}
        <div className="mt-4 pt-4 border-t border-slate-800 text-center text-xs text-slate-500">
          💡 Wooz Lotto 계정이 있다면 바로 로그인하세요!
        </div>
      </motion.div>
    </div>
  );
};

export default AuthModal;
