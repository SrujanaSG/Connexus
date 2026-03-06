import React, { useState } from "react";
import { FaHeart, FaRegHeart, FaRegComment, FaTimes, FaTrash } from "react-icons/fa";
import { likePost, addComment as apiAddComment, deletePost as apiDeletePost } from "../api";
import { useAuth } from "../context/AuthContext";

export default function PostModal({ post: init, onClose, onDelete, onUpdate }) {
  const { user } = useAuth();
  const [post, setPost]     = useState(init);
  const [text, setText]     = useState("");

  const isOwn   = (post.owner._id || post.owner)?.toString() === user._id?.toString();
  const liked   = (post.likes||[]).some(id => (id._id||id)?.toString() === user._id?.toString());
  const likeCount = (post.likes||[]).length;

  const handleLike = async () => {
    try {
      const res = await likePost(post._id);
      const updated = { ...post, likes: res.data.liked ? [...(post.likes||[]), user._id] : (post.likes||[]).filter(id => (id._id||id)?.toString() !== user._id?.toString()) };
      setPost(updated); onUpdate && onUpdate(updated);
    } catch {}
  };

  const handleComment = async () => {
    if (!text.trim()) return;
    try {
      const res = await apiAddComment(post._id, text.trim());
      const updated = { ...post, comments: [...(post.comments||[]), res.data] };
      setPost(updated); onUpdate && onUpdate(updated); setText("");
    } catch {}
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try { await apiDeletePost(post._id); onDelete(post._id); onClose(); } catch {}
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:5000, display:"flex", justifyContent:"center", alignItems:"center" }} onClick={onClose}>
      <div style={{ width:560, maxHeight:"92vh", background:"var(--bg-card)", borderRadius:20, overflow:"hidden", border:"1px solid var(--border)", boxShadow:"0 0 60px rgba(255,0,127,0.2)", display:"flex", flexDirection:"column" }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", borderBottom:"1px solid var(--border)", flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <img src={post.owner.pfp} alt="owner" style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover", border:"2px solid var(--neon-pink)" }}/>
            <b style={{ color:"var(--text-main)", fontSize:15 }}>{post.owner.username}</b>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            {isOwn && <button onClick={handleDelete} style={{ background:"rgba(255,50,50,0.1)", border:"1px solid rgba(255,77,77,0.35)", borderRadius:8, padding:"6px 10px", color:"#ff4d4d", cursor:"pointer", display:"flex", alignItems:"center", gap:6, fontSize:13 }}><FaTrash size={11}/> Delete</button>}
            <FaTimes style={{ color:"var(--text-main)", cursor:"pointer", fontSize:19 }} onClick={onClose}/>
          </div>
        </div>
        {/* Image */}
        <img src={post.url} alt="post" style={{ width:"100%", maxHeight:420, objectFit:"cover", flexShrink:0 }}/>
        {/* Actions */}
        <div style={{ padding:"12px 16px", flex:1, overflowY:"auto", display:"flex", flexDirection:"column" }}>
          <div style={{ display:"flex", gap:18, fontSize:22, marginBottom:8 }}>
            <span onClick={handleLike} style={{ cursor:"pointer" }}>{liked ? <FaHeart color="#ff007f"/> : <FaRegHeart color="var(--text-main)"/>}</span>
            <FaRegComment color="var(--text-main)"/>
          </div>
          <b style={{ color:"var(--text-main)", fontSize:14, marginBottom:8 }}>{likeCount} like{likeCount !== 1 ? "s" : ""}</b>
          {post.caption && <p style={{ color:"var(--text-main)", fontSize:13, marginBottom:10 }}><b style={{ color:"var(--neon-pink)" }}>{post.owner.username}</b> {post.caption}</p>}
          <div style={{ flex:1, overflowY:"auto", marginBottom:10 }}>
            {(post.comments||[]).map((c,i) => (
              <p key={i} style={{ color:"var(--text-main)", fontSize:13, marginBottom:6 }}><b style={{ color:"var(--neon-pink)" }}>{c.username}</b> {c.text}</p>
            ))}
          </div>
          <div style={{ display:"flex", gap:8, borderTop:"1px solid var(--border)", paddingTop:10 }}>
            <input placeholder="Add a comment..." value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key==="Enter" && handleComment()}
              style={{ flex:1, padding:"9px 12px", borderRadius:9, border:"1px solid var(--border)", background:"var(--bg-deep)", color:"var(--text-main)", outline:"none", fontSize:13 }}/>
            <button onClick={handleComment} style={{ padding:"9px 16px", borderRadius:9, border:"none", background:"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", color:"#fff", fontWeight:700, cursor:"pointer" }}>Post</button>
          </div>
        </div>
      </div>
    </div>
  );
}