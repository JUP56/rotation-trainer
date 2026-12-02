/* Small helpers every trainer uses. */
export const $ = id => document.getElementById(id);
/** JSON in localStorage that never throws. */
export const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
export const rnd = (a,b) => a+Math.floor(Math.random()*(b-a+1)), ch = p => Math.random()<p, pick = a => a[Math.floor(Math.random()*a.length)];
export const R = Math.random, rr = (a,b) => a+R()*(b-a);
/** Whole seconds left, as the game shows them. */
export const sec = v => Math.max(0,Math.ceil(v-.05));
export const RM = matchMedia('(prefers-reduced-motion:reduce)');
