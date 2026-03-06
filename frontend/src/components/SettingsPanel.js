import React, { useState, useRef } from "react";
import { FaImage } from "react-icons/fa";
import { useTheme, THEMES, PRESET_BGS, BG_GROUPS } from "../context/ThemeContext";

export default function SettingsPanel() {
  const { theme, setTheme, bgMode, setBgMode, customBg, setCustomBg } = useTheme();
  const [tab, setTab] = useState("theme");
  const bgRef = useRef(null);

  const handleBgUpload = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setCustomBg({ type:"image", value:reader.result });
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:14, padding:12, marginBottom:4 }}>
      <div style={{ display:"flex", gap:3, marginBottom:10, background:"var(--bg-deep)", borderRadius:10, padding:3 }}>
        {["theme","bg"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex:1, padding:"6px 4px", borderRadius:8, border:"none", cursor:"pointer", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:0.7, background: tab===t ? "linear-gradient(45deg,var(--neon-pink),var(--neon-purple))" : "transparent", color: tab===t ? "#fff" : "var(--text-muted)" }}>
            {t === "theme" ? "🎨 Theme" : "🖼 BG"}
          </button>
        ))}
      </div>

      {tab === "theme" && (
        <div className="settings-scroll" style={{ display:"flex", flexDirection:"column", gap:2 }}>
          {THEMES.map(t => (
            <div key={t.id} onClick={() => setTheme(t.id)} style={{ display:"flex", alignItems:"center", gap:9, padding:"7px 8px", borderRadius:9, cursor:"pointer", background: theme===t.id ? "linear-gradient(90deg,rgba(255,0,127,0.12),rgba(138,43,226,0.12))" : "transparent", border: theme===t.id ? "1px solid rgba(255,0,127,0.3)" : "1px solid transparent" }}>
              <span style={{ fontSize:14 }}>{t.icon}</span>
              <div style={{ flex:1 }}>
                <p style={{ color:"var(--text-main)", fontSize:12, fontWeight: theme===t.id?700:400, margin:0 }}>{t.label}</p>
                <p style={{ color:"var(--text-muted)", fontSize:10, margin:0 }}>{t.desc}</p>
              </div>
              {theme===t.id && <div style={{ width:6, height:6, borderRadius:"50%", background:"var(--neon-pink)", boxShadow:"0 0 5px var(--neon-pink)" }}/>}
            </div>
          ))}
        </div>
      )}

      {tab === "bg" && (
        <div className="settings-scroll">
          <p style={{ color:"var(--text-muted)", fontSize:10, fontWeight:700, letterSpacing:1.2, textTransform:"uppercase", marginBottom:6 }}>Apply to</p>
          <div style={{ display:"flex", gap:4, marginBottom:12, background:"var(--bg-deep)", borderRadius:10, padding:3 }}>
            {[{id:"feed",label:"📱 Feed only"},{id:"full",label:"🌐 Whole page"}].map(m => (
              <button key={m.id} onClick={() => setBgMode(m.id)} style={{ flex:1, padding:"7px 4px", borderRadius:8, border:"none", cursor:"pointer", fontSize:11, fontWeight:700, background: bgMode===m.id ? "linear-gradient(45deg,var(--neon-pink),var(--neon-purple))" : "transparent", color: bgMode===m.id ? "#fff" : "var(--text-muted)" }}>
                {m.label}
              </button>
            ))}
          </div>

          {BG_GROUPS.map(group => (
            <div key={group.label} style={{ marginBottom:10 }}>
              <p style={{ color:"var(--text-muted)", fontSize:10, fontWeight:700, letterSpacing:1.1, textTransform:"uppercase", marginBottom:5 }}>{group.label}</p>
              <div style={{ display:"flex", gap:5 }}>
                {group.ids.map(id => {
                  const bg = PRESET_BGS.find(x => x.id===id);
                  const active = customBg?.value === bg.value;
                  return (
                    <div key={bg.id} title={bg.label} onClick={() => setCustomBg({ type:"preset", value:bg.value })}
                      style={{ flex:1, height:32, borderRadius:8, cursor:"pointer", background: bg.preview==="transparent" ? "repeating-conic-gradient(#888 0% 25%,#555 0% 50%) 0 0/10px 10px" : bg.preview, border: active ? "2px solid var(--neon-pink)" : "2px solid var(--border)", boxShadow: active ? "0 0 8px var(--neon-pink)" : "none", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      {bg.id==="none" && <span style={{ fontSize:9, color:"#999", fontWeight:700 }}>Off</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {customBg && customBg.value !== "none" && (
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 9px", background:"var(--bg-deep)", borderRadius:9, marginBottom:9, border:"1px solid var(--border)" }}>
              <div style={{ width:16, height:16, borderRadius:4, background: customBg.type==="image"?"#555":customBg.value, border:"1px solid var(--border)", flexShrink:0 }}/>
              <span style={{ color:"var(--text-main)", fontSize:12, fontWeight:600, flex:1 }}>
                {customBg.type==="image" ? "Custom image" : PRESET_BGS.find(x=>x.value===customBg.value)?.label||"Custom"}
              </span>
              <span style={{ color:"var(--text-muted)", fontSize:10, background:"var(--bg-card)", padding:"2px 6px", borderRadius:5 }}>
                {bgMode==="full"?"Whole page":"Feed only"}
              </span>
            </div>
          )}

          <p style={{ color:"var(--text-muted)", fontSize:10, fontWeight:700, letterSpacing:1.2, textTransform:"uppercase", marginBottom:6 }}>Custom Image</p>
          {customBg?.type==="image" && (
            <div style={{ position:"relative", marginBottom:8 }}>
              <img src={customBg.value} alt="bg" style={{ width:"100%", height:48, objectFit:"cover", borderRadius:8, border:"2px solid var(--neon-pink)" }}/>
            </div>
          )}
          <button onClick={() => bgRef.current.click()} style={{ width:"100%", padding:"8px", borderRadius:10, border:"2px dashed var(--border)", background:"transparent", color:"var(--text-muted)", cursor:"pointer", fontSize:12, display:"flex", alignItems:"center", justifyContent:"center", gap:7 }}>
            <FaImage size={11}/> {customBg?.type==="image" ? "Change image" : "Upload image"}
          </button>
          <input ref={bgRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleBgUpload}/>
          {customBg && customBg.value !== "none" && (
            <button onClick={() => setCustomBg(null)} style={{ width:"100%", marginTop:7, padding:"7px", borderRadius:8, border:"1px solid rgba(255,77,77,0.3)", background:"rgba(255,50,50,0.07)", color:"#ff4d4d", cursor:"pointer", fontSize:11 }}>
              ✕ Remove background
            </button>
          )}
        </div>
      )}
    </div>
  );
}