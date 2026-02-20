
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const CommentSection = ({ categoryId, playerId }) => {
  const [comments, setComments] = useState([]);
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [playerId]);

  const fetchComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('player_id', playerId)
      .order('created_at', { ascending: false });
    
    if (data) setComments(data);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nickname || !content || !password) return alert('모든 항목을 입력해주세요!');
    
    setSubmitting(true);
    const { error } = await supabase.from('comments').insert([{
      category_id: categoryId,
      player_id: playerId,
      nickname,
      password,
      content
    }]);

    if (!error) {
      setContent('');
      fetchComments(); 
    } else {
      alert('댓글 등록 실패 ㅠㅠ');
    }
    setSubmitting(false);
  };

  return (
    <div className="mt-8 border-t border-slate-700 pt-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span>💬</span> 팬 토론방 ({comments.length})
      </h3>

      {/* Form */}
      <form onSubmit={handleSubmit} className="mb-6 bg-slate-800 p-4 rounded-xl border border-slate-700">
        <div className="flex gap-2 mb-2">
          <input 
            type="text" 
            placeholder="닉네임" 
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            className="w-1/2 p-2 bg-slate-900 border border-slate-700 rounded text-sm text-white focus:border-gold outline-none"
            maxLength={10}
            required
          />
          <input 
            type="password" 
            placeholder="비번(4자리)" 
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-1/2 p-2 bg-slate-900 border border-slate-700 rounded text-sm text-white focus:border-gold outline-none"
            maxLength={8}
            required
          />
        </div>
        <textarea 
          placeholder="왜 이 선수가 GOAT인가요? (매너 채팅 부탁드립니다 🙏)" 
          value={content}
          onChange={e => setContent(e.target.value)}
          className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-sm text-white focus:border-gold outline-none mb-2 min-h-[60px]"
          required
        ></textarea>
        <button 
          type="submit" 
          disabled={submitting}
          className="w-full py-2 bg-slate-700 hover:bg-gold hover:text-slate-900 text-slate-300 font-bold rounded transition-colors text-sm"
        >
          {submitting ? '등록 중...' : '의견 남기기'}
        </button>
      </form>

      {/* List */}
      <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
        {loading ? (
          <div className="text-center text-slate-500 text-sm">불러오는 중...</div>
        ) : comments.length === 0 ? (
          <div className="text-center text-slate-500 text-sm italic py-4 text-slate-600">아직 댓글이 없습니다. 첫 의견을 남겨보세요!</div>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-gold text-sm">{comment.nickname}</span>
                <span className="text-[10px] text-slate-500">{new Date(comment.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-slate-300 break-words whitespace-pre-wrap">{comment.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
