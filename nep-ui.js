const NepUI=(()=>{
 const id='nepauto.v1.',vault=id+'shipping.',unlock=id+'unlock',enc=new TextEncoder();
 const pack=a=>btoa(String.fromCharCode(...new Uint8Array(a))),unpack=a=>Uint8Array.from(atob(a),c=>c.charCodeAt(0));
 function user(){try{return sessionStorage.getItem(id+'active')}catch{return null}}
 function ready(){return !!(user()&&sessionStorage.getItem(unlock))}
 async function start(k,salt){
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:enc.encode(vault+pack(salt))},k,256);
 sessionStorage.setItem(unlock,pack(bits))
 }
 function lock(){sessionStorage.removeItem(unlock)}
 function secret(){return crypto.subtle.importKey('raw',unpack(sessionStorage.getItem(unlock)),'AES-GCM',false,['encrypt','decrypt'])}
 async function save(fields){
 if(!ready())throw Error();
 const name=vault+user(),iv=crypto.getRandomValues(new Uint8Array(12));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await secret(),enc.encode(JSON.stringify(fields)));
 localStorage.setItem(name,JSON.stringify([pack(iv),pack(data)]))
 }
 async function read(){
 if(!ready())return null;
 const item=localStorage.getItem(vault+user());if(!item)return null;
 const [iv,data]=JSON.parse(item);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(iv)},await secret(),unpack(data))))
 }
 function remove(){if(user())localStorage.removeItem(vault+user())}
 let timer;
 function pop(title,note='',error=false){
 clearTimeout(timer);document.getElementById('nep-toast')?.remove();
 const box=document.createElement('div');box.id='nep-toast';box.className=error?'warn':'';box.setAttribute('role',error?'alert':'status');
 box.innerHTML='<i></i><div><strong></strong><span></span></div><button type="button" aria-label="Đóng thông báo">×</button>';
 box.querySelector('i').textContent=error?'!':'✓';box.querySelector('strong').textContent=title;box.querySelector('span').textContent=note;
 box.querySelector('button').onclick=()=>box.remove();(document.querySelector('dialog[open]')||document.body).append(box);
 timer=setTimeout(()=>box.remove(),error?5500:3800)
 }
 return {read,save,start,user,lock,ready,remove,pop}
})();