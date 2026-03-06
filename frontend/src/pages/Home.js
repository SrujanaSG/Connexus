import React, { useState, useEffect, useRef, useCallback } from "react";
import { FaHome, FaUserCircle, FaPaperPlane, FaRegHeart, FaHeart, FaRegComment, FaPlusSquare, FaTimes, FaBell, FaSignOutAlt, FaChevronLeft, FaVideo, FaCamera, FaVolumeMute, FaVolumeUp, FaPlay, FaTrash, FaCog, FaUserPlus, FaUserCheck } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import StoryViewer   from "../components/StoryViewer";
import PostModal     from "../components/PostModal";
import SettingsPanel from "../components/SettingsPanel";
import { getPosts, getReels, getMyPosts, createPost, deletePost, likePost, addComment, getStories, addStory, deleteAllStories, getUsers, getMessages, sendMessage as apiSendMessage, followUser } from "../api";

const REEL_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
];

function ReelCard({ reel, index, onLike, currentUserId }) {
  const videoRef    = useRef(null);
  const wrapRef     = useRef(null);
  const playPromise = useRef(null);
  const [muted,   setMuted]   = useState(true);
  const [playing, setPlaying] = useState(false);
  const [loaded,  setLoaded]  = useState(false);

  const videoSrc = reel.url && reel.url.startsWith("http") ? reel.url : REEL_VIDEOS[index % REEL_VIDEOS.length];
  const liked    = (reel.likes || []).some(id => (id._id || id)?.toString() === currentUserId?.toString());

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (videoRef.current) {
          playPromise.current = videoRef.current.play();
          if (playPromise.current) {
            playPromise.current.then(() => setPlaying(true)).catch(() => {});
          }
        }
      } else {
        if (playPromise.current) {
          playPromise.current.then(() => { videoRef.current?.pause(); setPlaying(false); }).catch(() => {});
        } else {
          videoRef.current?.pause();
          setPlaying(false);
        }
      }
    }, { threshold: 0.6 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      playPromise.current = videoRef.current.play();
      if (playPromise.current) playPromise.current.then(() => setPlaying(true)).catch(() => {});
    } else {
      if (playPromise.current) {
        playPromise.current.then(() => { videoRef.current?.pause(); setPlaying(false); }).catch(() => {});
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
    }
  };

  return (
    <div ref={wrapRef} style={{ position:"relative", width:380, height:"88vh", background:"#000", borderRadius:18, overflow:"hidden", marginBottom:20, boxShadow:"0 8px 40px rgba(0,0,0,0.6)", flexShrink:0 }}>
      <video ref={videoRef} src={videoSrc} loop playsInline muted={muted} preload="auto"
        onLoadedData={() => setLoaded(true)}
        style={{ width:"100%", height:"100%", objectFit:"cover", cursor:"pointer" }}
        onClick={togglePlay}/>
      {!playing && loaded && (
        <div onClick={togglePlay} style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.2)", cursor:"pointer" }}>
          <div style={{ width:64, height:64, borderRadius:"50%", background:"rgba(255,255,255,0.2)", backdropFilter:"blur(10px)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <FaPlay color="white" size={24} style={{ marginLeft:4 }}/>
          </div>
        </div>
      )}
      {!loaded && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"#111" }}>
          <div style={{ width:40, height:40, borderRadius:"50%", border:"3px solid #8a2be2", borderTopColor:"#ff007f", animation:"spin 0.8s linear infinite" }}/>
        </div>
      )}
      <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom,transparent 40%,rgba(0,0,0,0.85) 100%)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:90, left:16, pointerEvents:"none" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
          <img src={reel.owner?.pfp} alt="o" style={{ width:40, height:40, borderRadius:"50%", border:"2px solid #ff007f", objectFit:"cover" }}/>
          <p style={{ color:"#fff", fontWeight:700, fontSize:15, textShadow:"0 2px 8px rgba(0,0,0,0.8)" }}>{reel.owner?.username}</p>
        </div>
        <p style={{ color:"rgba(255,255,255,0.9)", fontSize:13, maxWidth:250 }}>{reel.caption || "Connexus Reel ✨"}</p>
      </div>
      <div style={{ position:"absolute", right:14, bottom:80, display:"flex", flexDirection:"column", alignItems:"center", gap:20 }} onClick={e => e.stopPropagation()}>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div onClick={() => onLike(reel._id)} style={{ width:46, height:46, borderRadius:"50%", background:"rgba(0,0,0,0.4)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            {liked ? <FaHeart color="#ff007f" size={22}/> : <FaRegHeart color="#fff" size={22}/>}
          </div>
          <span style={{ color:"#fff", fontSize:12, fontWeight:600 }}>{(reel.likes||[]).length}</span>
        </div>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div style={{ width:46, height:46, borderRadius:"50%", background:"rgba(0,0,0,0.4)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <FaRegComment color="#fff" size={20}/>
          </div>
          <span style={{ color:"#fff", fontSize:12, fontWeight:600 }}>{(reel.comments||[]).length}</span>
        </div>
        <div onClick={() => setMuted(m => !m)} style={{ width:46, height:46, borderRadius:"50%", background:"rgba(0,0,0,0.4)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
          {muted ? <FaVolumeMute color="#fff" size={20}/> : <FaVolumeUp color="#fff" size={20}/>}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user, logout, updateProfile } = useAuth();
  const { customBg, bgMode } = useTheme();

  const [page,         setPage]         = useState("home");
  const [posts,        setPosts]        = useState([]);
  const [reels,        setReels]        = useState([]);
  const [myPosts,      setMyPosts]      = useState([]);
  const [stories,      setStories]      = useState([]);
  const [users,        setUsers]        = useState([]);
  const [messages,     setMessages]     = useState([]);
  const [activeChat,   setActiveChat]   = useState(null);
  const [viewStory,    setViewStory]    = useState(null);
  const [viewPost,     setViewPost]     = useState(null);
  const [showCreate,   setShowCreate]   = useState(false);
  const [createType,   setCreateType]   = useState("post");
  const [createFile,   setCreateFile]   = useState(null);
  const [sharePost,    setSharePost]    = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showEdit,     setShowEdit]     = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editPfp,      setEditPfp]      = useState("");
  const [dmInput,      setDmInput]      = useState("");
  const [commentText,  setCommentText]  = useState({});
  const [myFollowing,  setMyFollowing]  = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [reelsLoading, setReelsLoading] = useState(false);

  const postsPageRef = useRef(1);
  const reelsPageRef = useRef(1);
  const postsEndRef  = useRef(null);
  const reelsEndRef  = useRef(null);
  const pfpRef       = useRef(null);
  const msgsEndRef   = useRef(null);

  useEffect(() => {
    loadPosts(1, true);
    loadStories();
    loadUsers();
    if (user?.following) setMyFollowing(user.following.map(f => (f._id || f)?.toString()));
  }, []); // eslint-disable-line

  useEffect(() => {
    if (page === "reels")   { setReels([]); reelsPageRef.current = 1; loadReels(1, true); }
    if (page === "profile") loadMyPosts();
  }, [page]); // eslint-disable-line

  useEffect(() => { if (activeChat) loadMessages(activeChat._id); }, [activeChat]); // eslint-disable-line
  useEffect(() => { msgsEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const loadPosts = async (p = 1, reset = false) => {
    if (postsLoading) return;
    setPostsLoading(true);
    try { const r = await getPosts(p); setPosts(prev => reset ? r.data : [...prev, ...r.data]); }
    catch (e) { console.error(e); }
    finally { setPostsLoading(false); }
  };

  const loadReels = async (p = 1, reset = false) => {
    if (reelsLoading) return;
    setReelsLoading(true);
    try { const r = await getReels(p); setReels(prev => reset ? r.data : [...prev, ...r.data]); }
    catch (e) { console.error(e); }
    finally { setReelsLoading(false); }
  };

  const loadStories  = async () => { try { const r = await getStories();  setStories(r.data);  } catch (e) { console.error(e); } };
  const loadMyPosts  = async () => { try { const r = await getMyPosts();  setMyPosts(r.data);  } catch {} };
  const loadUsers    = async () => { try { const r = await getUsers();    setUsers(r.data);    } catch {} };
  const loadMessages = async (uid) => { try { const r = await getMessages(uid); setMessages(r.data); } catch (e) { console.error(e); } };

  // Infinite scroll posts
  useEffect(() => {
    if (page !== "home") return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !postsLoading) { postsPageRef.current += 1; loadPosts(postsPageRef.current); }
    }, { threshold: 0.1 });
    const el = postsEndRef.current; if (el) obs.observe(el);
    return () => { if (el) obs.unobserve(el); };
  }, [page, postsLoading]); // eslint-disable-line

  // Infinite scroll reels — loops forever
  useEffect(() => {
    if (page !== "reels") return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reelsLoading) {
        reelsPageRef.current += 1;
        getReels(reelsPageRef.current).then(r => {
          if (r.data.length === 0) {
            reelsPageRef.current = 1;
            getReels(1).then(r2 => setReels(prev => [...prev, ...r2.data])).catch(() => {});
          } else {
            setReels(prev => [...prev, ...r.data]);
          }
        }).catch(() => {});
      }
    }, { threshold: 0.1 });
    const el = reelsEndRef.current; if (el) obs.observe(el);
    return () => { if (el) obs.unobserve(el); };
  }, [page, reelsLoading]); // eslint-disable-line

  const handleLike = async (postId) => {
    try {
      const res = await likePost(postId);
      const upd = p => p._id === postId ? { ...p, likes: res.data.liked ? [...(p.likes||[]), user._id] : (p.likes||[]).filter(id => (id._id||id)?.toString() !== user._id?.toString()) } : p;
      setPosts(prev => prev.map(upd)); setMyPosts(prev => prev.map(upd));
      if (viewPost?._id === postId) setViewPost(prev => upd(prev));
    } catch {}
  };

  const handleReelLike = async (id) => {
    try {
      const res = await likePost(id);
      setReels(prev => prev.map(r => r._id === id ? { ...r, likes: res.data.liked ? [...(r.likes||[]), user._id] : (r.likes||[]).filter(x => (x._id||x)?.toString() !== user._id?.toString()) } : r));
    } catch {}
  };

  const handleDeletePost = async (id) => {
    try {
      await deletePost(id);
      setPosts(prev => prev.filter(p => p._id !== id));
      setMyPosts(prev => prev.filter(p => p._id !== id));
      if (viewPost?._id === id) setViewPost(null);
    } catch {}
  };

  const handleComment = async (postId) => {
    const text = (commentText[postId] || "").trim(); if (!text) return;
    try {
      const res = await addComment(postId, text);
      const upd = p => p._id === postId ? { ...p, comments: [...(p.comments||[]), res.data] } : p;
      setPosts(prev => prev.map(upd)); setMyPosts(prev => prev.map(upd));
      if (viewPost?._id === postId) setViewPost(prev => upd(prev));
      setCommentText(prev => ({ ...prev, [postId]: "" }));
    } catch {}
  };

  const handleFollow = async (targetId) => {
    try {
      const res = await followUser(targetId);
      if (res.data.following) setMyFollowing(prev => [...prev, targetId.toString()]);
      else setMyFollowing(prev => prev.filter(id => id !== targetId.toString()));
    } catch {}
  };

  const handleCreateUpload = () => {
    if (!createFile) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const url = reader.result;
        if (createType === "story") { await addStory(url); loadStories(); }
        else { const r = await createPost({ url, type: createType }); if (createType === "post") setPosts(prev => [r.data, ...prev]); else setReels(prev => [r.data, ...prev]); }
        setShowCreate(false); setCreateFile(null);
      } catch (e) { console.error(e); }
    };
    reader.readAsDataURL(createFile);
  };

  const handleSendMessage = async () => {
    if (!dmInput.trim() || !activeChat) return;
    try {
      const res = await apiSendMessage({ to: activeChat._id, type: "text", text: dmInput.trim() });
      setMessages(prev => [...prev, res.data]);
      setDmInput("");
    } catch (e) { console.error(e); }
  };

  const handleSharePost = async (friend) => {
    try {
      const res = await apiSendMessage({ to: friend._id, type: "post", postUrl: sharePost.url });
      if (activeChat?._id === friend._id) setMessages(prev => [...prev, res.data]);
      setSharePost(null);
    } catch {}
  };

  const saveProfile = async () => {
    try { await updateProfile({ username: editUsername, pfp: editPfp }); setShowEdit(false); } catch {}
  };

  const getBgStyle = useCallback(() => {
    if (!customBg || customBg.value === "none") return {};
    if (customBg.type === "image") return { backgroundImage: `url(${customBg.value})`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" };
    return { backgroundColor: customBg.value };
  }, [customBg]);

  const hasActiveBg = customBg && customBg.value !== "none";
  const isFullBg    = hasActiveBg && bgMode === "full";
  const isFeedBg    = hasActiveBg && bgMode === "feed";
  const isFollowing = (uid) => myFollowing.includes(uid?.toString());
  const myId        = user._id?.toString();
  const spin        = { width:32, height:32, borderRadius:"50%", border:"3px solid var(--neon-purple)", borderTopColor:"var(--neon-pink)", animation:"spin 0.8s linear infinite" };

  return (
    <div className="app-shell" style={isFullBg ? getBgStyle() : {}}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes createPop{from{transform:scale(0.9) translateY(16px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}`}</style>
      {isFullBg && customBg.type === "image" && <div style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none", background:"rgba(0,0,0,0.35)" }}/>}

      {/* SIDEBAR */}
      <nav className={`side-nav${isFullBg ? " glass" : ""}`}>
        <span className="brand-logo">Connexus</span>
        <div className={`nav-item${page==="home"    ? " active":""}`} onClick={() => setPage("home")}   ><FaHome/><span>Home</span></div>
        <div className="nav-item" onClick={() => setShowCreate(true)}><FaPlusSquare/><span>Create</span></div>
        <div className={`nav-item${page==="reels"   ? " active":""}`} onClick={() => setPage("reels")}  ><FaVideo/><span>Reels</span></div>
        <div className={`nav-item${page==="notif"   ? " active":""}`} onClick={() => setPage("notif")}  ><FaBell/><span>Friends</span></div>
        <div className={`nav-item${page==="profile" ? " active":""}`} onClick={() => setPage("profile")}><FaUserCircle/><span>Profile</span></div>
        <div style={{ marginTop:"auto", display:"flex", flexDirection:"column", gap:3, paddingTop:12 }}>
          {showSettings && <SettingsPanel/>}
          <div className={`nav-item${showSettings ? " active":""}`} onClick={() => setShowSettings(s => !s)}><FaCog/><span>Settings</span></div>
          <div className="nav-item" style={{ color:"#ff4d4d" }} onClick={logout}><FaSignOutAlt/><span>Logout</span></div>
        </div>
      </nav>

      {/* FEED */}
      <main className="feed-view" style={isFeedBg ? { ...getBgStyle(), backgroundAttachment:"local" } : {}}>
        <div className="feed-content">

          {/* HOME PAGE */}
          {page === "home" && (
            <>
              {/* Stories */}
              <div style={{ display:"flex", gap:14, paddingBottom:18, overflowX:"auto", marginBottom:20, scrollbarWidth:"none" }}>
                {stories.length === 0 && <p style={{ color:"var(--text-muted)", fontSize:13, padding:"10px 0", whiteSpace:"nowrap" }}>No stories yet — create one!</p>}
                {stories.map(s => {
                  const isOwn = (s.owner._id || s.owner)?.toString() === myId;
                  return (
                    <div key={s._id} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5, flexShrink:0 }}>
                      <div style={{ position:"relative" }}>
                        <div onClick={() => setViewStory(s)} style={{ width:68, height:68, padding:3, background:"var(--insta-grad)", borderRadius:"50%", cursor:"pointer" }}>
                          <img src={s.owner.pfp} alt="s" style={{ width:"100%", height:"100%", borderRadius:"50%", border:"3px solid var(--bg-card)", objectFit:"cover" }}/>
                        </div>
                        {isOwn && (
                          <div onClick={async () => { if (window.confirm("Delete all your stories?")) { await deleteAllStories(s._id); loadStories(); }}}
                            style={{ position:"absolute", top:-3, right:-3, width:20, height:20, borderRadius:"50%", background:"#ff4d4d", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", border:"2px solid var(--bg-card)", zIndex:10 }}>
                            <FaTimes color="#fff" size={8}/>
                          </div>
                        )}
                      </div>
                      <span style={{ color:"var(--text-main)", fontSize:10, maxWidth:68, textAlign:"center", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                        {isOwn ? "Your story" : s.owner.username}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Posts */}
              {posts.length === 0 && !postsLoading && (
                <div style={{ textAlign:"center", padding:"60px 0", color:"var(--text-muted)" }}>
                  <p style={{ fontSize:40, marginBottom:12 }}>📸</p>
                  <p style={{ fontSize:15, marginBottom:8 }}>No posts yet!</p>
                  <p style={{ fontSize:13 }}>Run <code style={{ background:"var(--bg-card)", padding:"2px 8px", borderRadius:6, color:"var(--neon-pink)" }}>npm run seed</code> in the backend folder.</p>
                </div>
              )}

              {posts.map(p => {
                const liked = (p.likes||[]).some(id => (id._id||id)?.toString() === myId);
                const isOwn = (p.owner?._id || p.owner)?.toString() === myId;
                return (
                  <div key={p._id} className={`post-card${isFullBg ? " glass" : ""}`}>
                    <div style={{ padding:"12px 14px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        <img src={p.owner?.pfp} alt="o" style={{ width:38, height:38, borderRadius:"50%", objectFit:"cover", border:"2px solid var(--neon-pink)" }}/>
                        <div>
                          <b style={{ color:"var(--text-main)", fontSize:14 }}>{p.owner?.username}</b>
                          {p.caption && <p style={{ color:"var(--text-muted)", fontSize:11, marginTop:1 }}>{p.caption}</p>}
                        </div>
                      </div>
                      {isOwn && (
                        <button onClick={() => handleDeletePost(p._id)} style={{ background:"rgba(255,50,50,0.1)", border:"1px solid rgba(255,77,77,0.3)", borderRadius:7, padding:"5px 9px", color:"#ff4d4d", cursor:"pointer" }}>
                          <FaTrash size={10}/>
                        </button>
                      )}
                    </div>
                    <img src={p.url} alt="post" style={{ width:"100%", cursor:"pointer", display:"block", maxHeight:520, objectFit:"cover" }}
                      onDoubleClick={() => handleLike(p._id)} onClick={() => setViewPost(p)}/>
                    <div style={{ padding:"10px 14px" }}>
                      <div style={{ display:"flex", gap:16, fontSize:22, marginBottom:7 }}>
                        <span onClick={() => handleLike(p._id)} style={{ cursor:"pointer" }}>{liked ? <FaHeart color="#ff007f"/> : <FaRegHeart color="var(--text-main)"/>}</span>
                        <FaRegComment color="var(--text-main)" style={{ cursor:"pointer" }} onClick={() => setViewPost(p)}/>
                        <FaPaperPlane color="var(--text-main)" style={{ cursor:"pointer" }} onClick={() => setSharePost(p)}/>
                      </div>
                      <b style={{ color:"var(--text-main)", fontSize:13 }}>{(p.likes||[]).length} like{(p.likes||[]).length !== 1 ? "s" : ""}</b>
                      <div style={{ marginTop:6 }}>
                        {(p.comments||[]).slice(-2).map((c, i) => (
                          <p key={i} style={{ color:"var(--text-main)", fontSize:13, marginBottom:3 }}><b style={{ color:"var(--neon-pink)" }}>{c.username}</b> {c.text}</p>
                        ))}
                      </div>
                      <div style={{ display:"flex", gap:8, marginTop:9 }}>
                        <input placeholder="Add a comment..." value={commentText[p._id] || ""} onChange={e => setCommentText(prev => ({ ...prev, [p._id]: e.target.value }))}
                          onKeyDown={e => e.key === "Enter" && handleComment(p._id)}
                          style={{ flex:1, padding:"7px 10px", borderRadius:8, border:"1px solid var(--border)", background:"var(--bg-deep)", color:"var(--text-main)", outline:"none", fontSize:13 }}/>
                        <button onClick={() => handleComment(p._id)} style={{ padding:"7px 14px", borderRadius:8, border:"none", background:"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", color:"#fff", fontWeight:700, cursor:"pointer" }}>Post</button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div ref={postsEndRef} style={{ height:60, display:"flex", justifyContent:"center", alignItems:"center" }}>
                {postsLoading && <div style={spin}/>}
              </div>
            </>
          )}

          {/* REELS PAGE */}
          {page === "reels" && (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", paddingTop:8 }}>
              {reels.length === 0 && !reelsLoading && (
                <div style={{ textAlign:"center", padding:"60px 0", color:"var(--text-muted)" }}>
                  <p style={{ fontSize:40, marginBottom:12 }}>🎬</p>
                  <p>No reels yet. Run the seed script!</p>
                </div>
              )}
              {reels.map((r, i) => (
                <ReelCard key={`${r._id}-${i}`} reel={r} index={i} onLike={handleReelLike} currentUserId={myId}/>
              ))}
              <div ref={reelsEndRef} style={{ height:60, display:"flex", justifyContent:"center", alignItems:"center" }}>
                {reelsLoading && <div style={spin}/>}
              </div>
            </div>
          )}

          {/* FRIENDS PAGE */}
          {page === "notif" && (
            <div>
              <h1 style={{ marginBottom:6, color:"var(--text-main)", fontSize:24, fontWeight:800 }}>Friends</h1>
              <p style={{ color:"var(--text-muted)", fontSize:13, marginBottom:24 }}>People on Connexus</p>
              {users.map(u => (
                <div key={u._id} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 0", borderBottom:"1px solid var(--border)" }}>
                  <img src={u.pfp} alt="u" style={{ width:52, height:52, borderRadius:"50%", objectFit:"cover", border:"2px solid var(--border)" }}/>
                  <div style={{ flex:1 }}>
                    <b style={{ color:"var(--text-main)", fontSize:15 }}>{u.username}</b>
                    {u.bio && <p style={{ color:"var(--text-muted)", fontSize:12, marginTop:2 }}>{u.bio}</p>}
                    <p style={{ color:"var(--text-muted)", fontSize:11, marginTop:3 }}>
                      <b style={{ color:"var(--text-main)" }}>{u.followers?.length || 0}</b> followers · <b style={{ color:"var(--text-main)" }}>{u.following?.length || 0}</b> following
                    </p>
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={() => { setActiveChat(u); }} style={{ padding:"7px 12px", borderRadius:20, border:"1px solid var(--border)", background:"var(--bg-card)", color:"var(--text-main)", fontSize:13, cursor:"pointer" }}>💬</button>
                    <button onClick={() => handleFollow(u._id)} style={{ padding:"7px 16px", borderRadius:20, border: isFollowing(u._id) ? "1px solid var(--border)" : "none", background: isFollowing(u._id) ? "var(--bg-deep)" : "linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", color: isFollowing(u._id) ? "var(--text-muted)" : "#fff", fontWeight:700, fontSize:13, cursor:"pointer", display:"flex", alignItems:"center", gap:6 }}>
                      {isFollowing(u._id) ? <><FaUserCheck size={11}/> Following</> : <><FaUserPlus size={11}/> Follow</>}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PROFILE PAGE */}
          {page === "profile" && (
            <div>
              <div style={{ display:"flex", gap:40, alignItems:"center", padding:"36px 0 28px" }}>
                <img src={user.pfp} alt="pfp" style={{ width:140, height:140, borderRadius:"50%", border:"4px solid var(--neon-pink)", objectFit:"cover" }}/>
                <div>
                  <h2 style={{ fontSize:26, color:"var(--text-main)", marginBottom:4 }}>{user.username}</h2>
                  {user.email && <p style={{ color:"var(--text-muted)", fontSize:13, marginBottom:10 }}>{user.email}</p>}
                  <div className="p-stats">
                    <span><b>{myPosts.length}</b> posts</span>
                    <span><b>{user.followers?.length || 0}</b> followers</span>
                    <span><b>{user.following?.length || 0}</b> following</span>
                  </div>
                  <button className="auth-btn" style={{ width:140, marginTop:8 }} onClick={() => { setEditUsername(user.username); setEditPfp(user.pfp); setShowEdit(true); }}>
                    Edit Profile
                  </button>
                </div>
              </div>
              {myPosts.length === 0 && <p style={{ color:"var(--text-muted)", textAlign:"center", marginTop:40, fontSize:14 }}>No posts yet. Create your first post!</p>}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:3 }}>
                {myPosts.map(p => (
                  <div key={p._id} className="post-thumb" onClick={() => setViewPost(p)}>
                    <img src={p.url} alt="p" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
                    <div className="post-overlay">
                      <span style={{ color:"#fff", display:"flex", alignItems:"center", gap:5, fontWeight:700 }}><FaHeart color="#fff" size={14}/>{(p.likes||[]).length}</span>
                      <span style={{ color:"#fff", display:"flex", alignItems:"center", gap:5, fontWeight:700 }}><FaRegComment color="#fff" size={14}/>{(p.comments||[]).length}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* DM SIDEBAR */}
      <aside className={`dm-sidebar${isFullBg ? " glass" : ""}`}>
        {!activeChat ? (
          <>
            <div style={{ padding:"20px", borderBottom:"1px solid var(--border)" }}>
              <h3 style={{ color:"var(--text-main)", fontSize:16, fontWeight:700 }}>Messages</h3>
            </div>
            <div style={{ flex:1, overflowY:"auto" }}>
              {users.length === 0 && <p style={{ color:"var(--text-muted)", textAlign:"center", marginTop:40, fontSize:13 }}>No users yet</p>}
              {users.map(u => (
                <div key={u._id} className="dm-row" onClick={() => setActiveChat(u)}>
                  <img src={u.pfp} alt="u" style={{ width:44, height:44, borderRadius:"50%", objectFit:"cover", border:"2px solid var(--border)" }}/>
                  <div>
                    <b style={{ color:"var(--text-main)", fontSize:14 }}>{u.username}</b>
                    <p style={{ fontSize:12, color:"var(--text-muted)", marginTop:2 }}>Tap to message</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
            <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)", display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
              <FaChevronLeft onClick={() => setActiveChat(null)} style={{ cursor:"pointer", color:"var(--text-main)", fontSize:16 }}/>
              <img src={activeChat.pfp} alt="c" style={{ width:34, height:34, borderRadius:"50%", objectFit:"cover" }}/>
              <b style={{ color:"var(--text-main)", fontSize:14 }}>{activeChat.username}</b>
            </div>
            <div style={{ flex:1, padding:"12px", display:"flex", flexDirection:"column", gap:8, overflowY:"auto" }}>
              {messages.length === 0 && <p style={{ color:"var(--text-muted)", textAlign:"center", fontSize:13, marginTop:20 }}>No messages yet. Say hi! 👋</p>}
              {messages.map((m, i) => {
                const isMine = m.from === myId || m.from?.toString() === myId;
                return m.type === "text"
                  ? <div key={i} style={{ background: isMine ? "linear-gradient(45deg,var(--neon-pink),var(--neon-purple))" : "var(--bg-deep)", color:"white", padding:"9px 13px", borderRadius:"14px", alignSelf: isMine ? "flex-end" : "flex-start", maxWidth:"80%", fontSize:13, wordBreak:"break-word" }}>{m.text}</div>
                  : <div key={i} style={{ alignSelf:"flex-start", maxWidth:"80%" }}>
                      <p style={{ color:"var(--text-muted)", fontSize:11, marginBottom:4 }}>Shared a post:</p>
                      <img src={m.postUrl} alt="shared" style={{ width:140, borderRadius:10, display:"block" }}/>
                    </div>;
              })}
              <div ref={msgsEndRef}/>
            </div>
            <div style={{ padding:"12px", borderTop:"1px solid var(--border)", flexShrink:0 }}>
              <div style={{ display:"flex", gap:8 }}>
                <input placeholder="Type a message..." value={dmInput} onChange={e => setDmInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSendMessage()}
                  style={{ flex:1, padding:"9px 12px", borderRadius:10, border:"1px solid var(--border)", background:"var(--bg-deep)", color:"var(--text-main)", outline:"none", fontSize:13 }}/>
                <button onClick={handleSendMessage} style={{ padding:"9px 14px", borderRadius:10, border:"none", background:"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", color:"#fff", fontWeight:700, cursor:"pointer" }}>Send</button>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* CREATE MODAL */}
      {showCreate && (
        <div style={{ position:"fixed", inset:0, zIndex:4000, background:"rgba(0,0,0,0.8)", backdropFilter:"blur(12px)", display:"flex", justifyContent:"center", alignItems:"center" }}>
          <div style={{ width:340, background:"rgba(15,8,30,0.97)", border:"1px solid rgba(255,0,127,0.25)", borderRadius:22, padding:28, animation:"createPop 0.25s ease" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <h2 style={{ color:"#fff", fontSize:17, fontWeight:800, margin:0 }}>✨ Create</h2>
              <FaTimes style={{ color:"#b19cd9", cursor:"pointer", fontSize:17 }} onClick={() => { setShowCreate(false); setCreateFile(null); }}/>
            </div>
            <div style={{ display:"flex", gap:6, marginBottom:18 }}>
              {["post","story","reel"].map(t => (
                <button key={t} onClick={() => setCreateType(t)} style={{ flex:1, padding:"9px 4px", borderRadius:11, border:`1px solid ${createType===t?"var(--neon-pink)":"rgba(255,255,255,0.08)"}`, background:createType===t?"linear-gradient(135deg,rgba(255,0,127,0.22),rgba(138,43,226,0.22))":"rgba(255,255,255,0.03)", color:createType===t?"#fff":"#b19cd9", fontSize:12, fontWeight:createType===t?700:400, cursor:"pointer" }}>
                  {t==="post"?"📸 Post":t==="story"?"✨ Story":"🎬 Reel"}
                </button>
              ))}
            </div>
            <label style={{ display:"block", border:"2px dashed rgba(255,0,127,0.22)", borderRadius:14, padding:"24px 16px", textAlign:"center", cursor:"pointer" }}>
              <input type="file" accept={createType==="reel"?"video/*":"image/*"} onChange={e => setCreateFile(e.target.files[0])} style={{ display:"none" }}/>
              {createFile
                ? <div><p style={{ color:"var(--neon-pink)", fontSize:13, fontWeight:700, margin:"0 0 3px" }}>✓ {createFile.name}</p><p style={{ color:"#b19cd9", fontSize:11, margin:0 }}>Tap to change</p></div>
                : <div><p style={{ fontSize:28, margin:"0 0 7px" }}>☁️</p><p style={{ color:"#fff", fontSize:13, fontWeight:600, margin:"0 0 3px" }}>Drop or tap to browse</p><p style={{ color:"#b19cd9", fontSize:11, margin:0 }}>{createType==="reel"?"Video files":"Image files"}</p></div>
              }
            </label>
            <div style={{ display:"flex", gap:9, marginTop:18 }}>
              <button onClick={handleCreateUpload} disabled={!createFile} style={{ flex:2, padding:"11px", borderRadius:11, border:"none", background:createFile?"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))":"rgba(255,255,255,0.07)", color:createFile?"#fff":"#555", fontWeight:700, fontSize:14, cursor:createFile?"pointer":"default" }}>Upload</button>
              <button onClick={() => { setShowCreate(false); setCreateFile(null); }} style={{ flex:1, padding:"11px", borderRadius:11, border:"1px solid rgba(255,255,255,0.08)", background:"transparent", color:"#b19cd9", fontSize:14, cursor:"pointer" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE MODAL */}
      {sharePost && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", display:"flex", justifyContent:"center", alignItems:"center", zIndex:4000 }}>
          <div style={{ width:340, background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:18, padding:22, maxHeight:"80vh", overflowY:"auto" }}>
            <h3 style={{ color:"var(--text-main)", marginBottom:16, fontSize:16, fontWeight:700 }}>Send to...</h3>
            {users.map(u => (
              <div key={u._id} onClick={() => handleSharePost(u)} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 8px", cursor:"pointer", borderRadius:10 }}
                onMouseEnter={e => e.currentTarget.style.background="rgba(255,0,127,0.06)"}
                onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                <img src={u.pfp} alt="u" style={{ width:42, height:42, borderRadius:"50%", objectFit:"cover" }}/>
                <span style={{ color:"var(--text-main)", fontSize:14, fontWeight:600 }}>{u.username}</span>
              </div>
            ))}
            <button style={{ marginTop:14, width:"100%", padding:"10px", borderRadius:10, border:"1px solid var(--border)", background:"transparent", color:"var(--text-muted)", cursor:"pointer" }} onClick={() => setSharePost(null)}>Cancel</button>
          </div>
        </div>
      )}

      {viewStory && <StoryViewer storyGroup={viewStory} currentUserId={myId} onClose={() => setViewStory(null)} onDeleted={loadStories}/>}
      {viewPost  && <PostModal post={viewPost} onClose={() => setViewPost(null)} onDelete={handleDeletePost} onUpdate={updated => { setPosts(prev => prev.map(p => p._id===updated._id ? updated : p)); setViewPost(updated); }}/>}

      {/* EDIT PROFILE */}
      {showEdit && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.88)", display:"flex", justifyContent:"center", alignItems:"center", zIndex:6000 }}>
          <div style={{ width:380, background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:22, padding:34, textAlign:"center" }}>
            <h2 style={{ color:"var(--text-main)", marginBottom:22, fontSize:20, fontWeight:800 }}>Edit Profile</h2>
            <div style={{ position:"relative", width:100, height:100, margin:"0 auto 18px" }}>
              <img src={editPfp || user.pfp} alt="pfp" style={{ width:100, height:100, borderRadius:"50%", objectFit:"cover", border:"3px solid var(--neon-pink)" }}/>
              <div onClick={() => pfpRef.current.click()} style={{ position:"absolute", bottom:0, right:0, width:32, height:32, borderRadius:"50%", background:"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", border:"2px solid var(--bg-card)" }}>
                <FaCamera color="#fff" size={13}/>
              </div>
              <input ref={pfpRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e => { const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onloadend=()=>setEditPfp(r.result); r.readAsDataURL(f); }}/>
            </div>
            <input value={editUsername} onChange={e => setEditUsername(e.target.value)} placeholder="Username"
              style={{ width:"100%", padding:"11px 14px", background:"var(--bg-deep)", border:"1px solid var(--border)", borderRadius:10, color:"var(--text-main)", fontSize:14, outline:"none", marginBottom:18 }}/>
            <div style={{ display:"flex", gap:11 }}>
              <button onClick={saveProfile} style={{ flex:1, padding:"11px", borderRadius:10, border:"none", background:"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", color:"white", fontWeight:700, fontSize:14, cursor:"pointer" }}>Save</button>
              <button onClick={() => setShowEdit(false)} style={{ flex:1, padding:"11px", borderRadius:10, border:"1px solid var(--border)", background:"transparent", color:"var(--text-muted)", fontSize:14, cursor:"pointer" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}