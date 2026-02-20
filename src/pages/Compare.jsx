import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

const POSITIONS = ['FW', 'MF', 'DF', 'GK'];

// Mapping keys for display
const statMapping = {
  "Matches": "경기 수",
  "Goals": "득점",
  "Assists": "어시스트",
  "Ballon d'Or": "발롱도르",
  "World Cup": "월드컵",
  "UCL": "챔피언스리그",
  "League Titles": "리그 우승",
  "Total Trophies": "총 우승",
  "GPG": "경기당 득점",
  "GPG (Goals Per Game)": "경기당 득점",
  "Big Chances Created": "빅찬스 생성",
  "Shot Accuracy (%)": "슛 정확도 (%)",
  "Key Passes": "키패스",
  "Pass Success (%)": "패스 성공률 (%)",
  "Interceptions": "인터셉트",
  "Dribble Success (%)": "드리블 성공률 (%)",
  "Clean Sheets": "클린시트",
  "Tackle Success (%)": "태클 성공률 (%)",
  "Aerial Duels Won (%)": "공중볼 승률 (%)",
  "Save Rate (%)": "선방률 (%)",
  "PK Save Rate (%)": "PK 선방률 (%)",
  "Goals Conceded": "실점"
};

// Define metrics to compare per position for the radar chart
const radarMetrics = {
  'FW': ['GPG', 'Goals', 'Assists', 'Big Chances Created', 'Shot Accuracy (%)'],
  'MF': ['Assists', 'Key Passes', 'Pass Success (%)', 'Interceptions', 'Dribble Success (%)'],
  'DF': ['Clean Sheets', 'Tackle Success (%)', 'Interceptions', 'Aerial Duels Won (%)', 'Matches'],
  'GK': ['Clean Sheets', 'Save Rate (%)', 'PK Save Rate (%)', 'Matches', 'Goals Conceded'] // Note: Goals Conceded lower is better usually, handled carefully
};

// Common stats for the bar comparison
const commonMetrics = [
  'Matches', 'Goals', 'Assists', 'Total Trophies', 'Ballon d\'Or', 'World Cup', 'UCL'
];

