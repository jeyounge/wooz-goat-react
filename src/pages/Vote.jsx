
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';

const Vote = ({ user, setShowAuthModal }) => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [players, setPlayers] = useState([]);
  const [selected, setSelected] = useState({ 1: null, 2: null, 3: null });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activePosition, setActivePosition] = useState('ALL');

  useEffect(() => {
    fetchMetadata();
  }, [categoryId]);

  useEffect(() => {
    if (user && categoryId) {
        checkUserVote();
    }
  }, [user, categoryId]);

  const checkUserVote = async () => {
    const { count } = await supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('category_id', categoryId);
    
    if (count > 0) {
      // alert('이미 투표하셨습니다! 랭킹 페이지로 이동합니다.');
      // navigate('/ranking');
    }
  };

  const fetchMetadata = async () => {
    try {
      const { data: catData } = await supabase
        .from('categories')
        .select('*')
        .eq('id', categoryId)
        .single();
      
      const { data: playerData } = await supabase
        .from('players')
        .select('*')
        .eq('category_id', categoryId)
        .order('name');
      
      setCategory(catData);
      setPlayers(playerData || []);
    } catch (e) {
      console.error('Error fetching data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (playerId) => {
    const existingRank = Object.keys(selected).find(rank => selected[rank] === playerId);
    if (existingRank) {
      setSelected(prev => ({ ...prev, [existingRank]: null }));
    } else {
      if (!selected[1]) setSelected(prev => ({ ...prev, 1: playerId }));
      else if (!selected[2]) setSelected(prev => ({ ...prev, 2: playerId }));
      else if (!selected[3]) setSelected(prev => ({ ...prev, 3: playerId }));
    }
  };

  const submitVote = async () => {
    if (!selected[1] || !selected[2] || !selected[3]) return;

    // 1. Auth Check
    if (!user) {
        setShowAuthModal(true);
        return;
    }

    setSubmitting(true);
    
    // 2. Duplicate Check
    const { count } = await supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('category_id', categoryId);
    
    if (count > 0) {
        alert('이미 참여하신 투표입니다. (1인 1회)');
        navigate('/ranking');
        setSubmitting(false);
        return;
    }

    const { error } = await supabase.from('votes').insert([{
      category_id: categoryId,
      pick_1: selected[1],
      pick_2: selected[2],
      pick_3: selected[3],
      user_id: user.id
    }]);

    if (!error) {
      alert('투표 완료! 🐐');
      navigate('/ranking');
    } else {
      console.error(error);
      alert('투표 실패. 잠시 후 다시 시도해주세요.');
    }
    setSubmitting(false);
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-gold">선수 데이터 로딩 중...</div>;
  if (!category) return <div className="text-center py-20 text-red-500">카테고리를 찾을 수 없습니다</div>;

  const isFull = selected[1] && selected[2] && selected[3];
  
  // Filter players based on activePosition
  const filteredPlayers = players.filter(p => activePosition === 'ALL' || p.position === activePosition);

  return (
    <div className="pb-24">
      <div className="text-center mb-8">
        <div className="text-6xl mb-2">{category.icon}</div>
        <h1 className="text-3xl font-bold uppercase tracking-wider text-shadow">{category.name} G.O.A.T</h1>
        <p className="text-slate-400 mt-2">최고의 레전드 3명을 순서대로 선택하세요</p>
      </div>

      {/* Position Filter Tabs */}
      <div className="flex justify-center gap-2 mb-6 sticky top-[130px] z-30 py-2 bg-slate-900/95 backdrop-blur">
        {['ALL', 'FW', 'MF', 'DF', 'GK'].map(pos => (
          <button
            key={pos}
            onClick={() => setActivePosition(pos)}
            className={`px-4 py-1.5 rounded-full text-sm font-bold border transition-all
              ${activePosition === pos 
                ? 'bg-gold text-slate-900 border-gold shadow-glow' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'}`}
          >
            {pos}
          </button>
        ))}
      </div>

      {/* Selection Status Bar (Sticky) */}
      <div className="sticky top-16 z-40 bg-slate-900/90 backdrop-blur border-b border-slate-700 py-4 mb-6 transition-all">
        <div className="flex justify-center gap-4">
          {[1, 2, 3].map(rank => {
            const player = players.find(p => p.id === selected[rank]);
            return (
              <div key={rank} className={`flex flex-col items-center w-24 ${player ? 'text-gold' : 'text-slate-600'}`}>
                <span className="text-xs font-bold mb-1">{rank === 1 ? '🥇 1위 (5점)' : rank === 2 ? '🥈 2위 (3점)' : '🥉 3위 (1점)'}</span>
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center overflow-hidden bg-slate-800 ${player ? 'border-gold' : 'border-slate-700'}`}>
                  {player ? (
                    <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl text-slate-700 font-bold">{rank}</span>
                  )}
                </div>
                <span className="text-[10px] mt-1 truncate w-full text-center">{player ? player.name : '선택'}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <AnimatePresence mode='popLayout'>
          {filteredPlayers.map(player => {
            const rank = Object.keys(selected).find(k => selected[k] === player.id);
            const isSelected = !!rank;
            
            return (
              <motion.div
                key={player.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileTap={{ scale: 0.95 }}
                className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? 'border-gold bg-gold/10' : 'border-slate-700 bg-slate-800 hover:border-slate-500'}`}
                onClick={() => handleSelect(player.id)}
              >
                {/* Info Button */}
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        // Navigate to detail page
                        navigate(`/player/${player.id}`);
                    }}
                    className="absolute top-2 left-2 z-20 w-6 h-6 rounded-full bg-slate-700 text-slate-300 hover:bg-gold hover:text-black flex items-center justify-center font-serif italic font-bold border border-slate-600 transition-colors"
                >
                    i
                </button>

                {/* Active Badge */}
                {player.is_active && (
                  <div className="absolute top-2 right-2 bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-500/50 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                    현역
                  </div>
                )}
                
                {/* Rank Badge */}
                {isSelected && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gold text-slate-900 font-black rounded-full flex items-center justify-center shadow-lg border-2 border-white z-30">
                    {rank}
                  </div>
                )}

                <div className="flex flex-col items-center text-center mt-2">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-700 mb-3 border border-slate-600">
                    <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" 
                         onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=GOAT'; }} /> 
                  </div>
                  <h3 className="font-bold text-lg leading-tight mb-1">{player.name}</h3>
                  <p className="text-xs text-slate-400 mb-2">{player.team}</p>
                  
                  {/* Stats Mini View */}
                  <div className="w-full text-[10px] text-slate-500 bg-slate-900/50 rounded p-2 text-left space-y-1">
                    {player.stats && Object.entries(player.stats).slice(0, 3).map(([key, val]) => {
                       // Mapping for display key
                       let displayKey = key;
                       if (key === 'GPG' || key === 'GPG (Goals Per Game)') displayKey = '경기당 득점';
                       else if (key === 'Matches') displayKey = '경기 수';
                       else if (key === 'Goals') displayKey = '득점';
                       else if (key === 'Assists') displayKey = '어시스트';
                       // ... simple mapping for mini view or just leave as is if not critical
                       
                       // Value formatting for active players
                       let displayVal = val;
                       const isCumulative = ['Matches', 'Goals', 'Assists', 'Clean Sheets', 'Key Passes', 'Interceptions', 'League Titles', 'Total Trophies'].includes(key);
                       if (player.is_active && isCumulative && typeof val === 'number') {
                           displayVal = `${val}+`;
                       }

                       return (
                          <div key={key} className="flex justify-between">
                            <span className="truncate pr-2">{displayKey}</span>
                            <span className="text-slate-300 font-mono shrink-0">{displayVal}</span>
                          </div>
                       );
                    })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Submit Button (Fixed Bottom) */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-900 via-slate-900 to-transparent">
        <button
          onClick={submitVote}
          disabled={!isFull || submitting}
          className={`w-full max-w-md mx-auto block py-4 rounded-xl font-black text-xl tracking-widest shadow-2xl transition-all
            ${isFull ? 'bg-gradient-to-r from-gold to-yellow-600 text-slate-900 hover:scale-105 hover:shadow-gold/20' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}
          `}
        >
          {submitting ? '투표 반영 중...' : isFull ? 'GOAT 확정 및 투표 완료 🏆' : `${3 - Object.values(selected).filter(v=>v).length}명 더 선택하세요`}
        </button>
      </div>
    </div>
  );
};

export default Vote;
