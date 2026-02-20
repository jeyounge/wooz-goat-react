
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion } from 'framer-motion';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');
    
    if (error) console.error('Error fetching categories:', error);
    else setCategories(data || []);
    setLoading(false);
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-gold">경기장 입장 중...</div>;

  return (
    <div className="py-10">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-black mb-4 italic tracking-tight">
          역대 <span className="text-gold">최고(GOAT)</span>는 누구인가?
        </h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto">
          논쟁을 끝낼 시간입니다. 당신의 GOAT에게 투표하고 증명하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat, index) => (
          <Link to={`/vote/${cat.id}`} key={cat.id} className="group">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-2xl p-8 h-64 flex flex-col justify-center items-center border border-slate-700 hover:border-gold transition-colors shadow-2xl ${cat.bg_color || 'bg-slate-800'}`}
            >
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors" />
              <div className="relative z-10 text-center">
                <span className="text-6xl mb-4 block filter drop-shadow-lg animate-float">{cat.icon}</span>
                <h2 className="text-3xl font-bold text-white uppercase tracking-widest text-shadow">{cat.name}</h2>
                <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity text-gold font-bold flex items-center justify-center gap-2">
                  투표하러 입장하기 <span>→</span>
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Home;
