(() => {
const $=id=>document.getElementById(id), TOTAL=25, KEY="our-little-fairytale-2026-v2";
const test=new URLSearchParams(location.search).get("test")==="1" || window.FAIRYTALE_PREVIEW===true;
const SUPABASE_URL="https://clgtvrwnybftstisxjoo.supabase.co";
const SUPABASE_KEY="sb_publishable_z2NdsVeCGK6itN5QUA8LWw_K-fcVqEF";
const CALENDAR="elena-2026-reset1";
let state={days:{},giftChoice:null},db=null,user=null,cloud=false,active=0,saveTimer=null;
const date0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
function available(n){return test||date0(new Date())>=new Date(2026,11,6+n)}
function completed(n){return state.days[n]?.status==="completed"}
function localSave(){localStorage.setItem(KEY,JSON.stringify(state))}
function showNickname(){ $("profileName").textContent=(state.nickname||"Любимая").trim()||"Любимая"; }
function sync(msg,cls=""){ $("sync").textContent="● "+msg;$("sync").className="sync "+cls}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2500)}
function render(){
 const grid=$("grid");grid.innerHTML="";
 for(let n=1;n<=TOTAL;n++){
  const ok=available(n),done=completed(n),started=!done&&state.days[n]?.status==="in_progress",b=document.createElement("button");
  b.className="door"+(done?" done":started?" started":"");b.disabled=!ok;b.type="button";
  b.setAttribute("aria-label",`День ${n+6}${done?", звезда зажжена":started?", начато":ok?", открыть":" закрыт"}`);
  b.innerHTML=`<span class="glow"></span><span class="frame"><span class="panel"><span class="face"><span class="orn">✧</span><span class="number">${String(n+6).padStart(2,"0")}</span><span class="handle"></span></span><span class="inside"></span></span></span><span class="door-label">${done?"✦ ЗВЕЗДА ЗАЖЖЕНА":started?"ТЫ УЖЕ ЗАГЛЯНУЛА":ok?"ОТКРЫТЬ":"ЗАКРЫТО"}</span>`;
  if(ok)b.addEventListener("click",()=>open(n,b));grid.appendChild(b);
 }
 const count=Object.values(state.days).filter(x=>x.status==="completed").length;
 $("stars").textContent=count;$("percent").textContent=Math.round(count/TOTAL*100)+"%";$("progress").style.width=(count/TOTAL*100)+"%";
 const today=date0(new Date()),end=new Date(2026,11,31),left=Math.max(0,Math.ceil((end-today)/86400000));
 $("count").innerHTML=left+'<small>дней</small>';$("countSub").textContent=left===0?"Сегодня финал нашей сказки":left===1?"Уже совсем скоро Новый год":"Впереди столько маленьких чудес";
 const next=Array.from({length:TOTAL},(_,i)=>i+1).find(n=>available(n)&&!completed(n));
 $("next").textContent=count===TOTAL?"Все звёзды зажжены. Ты волшебница! ✨":next?`Следующая звезда: ${next+6} декабря ✨`:"Твоя первая звезда уже ждёт ✨";
}
function open(n,button){
 active=n;const d=DAYS[n-1],saved=state.days[n]||{};
 if(button){button.classList.add("opening");setTimeout(()=>button.classList.remove("opening"),1350)}
 $("modalDate").textContent=`${n+6} ДЕКАБРЯ 2026`;$("modalNumber").textContent=String(n+6).padStart(2,"0");
 $("modalKind").textContent=d.kind;$("modalTitle").textContent=d.title;$("story").textContent=d.story;$("prompt").textContent=d.prompt;
 $("hint").textContent="";$("hintBtn").style.display=d.hint?"inline-block":"none";$("hintBtn").textContent="Подсказка";
 $("saved").classList.toggle("show",!!saved.answer||saved.choice!==undefined);
 $("complete").style.display=saved.status==="completed"?"none":"block";
 $("doneMsg").classList.toggle("show",saved.status==="completed");
 const area=$("answerArea");area.innerHTML="";
 if(["quiz","gift"].includes(d.type)){
  const list=document.createElement("div");list.className="options";
  d.options.forEach((option,i)=>{
   const label=document.createElement("label");label.className="option";const radio=document.createElement("input");radio.type="radio";radio.name="choice";radio.value=i;
   radio.checked=d.type==="gift"?state.giftChoice===i:saved.choice===i;
   radio.addEventListener("change",()=>{state.days[n]={...state.days[n],choice:i,answer:option,status:state.days[n]?.status==="completed"?"completed":"in_progress",updatedAt:new Date().toISOString()};if(d.type==="gift")state.giftChoice=i;$("saved").classList.add("show");save()});
   label.append(radio,document.createTextNode(option));list.append(label);
  });area.append(list);
 }else{
  const input=document.createElement(d.type==="text"?"textarea":"input");input.className="answer-input"+(d.type==="text"?" answer-textarea":"");input.placeholder=d.type==="riddle"?"Твой ответ…":"Напиши здесь…";input.value=saved.answer||"";
  input.addEventListener("input",()=>{state.days[n]={...state.days[n],answer:input.value,status:state.days[n]?.status==="completed"?"completed":"in_progress",updatedAt:new Date().toISOString()};$("saved").classList.add("show");save()});area.append(input);
 }
 $("complete").textContent=n===25?"✦ Завершить сказку":"✦ Зажечь звезду";
 $("modal").classList.add("show");$("modal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function close(){ $("modal").classList.remove("show");$("modal").setAttribute("aria-hidden","true");document.body.style.overflow="";active=0 }
function answer(){
 const d=DAYS[active-1];
 if(["quiz","gift"].includes(d.type)){const x=document.querySelector('input[name="choice"]:checked');return x?Number(x.value):null}
 const x=$("answerArea").querySelector("input,textarea");return x?x.value.trim():"";
}
function finish(){
 const d=DAYS[active-1],a=answer();
 if(d.type==="quiz"&&(a===null)){toast("Сначала выбери ответ ✨");return}
 if(d.type==="quiz"&&a!==d.answer){toast("Не совсем так. Попробуй ещё раз или открой подсказку.");return}
 if(d.type==="riddle"&&!a){toast("Напиши свой ответ ✨");return}
 if(d.type==="riddle"&&!d.answers.includes(a.toLowerCase().replace(/[.!?,]/g,"").trim())){toast("Попробуй ещё раз — подсказка может помочь.");return}
 if(d.type==="text"&&!a){toast("Оставь здесь хотя бы пару слов 💛");return}
 if(d.type==="gift"&&a===null){toast("Выбери то, что тебе ближе 💛");return}
 const old=state.days[active]||{},value=["quiz","gift"].includes(d.type)?d.options[a]:a;
 state.days[active]={...old,status:"completed",updatedAt:new Date().toISOString(),answer:value,choice:["quiz","gift"].includes(d.type)?a:old.choice,completedAt:new Date().toISOString()};
 if(d.type==="gift")state.giftChoice=a;
 save();render();$("complete").style.display="none";$("doneMsg").classList.add("show");$("saved").classList.add("show");
 toast(active===25?"Все звёзды зажжены. С Новым годом, Любимая!":"Звезда зажжена! ✨");
}
function save(){localSave();if(cloud){sync("Синхронизация…");clearTimeout(saveTimer);saveTimer=setTimeout(cloudSave,500)}}
async function cloudSave(){
 const {error}=await db.from("calendar_progress").upsert({user_id:user,calendar_id:CALENDAR,progress:state,updated_at:new Date().toISOString()},{onConflict:"user_id,calendar_id"});
 if(error){console.error(error);sync("Облако недоступно, локальная копия сохранена","err")}else sync("Прогресс синхронизирован","ok");
}
function mergeProgress(local,remote){
 const merged={days:{},giftChoice:remote?.giftChoice??local?.giftChoice??null,nickname:remote?.nickname||local?.nickname||"Любимая"};
 const keys=new Set([...Object.keys(local?.days||{}),...Object.keys(remote?.days||{})]);
 for(const key of keys){
  const a=local?.days?.[key],b=remote?.days?.[key];
  if(!a)merged.days[key]=b;
  else if(!b)merged.days[key]=a;
  else if(a.status==="completed"&&b.status!=="completed")merged.days[key]=a;
  else if(b.status==="completed"&&a.status!=="completed")merged.days[key]=b;
  else merged.days[key]=(Date.parse(a.updatedAt||a.completedAt||0)>=Date.parse(b.updatedAt||b.completedAt||0))?a:b;
 }
 return merged;
}
function authMessage(message,error=false){
 const el=$("authMessage");if(!el)return;el.textContent=message;el.classList.toggle("error",error);
}
function setAuthUI(session){
 const form=$("authForm"),logout=$("logoutBtn"),email=$("authEmail");
 if(session){
  form.style.display="none";logout.style.display="inline-flex";
  authMessage("Вы вошли. Прогресс синхронизируется между устройствами.");
 }else{
  form.style.display="flex";logout.style.display="none";
  if(!email.value)authMessage("Войди, чтобы сохранять прогресс и открывать календарь на разных устройствах.");
 }
}
async function loadCloudProgress(){
 const r=await db.from("calendar_progress").select("progress").eq("calendar_id",CALENDAR).eq("user_id",user).maybeSingle();
 if(r.error)throw r.error;
 state=mergeProgress(state,r.data?.progress||{days:{},giftChoice:null,nickname:"Любимая"});
 cloud=true;localSave();showNickname();render();await cloudSave();sync("Прогресс синхронизирован","ok");
}
async function initCloud(){
 if(!window.supabase)return;
 try{
  db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const {data,error}=await db.auth.getSession();if(error)throw error;
  if(data.session){user=data.session.user.id;setAuthUI(data.session);await loadCloudProgress();}else{
   setAuthUI(null);sync("Ожидает входа для облачной синхронизации");
  }
  db.auth.onAuthStateChange((event,session)=>{
   if(event==="SIGNED_IN"&&session){
    user=session.user.id;setAuthUI(session);
    setTimeout(async()=>{
     try{await loadCloudProgress();authMessage("Готово! Прогресс календаря синхронизируется.");}
     catch(e){console.error(e);sync("Ошибка синхронизации","err");authMessage("Не удалось загрузить прогресс: "+e.message,true);}
    },0);
   }else if(event==="SIGNED_OUT"){
    user=null;cloud=false;setAuthUI(null);sync("Локальное сохранение активно");
   }
  });
 }catch(e){console.warn(e);sync("Локальное сохранение активно","err");authMessage("Не удалось подключиться к Supabase: "+e.message,true);}
}
async function sendMagicLink(event){
 event.preventDefault();const email=$("authEmail").value.trim();
 if(!email){authMessage("Введи адрес электронной почты.",true);return}
 const btn=$("loginBtn");btn.disabled=true;btn.textContent="ОТПРАВЛЯЕМ…";
 try{
  const redirect=location.origin+location.pathname;
  const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:redirect,shouldCreateUser:true}});
  if(error)throw error;
  authMessage("Письмо отправлено на "+email+". Открой ссылку, чтобы войти в календарь.");
 }catch(e){console.error(e);authMessage("Не удалось отправить письмо: "+e.message,true);}
 finally{btn.disabled=false;btn.textContent="ПОЛУЧИТЬ ССЫЛКУ ДЛЯ ВХОДА";}
}
$("authForm").addEventListener("submit",sendMagicLink);
$("logoutBtn").addEventListener("click",async()=>{if(db)await db.auth.signOut();});
$("close").addEventListener("click",close);$("modal").addEventListener("click",e=>{if(e.target===$("modal"))close()});
$("complete").addEventListener("click",finish);$("hintBtn").addEventListener("click",()=>{$("hint").textContent=$("hint").textContent?"":DAYS[active-1].hint;$("hintBtn").textContent=$("hint").textContent?"Скрыть подсказку":"Подсказка"});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active)close()});
try{const old=JSON.parse(localStorage.getItem(KEY)||"{}");state={days:old.days||{},giftChoice:old.giftChoice??null,nickname:old.nickname||"Любимая"}}catch(e){}
if(test)sync("РЕЖИМ ПРОСМОТРА — доступны все даты 7–31 декабря","ok");
showNickname();render();
$("editNameBtn").addEventListener("click",()=>{const form=$("nicknameForm");form.style.display=form.style.display==="flex"?"none":"flex";$("nicknameInput").value=state.nickname||"Любимая";$("nicknameInput").focus()});
$("nicknameForm").addEventListener("submit",e=>{e.preventDefault();const value=$("nicknameInput").value.trim().slice(0,24);if(!value){toast("Введи имя ✨");return}state.nickname=value;showNickname();localSave();if(cloud)save();$("nicknameForm").style.display="none";toast("Имя сохранено ✨")});
for(let i=0;i<38;i++){const f=document.createElement("span");f.className="flake";f.textContent=i%4===0?"✦":"·";f.style.left=Math.random()*100+"%";f.style.animationDuration=8+Math.random()*14+"s";f.style.animationDelay=-Math.random()*20+"s";f.style.fontSize=7+Math.random()*9+"px";$("snow").append(f)}
initCloud();
if(window.FAIRYTALE_PREVIEW) setTimeout(()=>open(1),350);
})();