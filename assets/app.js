import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const $ = (id) => document.getElementById(id);
const CATEGORIES = ["Marketing e Inteligência Artificial","Ferramentas digitais","Gestão empresarial","Operações","Outros"];
const PANEL_VERSION = "3.4.0";
const MAX_SESSION_MS = 2 * 60 * 60 * 1000;
const IDLE_LIMIT_MS = 15 * 60 * 1000;
const SESSION_KEY = "ndr_central_session_started_v3";
const ACTIVITY_KEY = "ndr_central_last_activity_v3";
let supabase = null, currentUser = null, systems = [], toastTimer = null;
let sessionTimer = null, idleTimer = null, passwordRecoveryMode = false;
const recoveryCallback = new URLSearchParams(window.location.search).has("code") || new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type") === "recovery";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("COLE_AQUI") && SUPABASE_ANON_KEY.length > 30 && !SUPABASE_ANON_KEY.includes("COLE_AQUI");
if (configured) {
  // A sessão fica restrita à aba/sessão do navegador e não persiste como login permanente no dispositivo.
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
}
if(supabase){supabase.auth.onAuthStateChange((event)=>{if(event==="PASSWORD_RECOVERY")showRecoveryUpdate();});if(recoveryCallback){setTimeout(()=>{if(!passwordRecoveryMode)showRecoveryUpdate();},700);}}
$("year").textContent = new Date().getFullYear();
$("panelVersion").textContent = PANEL_VERSION; $("loginVersion").textContent = PANEL_VERSION;

