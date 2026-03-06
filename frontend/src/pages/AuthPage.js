import React, { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { signup, login } from "../api";
import { FaCamera, FaEye, FaEyeSlash } from "react-icons/fa";

const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export default function AuthPage() {
  const { setUser } = useAuth();
  const [mode,    setMode]    = useState("login");
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [globalError, setGlobalError] = useState("");

  const [lForm,   setLForm]   = useState({ identifier:"", password:"" });
  const [lErrors, setLErrors] = useState({});

  const [sForm,   setSForm]   = useState({ username:"", email:"", password:"", confirm:"", pfp:"" });
  const [sErrors, setSErrors] = useState({});

  const pfpRef = useRef(null);

  const validateLogin = () => {
    const e = {};
    if (!lForm.identifier.trim()) e.identifier = "Username or email is required";
    if (!lForm.password)          e.password   = "Password is required";
    setLErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateSignup = () => {
    const e = {};
    if (!sForm.username.trim())               e.username = "Username is required";
    else if (sForm.username.trim().length < 3) e.username = "At least 3 characters";
    else if (/\s/.test(sForm.username))        e.username = "No spaces allowed";

    if (!sForm.email.trim())         e.email = "Email is required";
    else if (!isValidEmail(sForm.email)) e.email = "Must be a valid email with @";

    if (!sForm.password)              e.password = "Password is required";
    else if (sForm.password.length < 6) e.password = "At least 6 characters";

    if (!sForm.confirm)                    e.confirm = "Please confirm password";
    else if (sForm.confirm !== sForm.password) e.confirm = "Passwords do not match";

    setSErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    setGlobalError("");
    if (!validateLogin()) return;
    setLoading(true);
    try {
      const res = await login({ identifier: lForm.identifier.trim(), password: lForm.password });
      setUser(res.data, res.data.token);
    } catch (err) {
      setGlobalError(err.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  };

  const handleSignup = async () => {
    setGlobalError("");
    if (!validateSignup()) return;
    setLoading(true);
    try {
      const res = await signup({ username: sForm.username.trim(), email: sForm.email.trim(), password: sForm.password, pfp: sForm.pfp });
      setUser(res.data, res.data.token);
    } catch (err) {
      setGlobalError(err.response?.data?.message || "Signup failed");
    } finally { setLoading(false); }
  };

  const handlePfp = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onloadend = () => setSForm(s => ({ ...s, pfp: r.result }));
    r.readAsDataURL(file);
  };

  const switchMode = (m) => { setMode(m); setGlobalError(""); setLErrors({}); setSErrors({}); };

  const inputStyle = (err) => ({
    width:"100%", padding:"11px 14px", marginBottom:2,
    border:`1.5px solid ${err ? "#ff4d4d" : "var(--border)"}`,
    background:"var(--bg-deep)", color:"var(--text-main)",
    borderRadius:9, outline:"none", fontSize:14,
  });

  const errStyle = { color:"#ff4d4d", fontSize:11, marginBottom:8, textAlign:"left", paddingLeft:4 };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ width:400, maxWidth:"95vw" }}>
        <h1 className="brand-logo" style={{ fontSize:34, marginBottom:4 }}>Connexus</h1>
        <p style={{ color:"var(--text-muted)", fontSize:13, marginBottom:22 }}>
          {mode === "login" ? "Welcome back 👋" : "Join the community ✨"}
        </p>

        {/* Tab */}
        <div style={{ display:"flex", marginBottom:22, borderRadius:10, overflow:"hidden", border:"1px solid var(--border)" }}>
          {["login","signup"].map(m => (
            <button key={m} onClick={() => switchMode(m)} style={{ flex:1, padding:"11px", border:"none", cursor:"pointer", fontWeight:700, fontSize:13, background: mode===m ? "linear-gradient(45deg,var(--neon-pink),var(--neon-purple))" : "var(--bg-deep)", color:"var(--text-main)", transition:"background 0.2s" }}>
              {m === "login" ? "Log In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Global error */}
        {globalError && (
          <div style={{ background:"rgba(255,50,50,0.12)", border:"1px solid rgba(255,77,77,0.4)", borderRadius:9, padding:"10px 14px", marginBottom:14, color:"#ff4d4d", fontSize:13 }}>
            ⚠ {globalError}
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === "login" && (
          <>
            <input style={inputStyle(lErrors.identifier)} placeholder="Username or Email" value={lForm.identifier}
              onChange={e => setLForm(f => ({ ...f, identifier: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleLogin()}/>
            {lErrors.identifier && <p style={errStyle}>⚠ {lErrors.identifier}</p>}

            <div style={{ position:"relative" }}>
              <input style={{ ...inputStyle(lErrors.password), paddingRight:40 }} placeholder="Password"
                type={showPw ? "text" : "password"} value={lForm.password}
                onChange={e => setLForm(f => ({ ...f, password: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleLogin()}/>
              <span onClick={() => setShowPw(p => !p)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", cursor:"pointer", color:"var(--text-muted)" }}>
                {showPw ? <FaEyeSlash/> : <FaEye/>}
              </span>
            </div>
            {lErrors.password && <p style={errStyle}>⚠ {lErrors.password}</p>}

            <button className="auth-btn" onClick={handleLogin} disabled={loading} style={{ marginTop:10 }}>
              {loading ? "Logging in..." : "Log In"}
            </button>
            <p style={{ color:"var(--text-muted)", fontSize:13, marginTop:14 }}>
              No account? <span style={{ color:"var(--neon-pink)", cursor:"pointer", fontWeight:700 }} onClick={() => switchMode("signup")}>Sign up</span>
            </p>
          </>
        )}

        {/* SIGNUP FORM */}
        {mode === "signup" && (
          <>
            {/* Profile photo */}
            <div style={{ position:"relative", width:80, height:80, margin:"0 auto 16px" }}>
              <img src={sForm.pfp || "https://i.pravatar.cc/150?u=new"} alt="pfp"
                style={{ width:80, height:80, borderRadius:"50%", objectFit:"cover", border:"3px solid var(--neon-pink)" }}/>
              <div onClick={() => pfpRef.current.click()} style={{ position:"absolute", bottom:0, right:0, width:26, height:26, borderRadius:"50%", background:"linear-gradient(45deg,var(--neon-pink),var(--neon-purple))", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                <FaCamera color="#fff" size={11}/>
              </div>
              <input ref={pfpRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handlePfp}/>
            </div>
            <p style={{ color:"var(--text-muted)", fontSize:11, marginBottom:14 }}>Tap to add profile photo (optional)</p>

            <input style={inputStyle(sErrors.username)} placeholder="Username (min 3 chars, no spaces)"
              value={sForm.username} onChange={e => setSForm(f => ({ ...f, username: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleSignup()}/>
            {sErrors.username && <p style={errStyle}>⚠ {sErrors.username}</p>}

            <input style={inputStyle(sErrors.email)} placeholder="Email address (must contain @)"
              value={sForm.email} onChange={e => setSForm(f => ({ ...f, email: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleSignup()}/>
            {sErrors.email && <p style={errStyle}>⚠ {sErrors.email}</p>}

            <div style={{ position:"relative" }}>
              <input style={{ ...inputStyle(sErrors.password), paddingRight:40 }} placeholder="Password (min 6 chars)"
                type={showPw ? "text" : "password"} value={sForm.password}
                onChange={e => setSForm(f => ({ ...f, password: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleSignup()}/>
              <span onClick={() => setShowPw(p => !p)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", cursor:"pointer", color:"var(--text-muted)" }}>
                {showPw ? <FaEyeSlash/> : <FaEye/>}
              </span>
            </div>
            {sErrors.password && <p style={errStyle}>⚠ {sErrors.password}</p>}

            <div style={{ position:"relative" }}>
              <input style={{ ...inputStyle(sErrors.confirm), paddingRight:40 }} placeholder="Confirm password"
                type={showPw2 ? "text" : "password"} value={sForm.confirm}
                onChange={e => setSForm(f => ({ ...f, confirm: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleSignup()}/>
              <span onClick={() => setShowPw2(p => !p)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", cursor:"pointer", color:"var(--text-muted)" }}>
                {showPw2 ? <FaEyeSlash/> : <FaEye/>}
              </span>
            </div>
            {sErrors.confirm && <p style={errStyle}>⚠ {sErrors.confirm}</p>}

            <button className="auth-btn" onClick={handleSignup} disabled={loading} style={{ marginTop:10 }}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
            <p style={{ color:"var(--text-muted)", fontSize:13, marginTop:14 }}>
              Have an account? <span style={{ color:"var(--neon-pink)", cursor:"pointer", fontWeight:700 }} onClick={() => switchMode("login")}>Log in</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}