import React, { useState, useEffect, useRef, useCallback } from "react";
import { FaTimes, FaChevronLeft, FaChevronRight, FaTrash } from "react-icons/fa";
import { deleteStoryImg } from "../api";

export default function StoryViewer({ storyGroup, onClose, onDeleted, currentUserId }) {
  const [current,  setCurrent]  = useState(0);
  const [progress, setProgress] = useState(0);
  const [flash,    setFlash]    = useState(false);
  const timerRef = useRef(null);
  const DURATION = 10000, TICK = 50;

  const goNext = useCallback(() => {
    setFlash(true); setTimeout(() => setFlash(false), 200);
    if (current < storyGroup.images.length - 1) { setCurrent(c => c+1); setProgress(0); }
    else onClose();
  }, [current, storyGroup.images.length, onClose]);

  const goPrev = () => {
    if (current > 0) { setFlash(true); setTimeout(() => setFlash(false), 200); setCurrent(c => c-1); setProgress(0); }
  };

  useEffect(() => {
    setProgress(0); clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setProgress(p => { if (p >= 100) { clearInterval(timerRef.current); goNext(); return 100; } return p + (TICK/DURATION)*100; });
    }, TICK);
    return () => clearInterval(timerRef.current);
  }, [current, goNext]);

  const handleDelete = async () => {
    try {
      await deleteStoryImg(storyGroup._id, current);
      const rem = storyGroup.images.length - 1;
      if (rem === 0) { onDeleted(); onClose(); return; }
      onDeleted();
      if (current >= rem) setCurrent(rem - 1);
      setProgress(0);
    } catch {}
  };

  const isOwn = storyGroup.owner._id === currentUserId || storyGroup.owner._id?.toString() === currentUserId?.toString();

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.97)", zIndex:5000, display:"flex", justifyContent:"center", alignItems:"center" }}>
      <div style={{ width:400, height:"88vh", position:"relative", borderRadius:24, overflow:"hidden", boxShadow:"0 0 60px rgba(255,0,127,0.3)" }}>
        <img src={storyGroup.images[current]} alt="story" style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
        {flash && <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.1)", pointerEvents:"none", zIndex:20 }}/>}
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom,rgba(0,0,0,0.6) 0%,transparent 25%,transparent 65%,rgba(0,0,0,0.8) 100%)", pointerEvents:"none" }}/>

        {/* Progress bars */}
        <div style={{ position:"absolute", top:14, left:12, right:12, display:"flex", gap:4, zIndex:10 }}>
          {storyGroup.images.map((_,i) => (
            <div key={i} style={{ flex:1, height:3, background:"rgba(255,255,255,0.25)", borderRadius:3, overflow:"hidden" }}>
              <div style={{ height:"100%", borderRadius:3, background: i<current?"#fff":i===current?"linear-gradient(90deg,#ff007f,#8a2be2)":"transparent", width: i<current?"100%":i===current?`${progress}%`:"0%", transition:"none" }}/>
            </div>
          ))}
        </div>

        {/* Counter */}
        <div style={{ position:"absolute", top:26, left:"50%", transform:"translateX(-50%)", background:"rgba(0,0,0,0.5)", borderRadius:20, padding:"3px 12px", zIndex:11 }}>
          <span style={{ color:"#fff", fontSize:11, fontWeight:700 }}>{current+1} / {storyGroup.images.length}</span>
        </div>

        {/* Header */}
        <div style={{ position:"absolute", top:44, left:12, right:12, display:"flex", alignItems:"center", justifyContent:"space-between", zIndex:10 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <img src={storyGroup.owner.pfp} alt="owner" style={{ width:38, height:38, borderRadius:"50%", border:"2px solid #ff007f", objectFit:"cover" }}/>
            <div>
              <span style={{ color:"#fff", fontWeight:700, fontSize:14, display:"block" }}>{isOwn ? "Your story" : storyGroup.owner.username}</span>
              <span style={{ color:"rgba(255,255,255,0.6)", fontSize:11 }}>{Math.max(0, Math.round((1-progress/100)*(DURATION/1000)))}s left</span>
            </div>
          </div>
          <FaTimes style={{ color:"white", cursor:"pointer", fontSize:18 }} onClick={onClose}/>
        </div>

        {/* Tap zones */}
        <div style={{ position:"absolute", inset:0, display:"flex", zIndex:5 }}>
          <div style={{ flex:1 }} onClick={goPrev}/>
          <div style={{ flex:1 }} onClick={goNext}/>
        </div>

        {/* Buttons */}
        <div style={{ position:"absolute", bottom:22, left:0, right:0, display:"flex", justifyContent:"center", gap:16, zIndex:20 }}>
          <button onClick={goPrev} disabled={current===0} style={{ width:38, height:38, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.2)", background:"rgba(0,0,0,0.4)", color:current===0?"rgba(255,255,255,0.2)":"#fff", cursor:current===0?"default":"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <FaChevronLeft size={13}/>
          </button>
          {isOwn && (
            <button onClick={handleDelete} style={{ width:40, height:40, borderRadius:"50%", border:"1px solid rgba(255,77,77,0.5)", background:"rgba(255,50,50,0.15)", color:"#ff4d4d", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <FaTrash size={13}/>
            </button>
          )}
          <button onClick={goNext} style={{ width:38, height:38, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.2)", background:"rgba(0,0,0,0.4)", color:"#fff", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <FaChevronRight size={13}/>
          </button>
        </div>
      </div>
    </div>
  );
}