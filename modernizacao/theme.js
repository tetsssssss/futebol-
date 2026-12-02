// Tema escuro (padrão) ou claro. Preferência guardada só como conveniência; sem ela, o escuro funciona normalmente.
const KEY='fu-theme';
export function currentTheme(){try{return localStorage.getItem(KEY)==='light'?'light':'dark'}catch{return 'dark'}}
export function applyTheme(t=currentTheme()){document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='light'?'#eef3f4':'#0b151e'}
export function toggleTheme(){const t=currentTheme()==='light'?'dark':'light';try{localStorage.setItem(KEY,t)}catch{}applyTheme(t);return t}