function showToast(message) { $("toast").textContent = message; $("toast").classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600); }
function escapeHtml(value="") { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function normalizeUrl(raw) { const value=(raw||"").trim(); if(!value)return ""; const u=new URL(value); if(!["https:","http:"].includes(u.protocol))throw new Error("Use um endereço iniciado por https:// ou http://."); return u.href; }
function statusClass(status) { if(status==="Ativo")return "active"; if(status==="Em manutenção")return "maintenance"; return ""; }
function fillCategoryOptions() { $("categoryFilter").innerHTML='<option value="">Todas</option>'+CATEGORIES.map(c=>`<option>${escapeHtml(c)}</option>`).join(""); $("systemCategory").innerHTML=CATEGORIES.map(c=>`<option>${escapeHtml(c)}</option>`).join(""); }
function visibleSystems() { const q=$("searchInput").value.trim().toLocaleLowerCase("pt-BR"), category=$("categoryFilter").value; return systems.filter(s=>(!category||s.category===category)&&(!q||[s.name,s.description,s.category,s.status].join(" ").toLocaleLowerCase("pt-BR").includes(q))); }
function renderSystems() {
  const filtered = visibleSystems();
  $("systemCount").textContent = `${systems.length} ${systems.length === 1 ? "sistema disponível" : "sistemas disponíveis"}`;

  // O portal público usa os mesmos dados cadastrados na Administração.
  // A paleta varia apenas pela posição; nome, ícone e endereço vêm do Supabase.
  const palette = [
    { accent: "#d2b77f", glow: "#a9874c" },
    { accent: "#91bdc9", glow: "#4b8594" },
    { accent: "#a9c7b0", glow: "#54876c" }
  ];

  const cards = filtered.map((system, index) => {
    const style = palette[index % palette.length];
    const name = String(system.name || "Sistema");
    const icon = String(system.icon || "✦");
    const url = (system.url || "").trim();
    const content = `<span class="appicon">${escapeHtml(icon)}</span><span class="tooltip">${escapeHtml(name)}</span>`;

    if (url) {
      return `<a class="app-icon" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${escapeHtml(name)}" title="${escapeHtml(name)}" style="--accent:${style.accent};--glow:${style.glow}">${content}</a>`;
    }
    return `<div class="app-icon unavailable" aria-label="${escapeHtml(name)} ainda sem endereço" title="Cadastre o endereço de ${escapeHtml(name)} na Administração" style="--accent:${style.accent};--glow:${style.glow}">${content}</div>`;
  }).join("");

  $("systemGrid").innerHTML = cards || '<div class="loading-card">Nenhum sistema cadastrado. Abra ADMIN para adicionar.</div>';
  $("emptyState").classList.toggle("hidden", filtered.length !== 0);
  $("systemGrid").classList.toggle("hidden", filtered.length === 0);
}

function renderAdminList(){ $("adminTotal").textContent=`${systems.length} sistemas`; $("adminList").innerHTML=systems.map(s=>`<div class="admin-row"><span class="admin-row-icon">${escapeHtml(s.icon||"✦")}</span><div class="admin-row-main"><strong>${escapeHtml(s.name)}</strong><small>${escapeHtml(s.url||"Endereço ainda não definido")}</small></div><button class="mini-button" data-edit="${s.id}">Editar</button><button class="mini-button delete" data-delete="${s.id}">Excluir</button></div>`).join(""); }
function resetForm(){ $("systemForm").reset(); $("systemId").value=""; $("systemIcon").value="✦"; $("systemOrder").value="10"; $("saveSystemButton").innerHTML='Salvar sistema <span>→</span>'; $("cancelEdit").classList.add("hidden"); $("systemMessage").textContent=""; }
async function loadSystems(){
  if(!supabase){systems=[{id:"seed1",name:"NDR SOCIAL AI",url:"https://ia.ndrsom.com.br",description:"Inteligência artificial e marketing digital.",category:CATEGORIES[0],status:"Em desenvolvimento",icon:"✦",sort_order:1},{id:"seed2",name:"NDR DOWNLOADER",url:"",description:"Ferramentas de processamento de mídia.",category:CATEGORIES[1],status:"Em desenvolvimento",icon:"⇩",sort_order:2},{id:"seed3",name:"ITA PRINT",url:"",description:"Gestão e operação da gráfica.",category:CATEGORIES[2],status:"Em desenvolvimento",icon:"▣",sort_order:3}];renderSystems();$("systemCount").textContent="Prévia demonstrativa · Supabase ainda não configurado";return;}
  $("systemGrid").innerHTML='<div class="loading-card">Conectando ao catálogo…</div>';
  try {
    const {data,error}=await supabase.from("systems").select("*").order("sort_order",{ascending:true}).order("name",{ascending:true});
    if(error){
      console.error("NDR CENTRAL: falha ao consultar public.systems",error);
      const detail=[error.message,error.details,error.hint,error.code?`Código: ${error.code}`:""] .filter(Boolean).join(" · ");
      $("systemGrid").innerHTML=`<div class="loading-card">Não foi possível carregar os sistemas.<br><small style="display:block;margin-top:9px;color:#e2b4a0;line-height:1.6">${escapeHtml(detail||"Erro sem detalhes retornados pelo Supabase.")}</small><small style="display:block;margin-top:7px;color:#8f8b83">Abra o console do navegador (F12) para ver os detalhes técnicos.</small></div>`;
      return;
    }
    systems=data||[];renderSystems();
  } catch(error) {
    console.error("NDR CENTRAL: erro inesperado ao carregar sistemas",error);
    $("systemGrid").innerHTML=`<div class="loading-card">Falha de comunicação com o Supabase.<br><small style="display:block;margin-top:9px;color:#e2b4a0">${escapeHtml(error?.message||String(error))}</small></div>`;
  }
}
function showLogin(message=""){ $("loginForm").classList.remove("hidden"); $("recoveryPanel").classList.add("hidden"); $("adminPanel").classList.add("hidden"); $("loginMessage").textContent=message; $("loginMessage").classList.toggle("error",!!message); }
function showRecoveryRequest(){
  $("loginForm").classList.add("hidden"); $("adminPanel").classList.add("hidden"); $("recoveryPanel").classList.remove("hidden");
  $("recoveryRequestForm").classList.remove("hidden"); $("recoveryUpdateForm").classList.add("hidden"); $("recoveryTitle").textContent="Recuperar acesso"; $("recoveryDescription").textContent="Enviaremos um link seguro para o e-mail cadastrado."; $("recoveryMessage").textContent="";
  $("recoveryEmail").value=$("loginEmail").value.trim();
}
function showRecoveryUpdate(){
  passwordRecoveryMode=true; openModal(); $("loginForm").classList.add("hidden"); $("adminPanel").classList.add("hidden"); $("recoveryPanel").classList.remove("hidden");
  $("recoveryRequestForm").classList.add("hidden"); $("recoveryUpdateForm").classList.remove("hidden"); $("recoveryTitle").textContent="Defina uma nova senha"; $("recoveryDescription").textContent="Escolha uma senha exclusiva com pelo menos 12 caracteres."; $("recoveryUpdateMessage").textContent=""; document.body.classList.add("locked");
}
function stopSessionWatch(){clearInterval(sessionTimer);clearInterval(idleTimer);sessionTimer=idleTimer=null;}
async function forceLogout(reason){stopSessionWatch();sessionStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(ACTIVITY_KEY);currentUser=null;if(supabase)await supabase.auth.signOut();$("homeLogout").classList.add("hidden");$("adminPanel").classList.add("hidden");showLogin();closeModal();if(reason)showToast(reason);}
function touchActivity(){if(currentUser)sessionStorage.setItem(ACTIVITY_KEY,String(Date.now()));}
function startSessionWatch(){
  stopSessionWatch();const now=Date.now();if(!sessionStorage.getItem(SESSION_KEY))sessionStorage.setItem(SESSION_KEY,String(now));sessionStorage.setItem(ACTIVITY_KEY,String(now));
  const check=async()=>{if(!currentUser)return;const started=Number(sessionStorage.getItem(SESSION_KEY)||0),last=Number(sessionStorage.getItem(ACTIVITY_KEY)||0),t=Date.now();if(!started||t-started>=MAX_SESSION_MS){await forceLogout("Sua sessão atingiu o limite de 2 horas. Entre novamente com e-mail e senha.");return;}if(!last||t-last>=IDLE_LIMIT_MS){await forceLogout("Sua sessão foi encerrada após 15 minutos sem atividade.");}};
  sessionTimer=setInterval(check,10000);
  if(!window.__ndrActivityBound){["pointerdown","keydown","touchstart","scroll"].forEach(ev=>window.addEventListener(ev,touchActivity,{passive:true}));window.__ndrActivityBound=true;}document.addEventListener("visibilitychange",()=>{if(!document.hidden)check();});
}
async function setAdminSession(user){
  let data,error;
  try { ({data,error}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle()); }
  catch(err) { console.error("NDR CENTRAL: erro ao consultar perfil",err); showLogin(`Não foi possível verificar o perfil: ${err?.message||"falha de comunicação"}`); return; }
  if(error){ console.error("NDR CENTRAL: erro ao consultar public.profiles",error); showLogin(`Falha ao verificar perfil: ${error.message}${error.code?` (código ${error.code})`:""}`); return; }
  if(data?.role!=="admin"){await supabase.auth.signOut();showLogin("Login realizado, mas esta conta não possui perfil administrativo.");return;}
  currentUser=user;$("homeLogout").classList.remove("hidden");$("loginForm").classList.add("hidden");$("adminPanel").classList.remove("hidden");$("modalTitle").textContent="Administração do painel";await loadSystems();renderAdminList();startSessionWatch();
}
function openModal(){ $("adminModal").classList.remove("hidden"); if(!currentUser){showLogin();}else{$("loginForm").classList.add("hidden");$("adminPanel").classList.remove("hidden");} }
function closeModal(){ $("adminModal").classList.add("hidden"); }
async function checkSession(){
  if(!supabase)return;const {data:{session}}=await supabase.auth.getSession();if(!session)return;
  const started=Number(sessionStorage.getItem(SESSION_KEY)||0);if(started&&Date.now()-started>=MAX_SESSION_MS){await forceLogout("Sua sessão expirou. Entre novamente.");return;}
  await setAdminSession(session.user);
}
$("adminOpen").addEventListener("click",openModal);$("modalClose").addEventListener("click",closeModal);$("homeLogout").addEventListener("click",async()=>{await forceLogout("Sessão administrativa encerrada.");});$("searchInput").addEventListener("input",renderSystems);$("categoryFilter").addEventListener("change",renderSystems);
$("forgotPassword").addEventListener("click",showRecoveryRequest);$("backToLogin").addEventListener("click",()=>{passwordRecoveryMode=false;showLogin();});
$("recoveryRequestForm").addEventListener("submit",async e=>{e.preventDefault();if(!supabase){$("recoveryMessage").textContent="Supabase não configurado.";return;}const email=$("recoveryEmail").value.trim();const redirectTo=window.location.origin+window.location.pathname;const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo});if(error){$("recoveryMessage").textContent="Não foi possível solicitar a recuperação. Tente novamente.";$("recoveryMessage").classList.add("error");return;}$("recoveryMessage").classList.remove("error");$("recoveryMessage").textContent="Se o endereço estiver cadastrado, enviaremos um link de recuperação. Confira também o spam.";});
$("recoveryUpdateForm").addEventListener("submit",async e=>{e.preventDefault();const password=$("newPassword").value,confirm=$("confirmPassword").value;if(password.length<12){$("recoveryUpdateMessage").textContent="Use pelo menos 12 caracteres.";return;}if(password!==confirm){$("recoveryUpdateMessage").textContent="As senhas não coincidem.";$("recoveryUpdateMessage").classList.add("error");return;}const {error}=await supabase.auth.updateUser({password});if(error){$("recoveryUpdateMessage").textContent="Não foi possível atualizar a senha. Solicite um novo link e tente novamente.";$("recoveryUpdateMessage").classList.add("error");return;}$("recoveryUpdateMessage").classList.remove("error");$("recoveryUpdateMessage").textContent="Senha atualizada. Você já pode entrar com a nova senha.";await supabase.auth.signOut();passwordRecoveryMode=false;history.replaceState({},document.title,window.location.pathname);setTimeout(()=>showLogin("Senha alterada. Entre novamente com sua nova senha."),1200);});
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginMessage").textContent="";if(!supabase){$("loginMessage").textContent="O Supabase ainda não está configurado.";$("loginMessage").classList.add("error");return;}const button=$("loginForm").querySelector('button[type="submit"]');button.disabled=true;button.textContent="Entrando…";const {data,error}=await supabase.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});button.disabled=false;button.innerHTML='Continuar <span>→</span>';if(error){console.error("NDR CENTRAL: falha no login",error);$("loginMessage").textContent=`Falha no login: ${error.message||"verifique e-mail e senha"}`;$("loginMessage").classList.add("error");return;}sessionStorage.setItem(SESSION_KEY,String(Date.now()));sessionStorage.setItem(ACTIVITY_KEY,String(Date.now()));await setAdminSession(data.user);});
$("logoutButton").addEventListener("click",async()=>{await forceLogout("Sessão administrativa encerrada.");});
$("systemForm").addEventListener("submit",async e=>{e.preventDefault();if(!supabase||!currentUser)return;const id=$("systemId").value;let url;try{url=normalizeUrl($("systemUrl").value);}catch(err){$("systemMessage").textContent=err.message;$("systemMessage").classList.add("error");return;}const payload={name:$("systemName").value.trim(),url,description:$("systemDescription").value.trim(),category:$("systemCategory").value,status:$("systemStatus").value,icon:$("systemIcon").value.trim()||"✦",sort_order:Number($("systemOrder").value||10),updated_at:new Date().toISOString()};if(!payload.name)return;const result=id?await supabase.from("systems").update(payload).eq("id",id):await supabase.from("systems").insert(payload);if(result.error){$("systemMessage").textContent="Erro ao salvar. Verifique as permissões e tente novamente.";$("systemMessage").classList.add("error");return;}resetForm();await loadSystems();renderAdminList();showToast(id?"Sistema atualizado.":"Sistema cadastrado.");});
$("cancelEdit").addEventListener("click",resetForm);
$("adminList").addEventListener("click",async e=>{const editId=e.target.dataset.edit,deleteId=e.target.dataset.delete;if(editId){const s=systems.find(x=>String(x.id)===String(editId));if(!s)return;$("systemId").value=s.id;$("systemName").value=s.name;$("systemUrl").value=s.url||"";$("systemDescription").value=s.description||"";$("systemCategory").value=s.category;$("systemStatus").value=s.status;$("systemIcon").value=s.icon||"✦";$("systemOrder").value=s.sort_order??10;$("saveSystemButton").innerHTML='Atualizar sistema <span>→</span>';$("cancelEdit").classList.remove("hidden");$("systemMessage").textContent="";$("systemForm").scrollIntoView({behavior:"smooth",block:"start"});}if(deleteId){const s=systems.find(x=>String(x.id)===String(deleteId));if(!s||!confirm(`Excluir "${s.name}"? Essa ação não pode ser desfeita.`))return;const {error}=await supabase.from("systems").delete().eq("id",deleteId);if(error){showToast("Não foi possível excluir o sistema.");return;}await loadSystems();renderAdminList();showToast("Sistema excluído.");}});
fillCategoryOptions();await loadSystems();if(!recoveryCallback)await checkSession();