const Compare = () => {
  const [activePos, setActivePos] = useState('FW');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Use IDs instead of full player objects to easily persist across re-fetches if needed
  const [player1Id, setPlayer1Id] = useState(null);
  const [player2Id, setPlayer2Id] = useState(null);

  useEffect(() => {
    fetchPlayers();
  }, [activePos]);

  useEffect(() => {
    // Reset selections on position change
    setPlayer1Id(null);
    setPlayer2Id(null);
  }, [activePos]);

  const fetchPlayers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('position', activePos)
        .order('name');
      
      if (error) throw error;
      setPlayers(data || []);
    } catch (e) {
      console.error('Error fetching players:', e);
    } finally {
      setLoading(false);
    }
  };

  const p1 = useMemo(() => players.find(p => p.id === player1Id), [players, player1Id]);
  const p2 = useMemo(() => players.find(p => p.id === player2Id), [players, player2Id]);

  const handleSelectPlayer = (id) => {
    if (player1Id === id) setPlayer1Id(null);
    else if (player2Id === id) setPlayer2Id(null);
    else if (!player1Id) setPlayer1Id(id);
    else if (!player2Id) setPlayer2Id(id);
  };

  // Helper to extract and normalize stats for Radar Chart
  const getRadarData = () => {
    if (!p1 || !p2) return [];

    const metrics = radarMetrics[activePos] || [];
    
    return metrics.map(metric => {
       // Handle name inconsistency for GPG
       let actMetric = metric;
       if (metric === 'GPG') {
          if (!p1.stats?.['GPG'] && p1.stats?.['GPG (Goals Per Game)']) actMetric = 'GPG (Goals Per Game)';
       }

       const p1ValRaw = p1.stats?.[actMetric];
       const p2ValRaw = p2.stats?.[actMetric];

       // Defensive parsing: robust handling of null, undefined, or strings like "40+"
       const p1Val = p1ValRaw != null ? parseFloat(String(p1ValRaw).replace(/[^0-9.]/g, '')) : 0;
       const p2Val = p2ValRaw != null ? parseFloat(String(p2ValRaw).replace(/[^0-9.]/g, '')) : 0;

       // If both are absolutely null/missing, we might still want to show 0 for radar shape,
       // but we could also omit if needed. We'll show 0.
       
       // Max scaling logic for radar chart normalization so axes look consistent
       // For a simple radar chart in recharts, true normalization requires a bit of work if scales differ vastly (e.g. Goals vs %).
       // For now, we plot raw normalized to 100 max if it's a percentage, or just raw if it's cumulative, recognizing radar axes will auto-scale to the max value of the dataset for each axis.
       
       return {
         subject: statMapping[metric] || metric,
         [p1.name]: isNaN(p1Val) ? 0 : p1Val,
         [p2.name]: isNaN(p2Val) ? 0 : p2Val,
         fullMark: 150 // A dummy fullMark, recharts handles auto-scaling per axis if configured, but default Radar doesn't independently scale axes without normalizing data manually.
       };
    });
  };

  const getCommonStatsData = () => {
    if (!p1 || !p2) return [];
    return commonMetrics.map(metric => {
        const v1Raw = p1.stats?.[metric];
        const v2Raw = p2.stats?.[metric];
        
        const v1 = v1Raw != null ? parseFloat(String(v1Raw).replace(/[^0-9.]/g, '')) : null;
        const v2 = v2Raw != null ? parseFloat(String(v2Raw).replace(/[^0-9.]/g, '')) : null;

        return {
          metric,
          subject: statMapping[metric] || metric,
          v1Raw, v2Raw,
          v1, v2
        }
    });
  };

  const radarData = useMemo(() => getRadarData(), [p1, p2, activePos]);
  const commonStatsData = useMemo(() => getCommonStatsData(), [p1, p2]);

  // Render a player card
  const renderPlayerCard = (player, slotNum) => {
    if (!player) {
      return (
        <div className="flex-1 border-2 border-dashed border-slate-700 bg-slate-800/50 rounded-2xl flex flex-col items-center justify-center p-8 min-h-[300px] text-slate-500">
           <span className="text-4xl mb-4 opacity-50">👤</span>
           <p className="font-bold">선수 {slotNum} 선택</p>
           <p className="text-sm mt-2 text-center">아래 목록에서 비교할 선수를 선택해주세요</p>
        </div>
      );
    }

    return (
      <motion.div 
        layoutId={`card-${player.id}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`flex-1 rounded-2xl overflow-hidden shadow-2xl relative border-2 ${slotNum === 1 ? 'border-sky-500' : 'border-rose-500'} bg-slate-800`}
      >
        <button 
           onClick={() => slotNum === 1 ? setPlayer1Id(null) : setPlayer2Id(null)}
           className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 hover:bg-red-500 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
        >
          ✕
        </button>
        <div className="h-64 sm:h-72 relative">
          <img src={player.image_url} alt={player.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
          <div className="absolute bottom-6 left-6 right-6">
            <h2 className="text-3xl font-black italic text-shadow mb-1">{player.name}</h2>
            <p className="text-gold font-bold text-sm tracking-widest uppercase">{player.team}</p>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="pb-24 pt-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-black italic tracking-tight mb-2">
          매치업 <span className="text-gold">비교</span>
        </h1>
        <p className="text-slate-400">포지션별 최고의 선수들을 1:1로 비교해보세요</p>
      </div>

      {/* Position Filters */}
      <div className="flex justify-center gap-2 mb-8 sticky top-[80px] z-30 py-2 bg-slate-900/95 backdrop-blur">
        {POSITIONS.map(pos => (
          <button
            key={pos}
            onClick={() => setActivePos(pos)}
            className={`px-6 py-2 rounded-full text-sm font-bold border transition-all
              ${activePos === pos 
                ? 'bg-gold text-slate-900 border-gold shadow-glow' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'}`}
          >
            {pos}
          </button>
        ))}
      </div>

      {/* Match-up Arena */}
      <div className="flex flex-col md:flex-row gap-6 mb-12 items-center">
        {renderPlayerCard(p1, 1)}
        
        <div className="shrink-0 text-center font-black italic text-4xl md:text-5xl text-slate-600 px-4 py-8">
           <span className="bg-clip-text text-transparent bg-gradient-to-b from-slate-400 to-slate-700">VS</span>
        </div>
        
        {renderPlayerCard(p2, 2)}
      </div>

      {/* Comparison Data Section */}
      {p1 && p2 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 md:p-10 mb-12 shadow-2xl"
        >
          <div className="flex flex-col lg:flex-row gap-12">
            
            {/* Radar Chart */}
            <div className="w-full lg:w-1/2 flex flex-col items-center">
              <h3 className="text-xl font-bold text-gold uppercase tracking-widest mb-6">포지션 주요 스탯</h3>
              <div className="w-full h-[350px] relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 'dataMax']} tick={false} axisLine={false} />
                      <Radar name={p1.name} dataKey={p1.name} stroke="#0ea5e9" strokeWidth={3} fill="#0ea5e9" fillOpacity={0.4} />
                      <Radar name={p2.name} dataKey={p2.name} stroke="#f43f5e" strokeWidth={3} fill="#f43f5e" fillOpacity={0.4} />
                      <RechartsTooltip 
                         contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#f8fafc' }}
                         itemStyle={{ fontWeight: 'bold' }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
              </div>
              <div className="flex gap-6 mt-4 opacity-80 text-sm">
                 <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-sky-500"></span> {p1.name}
                 </div>
                 <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span> {p2.name}
                 </div>
              </div>
            </div>

            {/* Common Stats Bar Comparison */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center">
              <h3 className="text-xl font-bold text-gold uppercase tracking-widest mb-8 text-center lg:text-left">공통 커리어 스탯</h3>
              
              <div className="space-y-6">
                 {commonStatsData.map((stat, idx) => {
                    // Determine winner for highlight
                    let v1Winner = false;
                    let v2Winner = false;

                    if (stat.v1 != null && stat.v2 != null) {
                        if (stat.v1 > stat.v2) v1Winner = true;
                        else if (stat.v2 > stat.v1) v2Winner = true;
                    }

                    // Format display (e.g., active player might have "100+", classic might have null)
                    const displayV1 = stat.v1Raw === null || stat.v1Raw === undefined ? '-' : stat.v1Raw;
                    const displayV2 = stat.v2Raw === null || stat.v2Raw === undefined ? '-' : stat.v2Raw;

                    return (
                        <div key={idx} className="flex items-center justify-between text-base md:text-lg group">
                           {/* P1 Value */}
                           <div className={`w-1/3 text-right font-bold transition-colors ${v1Winner ? 'text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]' : stat.v1Raw == null ? 'text-slate-600' : 'text-slate-300'}`}>
                              {displayV1 === '-' && <span className="text-xs text-slate-500 mr-2 font-normal">기록 없음</span>}
                              {displayV1}
                           </div>
                           
                           {/* Subj */}
                           <div className="w-1/3 text-center text-sm font-bold text-slate-500 group-hover:text-gold transition-colors">
                              {stat.subject}
                           </div>
                           
                           {/* P2 Value */}
                           <div className={`w-1/3 text-left font-bold transition-colors ${v2Winner ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]' : stat.v2Raw == null ? 'text-slate-600' : 'text-slate-300'}`}>
                              {displayV2}
                              {displayV2 === '-' && <span className="text-xs text-slate-500 ml-2 font-normal">기록 없음</span>}
                           </div>
                        </div>
                    )
                 })}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Player Selection Roster */}
      <div className="relative">
         <h3 className="text-lg font-bold text-slate-300 mb-4 px-2 tracking-wide">선수 선택하기</h3>
         <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {loading ? (
                Array.from({ length: 10 }).map((_, idx) => (
                    <div key={idx} className="bg-slate-800/50 rounded-xl h-40 animate-pulse border border-slate-700"></div>
                ))
            ) : (
                players.map(player => {
                    const isSelectedAs1 = player1Id === player.id;
                    const isSelectedAs2 = player2Id === player.id;
                    const isSelected = isSelectedAs1 || isSelectedAs2;
                    const disabled = !isSelected && player1Id && player2Id;

                    return (
                        <motion.button
                           key={player.id}
                           whileHover={!disabled ? { scale: 1.05 } : {}}
                           whileTap={!disabled ? { scale: 0.95 } : {}}
                           onClick={() => !disabled || isSelected ? handleSelectPlayer(player.id) : null}
                           className={`relative rounded-xl overflow-hidden h-40 border-2 transition-all flex flex-col
                              ${isSelectedAs1 ? 'border-sky-500 ring-2 ring-sky-500/50 opacity-100' :
                                isSelectedAs2 ? 'border-rose-500 ring-2 ring-rose-500/50 opacity-100' :
                                disabled ? 'border-slate-800 opacity-40 cursor-not-allowed grayscale' :
                                'border-slate-700 hover:border-slate-500 opacity-100'}
                           `}
                        >
                            <div className="absolute inset-0 bg-slate-900 pointer-events-none"></div>
                            
                            {/* Player Headshot wrapper */}
                            <div className="h-full w-full relative">
                                <img 
                                    src={player.image_url} 
                                    alt={player.name} 
                                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[120%] object-cover object-bottom"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                            </div>
                            
                            <div className="absolute bottom-0 inset-x-0 p-2 text-center bg-slate-900/80 backdrop-blur-sm">
                                <p className="font-bold text-sm truncate">{player.name}</p>
                            </div>

                            {/* Badge */}
                            {isSelected && (
                                <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow-lg
                                   ${isSelectedAs1 ? 'bg-sky-500 text-white' : 'bg-rose-500 text-white'}
                                `}>
                                    {isSelectedAs1 ? '1' : '2'}
                                </div>
                            )}
                        </motion.button>
                    );
                })
            )}
         </div>
      </div>
    </div>
  );
};

export default Compare;
