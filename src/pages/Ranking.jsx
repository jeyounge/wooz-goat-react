
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { motion } from 'framer-motion';

const Ranking = () => {
  const [rankings, setRankings] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // 1. Fetch Categories
      const { data: cats } = await supabase.from('categories').select('*');
      setCategories(cats || []);
      if (cats && cats.length > 0) setActiveTab(cats[0].id);

      // 2. Fetch Players
      const { data: players } = await supabase.from('players').select('*');
      
      // 3. Fetch Votes
      const { data: votes } = await supabase.from('votes').select('*');

      // 4. Calculate Scores
      const scores = {}; // { categoryId: [ { player, score, ... } ] }

      cats.forEach(cat => {
        const catPlayers = players.filter(p => p.category_id === cat.id);
        const catVotes = votes.filter(v => v.category_id === cat.id);

        const playerScores = catPlayers.map(player => {
          let totalScore = 0;
          let firstVotes = 0;
          let secondVotes = 0;
          let thirdVotes = 0;

          catVotes.forEach(v => {
            if (v.pick_1 === player.id) { totalScore += 5; firstVotes++; }
            if (v.pick_2 === player.id) { totalScore += 3; secondVotes++; }
            if (v.pick_3 === player.id) { totalScore += 1; thirdVotes++; }
          });

          return {
            ...player,
            score: totalScore,
            details: { first: firstVotes, second: secondVotes, third: thirdVotes }
          };
        });

        // Sort by Score DESC
        playerScores.sort((a, b) => b.score - a.score);
        scores[cat.id] = playerScores;
      });

      setRankings(scores);

    } catch (e) {
      console.error('Error calculating rankings:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-gold">Crunching Numbers...</div>;

  const currentList = rankings[activeTab] || [];

  return (
    <div className="pb-20">
      <h1 className="text-4xl font-black text-center mb-8 italic tracking-tighter">
        HALL OF <span className="text-gold">FAME</span>
      </h1>

      {/* Category Tabs */}
      <div className="flex justify-center gap-4 mb-8">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`px-6 py-2 rounded-full font-bold transition-all border-2 
              ${activeTab === cat.id 
                ? 'bg-gold text-slate-900 border-gold scale-105 shadow-glow' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-gold hover:text-white'
              }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {/* Ranking List */}
      <div className="space-y-4 max-w-2xl mx-auto">
        {currentList.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative p-4 rounded-xl flex items-center gap-4 border 
              ${index === 0 ? 'bg-gradient-to-r from-yellow-900/40 to-slate-900 border-gold/50 shadow-gold/10 shadow-lg' : 
                index === 1 ? 'bg-slate-800/80 border-slate-500/50' :
                index === 2 ? 'bg-slate-800/60 border-orange-700/50' : 
                'bg-slate-900 border-slate-800'}`}
          >
            {/* Rank Number */}
            <div className={`text-4xl font-black w-12 text-center 
              ${index === 0 ? 'text-gold drop-shadow-md' : 
                index === 1 ? 'text-slate-300' : 
                index === 2 ? 'text-orange-400' : 'text-slate-700'}`}>
              {index + 1}
            </div>

            {/* Profile Image */}
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-700 bg-slate-800 shrink-0">
               <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" 
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=GOAT'; }} />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
               <div className="flex items-center gap-2">
                 <h3 className="font-bold text-lg truncate">{player.name}</h3>
                 {player.is_active && (
                   <span className="text-[10px] bg-green-900/50 text-green-400 px-1.5 py-0.5 rounded border border-green-800">ACTIVE</span>
                 )}
               </div>
               <p className="text-xs text-slate-400 truncate">{player.team}</p>
               
               {/* Vote Bar */}
               <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                  <div style={{ width: `${(player.details.first / (player.details.first + player.details.second + player.details.third || 1)) * 100}%` }} className="bg-gold h-full"></div>
                  <div style={{ width: `${(player.details.second / (player.details.first + player.details.second + player.details.third || 1)) * 100}%` }} className="bg-slate-400 h-full"></div>
                  <div style={{ width: `${(player.details.third / (player.details.first + player.details.second + player.details.third || 1)) * 100}%` }} className="bg-orange-700 h-full"></div>
               </div>
            </div>

            {/* Total Score */}
            <div className="text-right">
              <div className="text-2xl font-black text-white">{player.score.toLocaleString()}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider">Points</div>
            </div>
          </motion.div>
        ))}

        {currentList.length === 0 && (
          <div className="text-center py-10 text-slate-500">
            No votes yet. Be the first to pick the GOAT!
          </div>
        )}
      </div>
    </div>
  );
};

export default Ranking;
