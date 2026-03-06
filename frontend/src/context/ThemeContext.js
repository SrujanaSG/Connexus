import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { updateProfile } from "../api";

const ThemeContext = createContext();

export const THEMES = [
  { id:"dark",      label:"Dark",      icon:"🌙", desc:"Default neon",   vars:{"--bg-deep":"#0d0221","--bg-card":"#1a0b2e","--border":"#3d1d5a","--text-main":"#ffffff","--text-muted":"#b19cd9","--neon-pink":"#ff007f","--neon-purple":"#8a2be2"}},
  { id:"light",     label:"Light",     icon:"☀️", desc:"Clean & bright", vars:{"--bg-deep":"#fafafa","--bg-card":"#ffffff","--border":"#dbdbdb","--text-main":"#262626","--text-muted":"#8e8e8e","--neon-pink":"#e1306c","--neon-purple":"#833ab4"}},
  { id:"cute",      label:"Cute",      icon:"🌸", desc:"Soft pinks",     vars:{"--bg-deep":"#fff0f5","--bg-card":"#fff5f8","--border":"#ffb6c1","--text-main":"#880e4f","--text-muted":"#ad1457","--neon-pink":"#ff4081","--neon-purple":"#ce93d8"}},
  { id:"aesthetic", label:"Aesthetic", icon:"🤍", desc:"Warm & moody",   vars:{"--bg-deep":"#e8e0d5","--bg-card":"#f0ebe3","--border":"#c9bfb0","--text-main":"#3d2b1f","--text-muted":"#6d5c50","--neon-pink":"#bf8c6e","--neon-purple":"#8b6f5e"}},
  { id:"minimal",   label:"Minimal",   icon:"⬛", desc:"Pure contrast",  vars:{"--bg-deep":"#111111","--bg-card":"#1c1c1c","--border":"#2e2e2e","--text-main":"#f5f5f5","--text-muted":"#888888","--neon-pink":"#ffffff","--neon-purple":"#aaaaaa"}},
  { id:"gnarly",    label:"Gnarly",    icon:"💚", desc:"Matrix green",   vars:{"--bg-deep":"#020f02","--bg-card":"#0a1a0a","--border":"#1a4a1a","--text-main":"#00ff41","--text-muted":"#00aa2a","--neon-pink":"#00ff41","--neon-purple":"#00cc33"}},
];

export const PRESET_BGS = [
  { id:"none",     label:"None",     value:"none",    preview:"transparent" },
  { id:"deep",     label:"Deep",     value:"#0d0221", preview:"#0d0221" },
  { id:"midnight", label:"Midnight", value:"#1a0b2e", preview:"#1a0b2e" },
  { id:"void",     label:"Void",     value:"#000000", preview:"#000000" },
  { id:"charcoal", label:"Charcoal", value:"#111111", preview:"#111111" },
  { id:"ash",      label:"Ash",      value:"#1c1c1c", preview:"#1c1c1c" },
  { id:"white",    label:"White",    value:"#ffffff", preview:"#ffffff" },
  { id:"snow",     label:"Snow",     value:"#fafafa", preview:"#fafafa" },
  { id:"pearl",    label:"Pearl",    value:"#f0f0f0", preview:"#f0f0f0" },
  { id:"blush",    label:"Blush",    value:"#fff0f5", preview:"#fff0f5" },
  { id:"rose",     label:"Rose",     value:"#fce4ec", preview:"#fce4ec" },
  { id:"petal",    label:"Petal",    value:"#f8bbd0", preview:"#f8bbd0" },
  { id:"linen",    label:"Linen",    value:"#e8e0d5", preview:"#e8e0d5" },
  { id:"sand",     label:"Sand",     value:"#d6cab8", preview:"#d6cab8" },
  { id:"clay",     label:"Clay",     value:"#c4a882", preview:"#c4a882" },
  { id:"matrix",   label:"Matrix",   value:"#020f02", preview:"#020f02" },
  { id:"terminal", label:"Terminal", value:"#0a1a0a", preview:"#0a1a0a" },
  { id:"moss",     label:"Moss",     value:"#0d1f0d", preview:"#0d1f0d" },
];

export const BG_GROUPS = [
  { label:"🌙 Dark",      ids:["none","deep","midnight"] },
  { label:"⬛ Minimal",   ids:["void","charcoal","ash"] },
  { label:"☀️ Light",     ids:["white","snow","pearl"] },
  { label:"🌸 Cute",      ids:["blush","rose","petal"] },
  { label:"🤍 Aesthetic", ids:["linen","sand","clay"] },
  { label:"💚 Gnarly",    ids:["matrix","terminal","moss"] },
];

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  const [theme,    setThemeState]    = useState("dark");
  const [bgMode,   setBgModeState]   = useState("feed");
  const [customBg, setCustomBgState] = useState(null);

  useEffect(() => {
    if (user) {
      if (user.theme)  setThemeState(user.theme);
      if (user.bgMode) setBgModeState(user.bgMode);
      try { if (user.customBg) setCustomBgState(JSON.parse(user.customBg)); } catch {}
    }
  }, [user?._id]); // eslint-disable-line

  useEffect(() => {
    const t = THEMES.find(x => x.id === theme) || THEMES[0];
    Object.entries(t.vars).forEach(([k,v]) => document.documentElement.style.setProperty(k,v));
  }, [theme]);

  const setTheme    = async (t) => { setThemeState(t);    try { await updateProfile({ theme: t }); }                           catch {} };
  const setBgMode   = async (m) => { setBgModeState(m);   try { await updateProfile({ bgMode: m }); }                          catch {} };
  const setCustomBg = async (bg) => { setCustomBgState(bg); try { await updateProfile({ customBg: bg ? JSON.stringify(bg) : null }); } catch {} };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, bgMode, setBgMode, customBg, setCustomBg }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);