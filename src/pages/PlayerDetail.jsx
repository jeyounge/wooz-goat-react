
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { motion } from 'framer-motion';
import CommentSection from '../components/CommentSection';

const statMapping = {
  // Common
  "Matches": "경기 수",
  "Goals": "득점",
  "Assists": "어시스트",
  "Ballon d'Or": "발롱도르",
  "World Cup": "월드컵",
  "UCL": "챔피언스리그",
  "League Titles": "리그 우승",
  "Total Trophies": "총 우승",
  
  // FW
  "GPG": "경기당 득점",
  "GPG (Goals Per Game)": "경기당 득점",
  "Big Chances Created": "빅찬스 생성",
  "Shot Accuracy (%)": "슛 정확도 (%)",
  
  // MF
  "Key Passes": "키패스",
  "Pass Success (%)": "패스 성공률 (%)",
  "Interceptions": "인터셉트",
  "Dribble Success (%)": "드리블 성공률 (%)",
  
  // DF
  "Clean Sheets": "클린시트",
  "Tackle Success (%)": "태클 성공률 (%)",
  "Aerial Duels Won (%)": "공중볼 승률 (%)",
  
  // GK
  "Save Rate (%)": "선방률 (%)",
  "PK Save Rate (%)": "PK 선방률 (%)",
  "Goals Conceded": "실점"
};

const PlayerDetail = () => {
  const { playerId } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlayer();
  }, [playerId]);

  const fetchPlayer = async () => {
    try {
      const { data: playerData, error } = await supabase
        .from('players')
        .select('*')
        .eq('id', playerId)
        .single();
      
      if (error) throw error;
      setPlayer(playerData);

      if (playerData) {
        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('id', playerData.category_id)
          .single();
        setCategory(catData);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-gold">선수 정보 로딩 중...</div>;
  if (!player) return <div className="text-center py-20 text-red-500">선수를 찾을 수 없습니다.</div>;

  return (
    <div className="pb-20 pt-4">
      <button 
        onClick={() => navigate(-1)}
        className="mb-4 text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
      >
        ← 뒤로가기
      </button>

      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shadow-2xl mb-8"
      >
        <div className="h-64 sm:h-80 relative">
           <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent"></div>
           <div className="absolute bottom-6 left-6 md:left-10 right-6">
             <div className="flex items-end justify-between flex-wrap gap-4">
               <div>
                  <h1 className="text-4xl md:text-5xl font-black italic text-shadow mb-2">{player.name}</h1>
                  <p className="text-gold font-bold text-xl flex items-center gap-2">
                    {player.team} 
                    {player.is_active && <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full border border-green-500/50">현역</span>}
                  </p>
               </div>
               {category && (
                 <div className="text-4xl filter drop-shadow-lg">{category.icon}</div>
               )}
             </div>
           </div>
        </div>
        
        <div className="p-6 md:p-10">
          <p className="text-xl text-slate-300 leading-relaxed italic border-l-4 border-gold pl-6 mb-8">
            "{player.description}"
          </p>

          {/* Stats Grid */}
          <h3 className="text-lg font-bold text-gold mb-4 uppercase tracking-widest border-b border-slate-700 pb-2">Career Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {/* Show stats based on category template logic or fallback to raw stats */}
             {(() => {
                // Similar logic to Vote.jsx but simplified for display
                let keysToShow = [];
                if (category?.stat_template && typeof category.stat_template === 'object' && !Array.isArray(category.stat_template)) {
                    const commonKeys = category.stat_template.common || [];
                    const positionKeys = player.position && category.stat_template.positions?.[player.position] 
                                          ? category.stat_template.positions[player.position] 
                                          : [];
                    keysToShow = [...commonKeys, ...positionKeys];
                } else {
                    keysToShow = Object.keys(player.stats || {});
                }

                return keysToShow.map(key => {
                   // Handle GPG key mismatch from DB
                   let actualKey = key;
                   if (key === 'GPG (Goals Per Game)' && !player.stats[key] && player.stats['GPG']) {
                       actualKey = 'GPG';
                   }

                   const val = player.stats?.[actualKey] || "0";
                   const label = statMapping[actualKey] || statMapping[key] || key;
                   
                   // Format value for active players
                   let displayVal = val;
                   const isCumulative = ['Matches', 'Goals', 'Assists', 'Clean Sheets', 'Key Passes', 'Interceptions', 'League Titles', 'Total Trophies', 'Goals Conceded', 'Big Chances Created'].includes(actualKey);
                   if (player.is_active && isCumulative && (typeof val === 'number' || (typeof val === 'string' && /^\d+$/.test(val)))) {
                       displayVal = `${val}+`;
                   }

                   return (
                     <div key={key} className="bg-slate-900 p-4 rounded-xl border border-slate-700 hover:border-gold/50 transition-colors">
                       <span className="block text-xs text-slate-400 uppercase tracking-wider mb-1">{label}</span>
                       <span className="block text-2xl font-bold text-white">{displayVal}</span>
                     </div>
                   );
                });
             })()}
          </div>
        </div>
      </motion.div>

      {/* Comment Section - Wide Layout */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6 md:p-8">
         <CommentSection categoryId={player.category_id} playerId={player.id} />
      </div>
    </div>
  );
};

export default PlayerDetail;
