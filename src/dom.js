export const $=s=>document.querySelector(s);
export const store=(k,v)=>{try{return v==null?localStorage.getItem(k):localStorage.setItem(k,v)}catch{}}; // localStorage bywa zablokowany (file:, tryb prywatny)
