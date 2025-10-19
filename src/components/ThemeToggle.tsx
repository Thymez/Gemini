import React from 'react'

function getInitial(): 'light' | 'dark' {
  const saved = localStorage.getItem('horo:theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return 'dark'; // Mystic theme looks best in dark by default; change to 'light' if you prefer
}

export default function ThemeToggle(){
  const [theme, setTheme] = React.useState<'light'|'dark'>(() => getInitial());
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('horo:theme', theme);
    (document.documentElement.style as any).colorScheme = theme;
  }, [theme]);
  return (
    <button className="theme-toggle" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} aria-label="Toggle theme" title="Toggle theme">
      {theme==='dark' ? '☀️' : '🌙'}
    </button>
  );
}
