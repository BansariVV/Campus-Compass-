const STORAGE_KEY = "campusCompassLocations";
const THEME_KEY = "campusCompassDark";
const BUILDING_NAMES_KEY = "campusCompassBuildingNames";
const EXAM_CENTERS_KEY = "campusCompassExamCenters";
const defaultBuildingNames = {
  rngpit: "RNGPIT (Degree College)",
  electrical: "Electrical Building",
  mechanical: "Mechanical Building",
  chemical: "Chemical Building",
  boysHostel: "Boys Hostel",
  girlsHostel: "Girls Hostel",
  canteen: "Canteen",
  workshop: "Workshop"
};
let buildingNames = loadBuildingNames();
let examCenters = loadExamCenters();

function loadBuildingNames(){
  try{return {...defaultBuildingNames,...(JSON.parse(localStorage.getItem(BUILDING_NAMES_KEY))||{})};}
  catch(e){return {...defaultBuildingNames};}
}
function saveBuildingNames(){localStorage.setItem(BUILDING_NAMES_KEY,JSON.stringify(buildingNames));}
function loadExamCenters(){
  try{const x=JSON.parse(localStorage.getItem(EXAM_CENTERS_KEY));return Array.isArray(x)?x:[];}
  catch(e){return [];}
}
function saveExamCenters(){localStorage.setItem(EXAM_CENTERS_KEY,JSON.stringify(examCenters));}
function buildingName(key){return buildingNames[key]||defaultBuildingNames[key]||key;}
function buildingKeyForLocation(name){
  return Object.keys(buildingNames).find(k=>buildingNames[k]===name)||null;
}

const defaultLocations = [
  {id:"library",name:"Library",building:"Chemical",floor:"2nd Floor",category:"Library",description:"The campus library is located in the Chemical Building on the second floor."},
  {id:"admin",name:"Administration Office",building:"Electrical",floor:"Ground Floor",category:"Administration",description:"Administration Office is located on the ground floor of the Electrical Building."},
  {id:"principal",name:"Principal's Office",building:"Electrical",floor:"Ground Floor",category:"Principal Office",description:"Principal's Office is on the right side of the Electrical Building ground floor."},
  {id:"electrical",name:"Electrical Department",building:"Electrical",floor:"Multiple Floors",category:"Department Office",description:"Electrical Department facilities are located in the Electrical Building."},
  {id:"mechanical",name:"Mechanical Department",building:"Mechanical",floor:"Multiple Floors",category:"Department Office",description:"Mechanical Department facilities are located in the Mechanical Building."},
  {id:"chemical",name:"Chemical Department",building:"Chemical",floor:"Multiple Floors",category:"Department Office",description:"Chemical Department facilities are located in the Chemical Building."},
  {id:"elabs",name:"Electrical Labs",building:"Electrical",floor:"2nd Floor",category:"Laboratory",description:"Electrical laboratories are on the second floor of the Electrical Building."},
  {id:"mlabs",name:"Mechanical Labs",building:"Mechanical",floor:"2nd Floor",category:"Laboratory",description:"Mechanical laboratories are in the Mechanical Building."},
  {id:"clabs",name:"Chemical Labs",building:"Chemical",floor:"Ground Floor",category:"Laboratory",description:"Chemical laboratories are located on the ground floor of the Chemical Building."},
  {id:"classrooms",name:"Classrooms",building:"Electrical",floor:"1st Floor",category:"Classroom",description:"Classrooms are located on the first floor of the Electrical Building."},
  {id:"washrooms",name:"Washrooms",building:"Chemical",floor:"Ground Floor",category:"Washroom",description:"Washrooms are on the ground floor/right-side area and follow the campus department layout."},
  {id:"parking",name:"Parking",building:"Campus",floor:"Ground Level",category:"Parking",description:"Campus parking is located near the main campus access area."},
  {id:"medical",name:"Medical Room",building:"Electrical",floor:"Ground Floor",category:"Medical Room",description:"The medical room is available on the Electrical Building ground floor."},
  {id:"entrance",name:"Main Entrance",building:"Campus",floor:"Ground Level",category:"Other",description:"The main entrance is the primary campus entry point."}
];

let locations = defaultLocations.slice();
let backendReady = false;
let currentPage = "login";
let selectedBuilding = null;
let editingId = null;
let currentUser = JSON.parse(localStorage.getItem("campusCompassUser") || "null");

function loadLocations(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultLocations; }
  catch(e){ return defaultLocations; }
}

async function loadLocationsFromBackend(){
  // Live Server mode: use browser storage, so no Flask server is required.
  locations = loadLocations();
  backendReady = false;
  render();
}

async function saveLocations(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
}
function isLoggedIn(){ return !!currentUser; }
function isAdmin(){ return currentUser?.role === "admin"; }

function loginHTML(){
 return `<div class="login-page">
   <div class="login-card">
     <div class="login-brand"><div class="brand-icon">◉</div><div><h1>Campus Compass</h1><p>N G Patel Polytechnic</p></div></div>
     <h2>Welcome back</h2>
     <p class="login-subtitle">Sign in to continue to your campus.</p>
     <div id="loginFormArea"></div>
     <div class="login-note">Campus Compass • Smart Campus Navigation System</div>
     <button class="admin-access" type="button" onclick="showLoginForm('admin')" aria-label="Administrator login" title="Administrator access"><span aria-hidden="true">⚙</span></button>
   </div>
 </div>`;
}

function showLoginForm(role){
 const area=document.getElementById("loginFormArea");
 if(!area)return;
 const title=role==="admin"?"Admin Login":"Student Login";
 const icon=role==="admin"?"⚙":"🎓";
 area.innerHTML=`<div class="login-form">
   <div class="login-form-title"><span>${icon}</span><div><b>${title}</b><small>${role==="admin"?"Administrator access":"Student access"}</small></div></div>
   <input id="loginUser" class="input" placeholder="Username" autocomplete="username">
   ${role==="admin"?"<input id=\"loginPass\" class=\"input\" type=\"password\" placeholder=\"Password\" autocomplete=\"current-password\">":""}
   <button class="primary-btn login-btn" onclick="performLogin('${role}')">Login</button>
   <div id="loginError" class="login-error"></div>
   <button class="back-login" onclick="${role==="admin"?"showLoginForm('student')":"clearLoginForm()"}">${role==="admin"?"← Back to student login":""}</button>
 </div>`;
 document.getElementById("loginUser").focus();
}
function clearLoginForm(){const a=document.getElementById("loginFormArea");if(a)a.innerHTML="";}

function performLogin(role){
 const username=(document.getElementById("loginUser")?.value||"").trim();
 const password=document.getElementById("loginPass")?.value||"";
 const valid=(role==="admin" && username==="admin" && password==="admin123") ||
             (role==="student" && username.length>0);
 if(!valid){
   const e=document.getElementById("loginError");
   if(e)e.textContent=role==="admin"?"Incorrect username or password.":"Please enter a username.";
   return;
 }
 currentUser={username,role};
 localStorage.setItem("campusCompassUser",JSON.stringify(currentUser));
 currentPage="landing";
 render();
 toast(`Logged in as ${role}.`);
}
function logout(){
 currentUser=null;
 localStorage.removeItem("campusCompassUser");
 currentPage="login";
 render();
}
function byId(id){ return locations.find(x=>x.id===id); }
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function iconFor(cat){return ({Library:"▣",Administration:"♙","Principal Office":"▢",Laboratory:"⚗",Classroom:"▤",Washroom:"⌖",Parking:"▰","Department Office":"⚡","Medical Room":"✚",Other:"⌂"}[cat]||"●")}
function setPage(p){
  if(p==="admin" && !isAdmin()){toast("Admin login required.");return}
  if(p!=="login" && !isLoggedIn()){currentPage="login";render();return}
  currentPage=p;selectedBuilding=null;render()
}
function navigateTo(id){currentPage="navigate";render();setTimeout(()=>{const sel=document.getElementById("destination");if(sel){sel.value=id;showRoute()}},0)}
function locationDetails(id){
  const l=byId(id); if(!l)return;
  const main=document.querySelector(".main");
  main.innerHTML=`<h1 class="page-title">${esc(l.name)}</h1>
  <p class="subtitle">Campus location details</p>
  <div class="card location-card" style="max-width:760px">
    <span class="tag">${esc(l.category)}</span>
    <h2 style="margin:15px 0 8px">${esc(l.name)}</h2>
    <div class="location-meta"><b>Building:</b> ${esc(l.building)}<br><b>Floor:</b> ${esc(l.floor)}</div>
    <p style="line-height:1.6">${esc(l.description)}</p>
    <div class="card-actions">
      <button class="small-btn primary" onclick="navigateTo('${esc(l.id)}')">🧭 Navigate Here</button>
      <button class="small-btn" onclick="setPage('map');setTimeout(()=>openBuilding('${esc(l.building)}'),0)">🗺️ View on Map</button>
      <button class="small-btn" onclick="setPage('locations')">← Back to Locations</button>
    </div>
  </div>`;
}

function render(){
  const app=document.getElementById("app");
  if(currentPage==="login"){app.innerHTML=loginHTML();showLoginForm("student");return}
  if(!isLoggedIn()){currentPage="login";app.innerHTML=loginHTML();showLoginForm("student");return}
  if(currentPage==="landing"){app.innerHTML=landingHTML();return}
  app.innerHTML=shellHTML();
  const main=document.querySelector(".main");
  if(currentPage==="home") main.innerHTML=homeHTML();
  if(currentPage==="locations") main.innerHTML=locationsHTML();
  if(currentPage==="navigate") main.innerHTML=navigateHTML();
  if(currentPage==="map") main.innerHTML=mapHTML();
  if(currentPage==="assistant") main.innerHTML=assistantHTML();
  if(currentPage==="exam-center") main.innerHTML=examCenterHTML();
  if(currentPage==="admin") main.innerHTML=adminHTML();
  bindPageEvents();
}
function landingHTML(){return `<div class="landing">
 <div class="landing-overlay"></div>
 <div class="landing-inner">
  <div class="badge">◉ &nbsp; Smart Campus Navigation System</div>
  <div class="landing-photo-card">
   <div class="landing-mini-logo">◉</div>
   <div>
    <span class="landing-kicker">Welcome to</span>
    <h1>N G Patel Polytechnic</h1>
    <div class="place">⌖ Isroli, Navsari — Gujarat</div>
   </div>
  </div>
  <h2>Campus Compass</h2>
  <p>Explore the campus, find your destination, and get simple step-by-step directions to classrooms, laboratories, offices, and facilities.</p>
  <button class="primary-btn start-nav-btn" onclick="setPage('home')"><span>🧭</span> Start Navigating <strong>→</strong></button>
  <div class="landing-hints"><span>⌕ Search locations</span><span>◫ Explore the map</span><span>⌖ Get directions</span></div>
  <div class="landing-footer">Govt. of Gujarat – Directorate of Technical Education</div>
 </div></div>`}
function shellHTML(){
 const nav=[["home","◉","Home"],["locations","⌕","Locations"],["navigate","⌖","Navigate"],["map","◫","Map"],["exam-center","▣","Exam Center"],["assistant","▢","Assistant"]];
 if(isAdmin()) nav.push(["admin","⚙","Admin"]);
 return `<div class="app-shell"><aside class="sidebar">
  <div class="brand"><span class="brand-icon">◉</span><span>Campus<br>Compass</span></div>
  <nav class="nav">${nav.map(([p,i,n])=>`<button class="${currentPage===p?'active':''}" onclick="setPage('${p}')"><span>${i}</span>${n}</button>`).join("")}</nav>
  <div class="sidebar-bottom">
   <div class="user-badge"><span>${isAdmin()?"⚙":"🎓"}</span><div><b>${esc(currentUser?.username||"User")}</b><small>${isAdmin()?"Administrator":"Student"}</small></div></div>
   <button class="theme-btn" onclick="toggleTheme()">☾ &nbsp; Dark Mode</button>
   <button class="logout-btn" onclick="logout()">↪ &nbsp; Logout</button>
  </div>
 </aside><main class="main"></main></div>`;
}

function homeHTML(){
 const preferred=[
  ["Administration Office","Administration Office"],
  ["Electrical Department","Electrical Building"],
  ["Mechanical Department","Mechanical Building"],
  ["Chemical Department","Chemical Building"],
  ["Library","Library"]
 ];
 const cards=preferred.map(([name,label])=>{const l=locations.find(x=>x.name===name);return l?{...l,displayName:label}:null}).filter(Boolean);
 const quickPhotos={
  "Administration Office":"images/quick-admin.png",
  "Electrical Department":"images/quick-electrical.png",
  "Mechanical Department":"images/quick-mechanical.png",
  "Chemical Department":"images/quick-chemical.png",
  "Library":"images/quick-library.png"
 };
 const quickPhoto=(name)=>quickPhotos[name]||"images/quick-library.png";
 return `<section class="hero"><div class="hero-glow"></div><div class="hero-badge">◉ N G Patel Polytechnic</div><h1>Campus Compass</h1><p>Find classrooms, labs, offices, and facilities across campus — instantly.</p>
 <form class="searchbar" onsubmit="event.preventDefault();quickSearch()"><input id="homeSearch" placeholder="Search for a location..." /><button type="button" class="voice-search-btn" title="Search by voice" aria-label="Search by voice" onclick="startVoiceSearch('homeSearch')">🎙</button><button type="submit">Search</button></form>
 </section>
 <h2 class="section-title">Quick Access</h2>
 <div class="quick-grid">${cards.map((l,i)=>`<div class="quick-card" onclick="locationDetails('${l.id}')"><div class="quick-img" style="--c1:${['#6b8e67','#7da36f','#5f8460','#8aa86f','#a3b88a'][i]||'#6b8e67'};--c2:${['#a9bd8e','#a6bf91','#94ad83','#b4c795','#c3d1a9'][i]||'#a9bd8e'}"><img src="${quickPhoto(l.name)}" alt="${esc(l.displayName||l.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><span class="quick-fallback">${iconFor(l.category)}</span></div><div class="quick-name">${esc(l.displayName||l.name)}</div></div>`).join("")}</div>
 <div class="lower-grid"><div><h2 class="section-title">Buildings Overview</h2><div class="card overview-card" style="padding:25px;line-height:1.8"><b>Electrical</b> — Classrooms (1st), Electrical Labs (2nd), Administration & Principal (Ground)<br><b>Mechanical</b> — Mechanical facilities and laboratories<br><b>Chemical</b> — Chemical Labs (Ground), Library (2nd), Washrooms (Ground)</div></div>
 <div><h2 class="section-title">AI Campus Assistant</h2><div class="card assistant-card"><h2>Ask the Assistant</h2><p>“Where is the Library?” “Which floor has Electrical Labs?” Get instant answers about campus locations.</p><button class="white-btn" onclick="setPage('assistant')">Start Chat</button></div></div></div>`;
}
const campusAliases={
  "lib":"library","libs":"library","the lib":"library","college library":"library","central library":"library",
  "admin":"administration office","administration":"administration office","admin office":"administration office","office":"administration office",
  "electrical":"electrical department","electrical dept":"electrical department","electrical building":"electrical department","elec":"electrical department","ee":"electrical department",
  "mechanical":"mechanical department","mechanical dept":"mechanical department","mechanical building":"mechanical department","mech":"mechanical department",
  "chemical":"chemical department","chemical dept":"chemical department","chemical building":"chemical department","chem":"chemical department",
  "rngpit":"rngpit (degree college)","degree college":"rngpit (degree college)","rngpit building":"rngpit (degree college)",
  "principal":"principal's office","principal office":"principal's office","principal sir office":"principal's office",
  "labs":"laboratories","lab":"laboratory","elab":"electrical labs","e lab":"electrical labs","electrical lab":"electrical labs","electrical labs":"electrical labs",
  "mlab":"mechanical labs","m lab":"mechanical labs","mechanical lab":"mechanical labs","mechanical labs":"mechanical labs",
  "clab":"chemical labs","c lab":"chemical labs","chemical lab":"chemical labs","chemical labs":"chemical labs",
  "class":"classrooms","classes":"classrooms","classroom":"classrooms","rooms":"classrooms","washroom":"washrooms","washrooms":"washrooms","toilet":"washrooms","toilets":"washrooms",
  "parking lot":"parking","car parking":"parking","bike parking":"parking","medical":"medical room","clinic":"medical room","gate":"main entrance","entrance":"main entrance",
  "canteen":"canteen","cafeteria":"canteen","food court":"canteen","workshop":"workshop","boys hostel":"boys hostel","boy hostel":"boys hostel","girls hostel":"girls hostel","girl hostel":"girls hostel"
};
function normalizeVoiceQuery(q){
  let x=(q||"").toLowerCase().trim();
  x=x.replace(/[^a-z0-9'\u0900-\u097f ]+/g," ").replace(/\s+/g," ").trim();
  x=x.replace(/\b(please|can you|could you|would you|show me|tell me|take me|navigate me|navigate|go to|find|where is|where\'s|locate|locate the|open|search for|search|i want to go to|i wanna go to|i want to go|i wanna go|i need to go to|i need to go|i want|i wanna|bring me to|let me go to|please take me to)\b/g," ");
  x=x.replace(/\b(mujhe|mujhko|mujh|main|mai|me|mein|mko|kripya|please|zara|bas)\b/g," ");
  x=x.replace(/\b(jana|jaana|jao|jaye|jaun|jaana hai|jana hai|jaana h|jana h|le chalo|le jao|pahucha do|pahunchao|dikhao|dikhaiye|batao|kahan hai|kahaan hai|kidhar hai|kahan|kahaan|tak|ke liye)\b/g," ");
  x=x.replace(/(मुझे|मुझको|मैं|मे|कृपया|जाना|जाना है|जाऊँ|ले चलो|ले जाओ|पहुंचा दो|दिखाओ|बताओ|कहाँ है|कहां है|किधर है|तक)/g," ");
  x=x.replace(/\s+/g," ").trim();
  return campusAliases[x]||x;
}
function resolveLocationFromQuery(q){
  const raw=(q||"").toLowerCase().trim();
  const normalized=normalizeVoiceQuery(raw);
  let found=locations.find(l=>l.name.toLowerCase()===normalized);
  if(found)return found;
  found=locations.find(l=>l.name.toLowerCase()===raw);
  if(found)return found;
  found=locations.find(l=>`${l.name} ${l.building} ${l.category}`.toLowerCase().includes(normalized));
  if(found)return found;
  const alias=campusAliases[normalized]||normalized;
  found=locations.find(l=>`${l.name} ${l.building} ${l.category}`.toLowerCase().includes(alias));
  if(found)return found;
  return locations.find(l=>l.building.toLowerCase()===normalized || l.category.toLowerCase()===normalized);
}
function quickSearch(){const q=document.getElementById("homeSearch").value.trim().toLowerCase();if(!q)return setPage("locations");setPage("locations");setTimeout(()=>{const s=document.getElementById("locationSearch");s.value=q;filterLocations()},0)}
let activeRecognition=null;
function speechSupported(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}
function startVoiceSearch(inputId="homeSearch"){
  if(!speechSupported()){toast("Voice search is not supported in this browser.");return;}
  if(activeRecognition){activeRecognition.stop();return;}
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const rec=new Recognition(); activeRecognition=rec; rec.lang="en-IN"; rec.interimResults=false; rec.maxAlternatives=3;
  const input=document.getElementById(inputId); if(input) input.placeholder="Listening… say Library, Lib, Electrical, etc.";
  toast("Listening… say a location or building.");
  rec.onresult=e=>{const transcript=e.results[0][0].transcript.trim();if(input)input.value=transcript;const target=resolveLocationFromQuery(transcript);if(target){toast(`Opening ${target.name}.`);locationDetails(target.id);}else if(rec.lang!=="hi-IN"){try{rec.stop();}catch(_){};const HindiRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;const hi=new HindiRecognition();activeRecognition=hi;hi.lang="hi-IN";hi.interimResults=false;hi.maxAlternatives=5;toast("Trying Hindi voice search…");hi.onresult=ev=>{const spoken=ev.results[0][0].transcript.trim();const hindiTarget=resolveLocationFromQuery(spoken);if(hindiTarget){toast(`Opening ${hindiTarget.name}.`);locationDetails(hindiTarget.id);}else{if(input)input.value=spoken;quickSearch();toast(`Searching for “${spoken}”.`);}};hi.onerror=()=>{quickSearch();toast(`Searching for “${transcript}”.`);};hi.onend=()=>{activeRecognition=null;if(input)input.placeholder="Search for a location…"};hi.start();}else{quickSearch();toast(`Searching for “${transcript}”.`);}};
  rec.onerror=()=>toast("I couldn't hear that. Please try again.");
  rec.onend=()=>{activeRecognition=null;if(input)input.placeholder="Search for a location…"};
  rec.start();
}
function startVoiceNavigation(){
  // Compatibility wrapper: voice commands now open the matched location directly.
  startVoiceSearch("homeSearch");
}

function locationsHTML(){
 return `<h1 class="page-title">Campus Directory</h1><p class="subtitle">Find classrooms, labs, offices, and campus facilities.</p>
 <div class="card filters"><input id="locationSearch" class="input" placeholder="Search locations..." oninput="filterLocations()">
 <select id="buildingFilter" class="select" onchange="filterLocations()"><option>All Buildings</option>${["Electrical","Mechanical","Chemical","Campus"].map(b=>`<option>${b}</option>`).join("")}</select>
 <select id="categoryFilter" class="select" onchange="filterLocations()"><option>All Categories</option>${[...new Set(locations.map(l=>l.category))].map(c=>`<option>${esc(c)}</option>`).join("")}</select></div>
 <div id="locationResults" class="results-grid"></div>`;
}
function filterLocations(){
 const q=(document.getElementById("locationSearch")?.value||"").toLowerCase(), b=document.getElementById("buildingFilter")?.value, c=document.getElementById("categoryFilter")?.value;
 const arr=locations.filter(l=>(!q||`${l.name} ${l.building} ${l.floor} ${l.category}`.toLowerCase().includes(q))&&(b==="All Buildings"||l.building===b)&&(c==="All Categories"||l.category===c));
 document.getElementById("locationResults").innerHTML=arr.length?arr.map(l=>`<div class="card location-card"><span class="tag">${esc(l.category)}</span><h3>${esc(l.name)}</h3><div class="location-meta">📍 ${esc(l.building)}<br>🪜 ${esc(l.floor)}</div><div class="card-actions"><button class="small-btn primary" onclick="locationDetails('${l.id}')">View Location</button><button class="small-btn" onclick="navigateTo('${l.id}')">Navigate</button></div></div>`).join(""):`<div class="empty-state" style="grid-column:1/-1;padding:60px"><div class="big-icon">⌕</div><h2>No locations found</h2></div>`;
}

function optionHTML(selected=""){return `<option value="">Select a location...</option>`+locations.map(l=>`<option value="${l.id}" ${selected===l.id?"selected":""}>${esc(l.name)} — ${esc(l.building)}, ${esc(l.floor)}</option>`).join("")}
function navigateHTML(){return `<h1 class="page-title">Navigation</h1><p class="subtitle">Get step-by-step directions across campus.</p>
 <div class="card route-box"><div class="field"><label>⌖ Starting Point</label><select id="start" class="select">${optionHTML()}</select></div><button class="swap" onclick="swapRoute()">⇄</button><div class="field"><label>➤ Destination</label><select id="destination" class="select" onchange="showRoute()">${optionHTML()}</select></div></div>
 <div id="routeResult" class="card route-result empty-state"><div class="big-icon">◫</div><h2>Ready to guide you</h2><p>Select your starting point and destination above to get step-by-step walking directions.</p></div>`}
function swapRoute(){const a=document.getElementById("start"),b=document.getElementById("destination");[a.value,b.value]=[b.value,a.value];showRoute()}
function showRoute(){
 const a=byId(document.getElementById("start")?.value),b=byId(document.getElementById("destination")?.value),out=document.getElementById("routeResult");
 if(!a||!b||a.id===b.id){out.className="card route-result empty-state";out.innerHTML='<div class="big-icon">◫</div><h2>Ready to guide you</h2><p>Select different starting and destination locations.</p>';return}
 const same=a.building===b.building;
 const steps=same?[
  `Start from ${a.name}.`,`Enter/stay inside the ${a.building} Building.`,`Go to the ${b.floor}.`,`Follow the signs for ${b.name}.`,`You have reached ${b.name}.`
 ]:[
  `Start from ${a.name}.`,`Walk toward the ${b.building} Building.`,`Enter the ${b.building} Building.`,`Go to the ${b.floor}.`,`Follow the signs for ${b.name}.`,`You have reached ${b.name}.`
 ];
 out.className="card route-result";out.innerHTML=`<h2>Route to ${esc(b.name)}</h2><p><b>From:</b> ${esc(a.name)} &nbsp; → &nbsp; <b>To:</b> ${esc(b.name)}</p><ol class="route-steps">${steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol><button class="small-btn primary" onclick="locationDetails('${b.id}')">View Destination Details</button>`;
}

const campusZones=[
 {id:"boys-hostel",name:buildingName("boysHostel"),icon:"🏠",type:"hostel",top:"4%",left:"25%",width:"50%",height:"14%",desc:"Residential hostel for male students, on the north edge of the campus overlooking the playground."},
 {id:"girls-hostel",name:buildingName("girlsHostel"),icon:"🏠",type:"hostel alt",top:"16%",left:"2.5%",width:"10%",height:"48%",desc:"Residential hostel for female students, along the west boundary of the campus."},
 {id:"playground",name:"Playground",icon:"⚽",type:"field",top:"19.5%",left:"25.5%",width:"49%",height:"22%",desc:"Sports ground used for football, athletics practice, and campus-wide events."},
 {id:"workshop",name:buildingName("workshop"),icon:"🔧",type:"service",top:"21%",left:"80%",width:"17.5%",height:"10.5%",desc:"Practical workshop bay shared across engineering branches."},
 {id:"canteen",name:buildingName("canteen"),icon:"🍽",type:"service alt",top:"33.5%",left:"80%",width:"17.5%",height:"11.5%",desc:"Campus canteen — food, snacks, and a place to unwind between classes."},
 {id:"rngpit",name:buildingName("rngpit"),short:buildingName("rngpit").replace(/\s*\(Degree College\)/i,""),icon:"🎓",type:"academic a",top:"43.5%",left:"14.5%",width:"18%",height:"15%",building:"RNGPIT",desc:"The degree-college wing, RNGPIT, seated alongside the polytechnic departments."},
 {id:"electrical",name:buildingName("electrical"),short:buildingName("electrical").replace(/\s*Building$/i,""),icon:"⚡",type:"academic b",top:"43.5%",left:"34%",width:"13.5%",height:"15%",building:"Electrical"},
 {id:"mechanical",name:buildingName("mechanical"),short:buildingName("mechanical").replace(/\s*Building$/i,""),icon:"⚙",type:"academic c",top:"43.5%",left:"49%",width:"13.5%",height:"15%",building:"Mechanical"},
 {id:"chemical",name:buildingName("chemical"),short:buildingName("chemical").replace(/\s*Building$/i,""),icon:"⚗",type:"academic d",top:"43.5%",left:"64%",width:"18%",height:"15%",building:"Chemical"},
 {id:"parking",name:"Parking",icon:"🅿",type:"parking",top:"63.5%",left:"3.5%",width:"36%",height:"20%",building:"Campus",desc:"Vehicle parking area beside the main access road."},
 {id:"entrance",name:"Main Entrance",icon:"⛩",type:"gate",top:"90%",left:"38%",width:"24%",height:"7%",building:"Campus",desc:"The main gated entrance to N G Patel Polytechnic — the start of every visit."}
];
/* ---------- Map graphics & interaction (zone positions above are unchanged) ---------- */
const mapLegendExtra=[
 {label:"Road",cls:"legend-road",feature:"road"},
 {label:"Pathway",cls:"legend-pathway",feature:"pathway"},
 {label:"Green Area",cls:"legend-green",feature:"green"}
];
const mapFeatures={
 road:{name:"Campus Roads",icon:"🛣️",accent:"#5c6270",kind:"Road",desc:"The main campus road links the Main Entrance, the roundabout, the parking area and the academic blocks."},
 pathway:{name:"Campus Pathway",icon:"🚶",accent:"#b99a55",kind:"Pathway",desc:"A walking path that runs around the campus and connects the hostels, playground and academic blocks."},
 green:{name:"Green Area",icon:"🌳",accent:"#6f8f4c",kind:"Garden",desc:"Garden and lawn space beside the parking area, a quiet spot to relax between classes."}
};
const zoneInfo={
 "boys-hostel":{accent:"#b9606f",kind:"Residential"},
 "girls-hostel":{accent:"#a8586d",kind:"Residential"},
 "playground":{accent:"#6f8f4c",kind:"Sports"},
 "workshop":{accent:"#c1963f",kind:"Service"},
 "canteen":{accent:"#b8862f",kind:"Service"},
 "rngpit":{accent:"#c99a5c",kind:"Academic block"},
 "electrical":{accent:"#bd6a45",kind:"Academic block"},
 "mechanical":{accent:"#7f8797",kind:"Academic block"},
 "chemical":{accent:"#c9a54f",kind:"Academic block"},
 "parking":{accent:"#333a58",kind:"Parking"},
 "entrance":{accent:"#1b1e2f",kind:"Entry point"}
};
const zoneArtCfg={
 "boys-hostel":{kind:"hostel",rows:2,cols:14,orn:"flag"},
 "girls-hostel":{kind:"hostel",rows:9,cols:2,tall:true,orn:"flag"},
 "playground":{kind:"field"},
 "workshop":{kind:"workshop"},
 "canteen":{kind:"canteen"},
 "rngpit":{kind:"academic",rows:2,cols:6,orn:"dome"},
 "electrical":{kind:"academic",rows:2,cols:5,orn:"bolt"},
 "mechanical":{kind:"academic",rows:2,cols:5,orn:"gear"},
 "chemical":{kind:"academic",rows:2,cols:6,orn:"chimney"},
 "parking":{kind:"parking"},
 "entrance":{kind:"gate"}
};
const ornSVG={
 dome:'<svg viewBox="0 0 24 24"><path d="M3 21a9 9 0 0 1 18 0z" fill="#f6efe0" stroke="rgba(0,0,0,.35)"/><rect x="11.4" y="1.5" width="1.2" height="6" fill="#c1963f"/><circle cx="12" cy="2.5" r="1.5" fill="#c1963f"/></svg>',
 bolt:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#1b1e2f"/><path d="M13.6 3 6.5 13.4h4.8L10.2 21l7.3-10.6h-4.7z" fill="#ffd34d"/></svg>',
 gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.2" fill="none" stroke="#4a4f5c" stroke-width="3.6" stroke-dasharray="3.2 3.2"/><circle cx="12" cy="12" r="6.2" fill="#d7dbe3" stroke="#4a4f5c" stroke-width="1.5"/><circle cx="12" cy="12" r="2.3" fill="#4a4f5c"/></svg>',
 chimney:'<svg viewBox="0 0 24 24"><rect x="9" y="9" width="6" height="15" fill="#8a4b36"/><rect x="8" y="8" width="8" height="2.6" fill="#6d3826"/><circle class="smoke s1" cx="12" cy="6" r="2.3" fill="#fff"/><circle class="smoke s2" cx="14" cy="4" r="2.7" fill="#fff"/></svg>',
 flag:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="1.7" height="19" fill="#5a4a3e"/><path d="M6.7 4h12.5l-3.2 3.6 3.2 3.6H6.7z" fill="#f0883e"/></svg>'
};
const parkingCars=[["#e8553d","#f2c14e","#4aa3df",null,"#f4f1ea","#6fbf73","#b86adf",null],["#4aa3df",null,"#e8553d","#f4f1ea","#f2c14e",null,"#6fbf73","#e8553d"]];
const mapTrees=[
 [6.5,7,1.1],[11,5,.9],[15.5,8.5,1],[20,5,.85],[8,12.5,.9],[22,11,1],
 [78,5.5,1],[84,9,1.1],[90,5,.9],[95,10,1],[81,14.5,.9],[88,16.5,1],[94,17,.85],
 [14.5,21,1],[19,27,1.1],[15,33,.9],[21,38,1],[16.5,41,.85],[22.5,22.5,.85],
 [77,28,.9],[77.5,37.5,1],[76.5,43,.8],
 [86,49,1.1],[91.5,53,1],[95,48,.85],[88,57.5,.9],[94.5,58.5,1],[84,54,.8],
 [6,89,1.1],[12,93,.9],[18,88,1],[24,94,.85],[30,89.5,1],[9,96,.8],[34.5,94,.9],
 [67.5,88.5,1],[73,93.5,.9],[79,89,1.1],[85,94,.85],[91,88.5,1],[96,93.5,.9]
];
const mapCars=[
 {cls:"car-v car-down",x:"16%",c:"#e8553d",d:"-1s",t:"9s"},
 {cls:"car-v car-down",x:"16%",c:"#f2c14e",d:"-5.5s",t:"9s"},
 {cls:"car-v car-up",x:"62%",c:"#4aa3df",d:"-3s",t:"10s"},
 {cls:"car-v car-up",x:"62%",c:"#f4f1ea",d:"-8s",t:"10s"}
];
const mapCarsH=[
 {cls:"car-h car-east",y:"58%",c:"#6fbf73",d:"-2s",t:"14s"},
 {cls:"car-h car-east",y:"58%",c:"#e8553d",d:"-9s",t:"14s"},
 {cls:"car-h car-west",y:"14%",c:"#f2c14e",d:"-5s",t:"16s"},
 {cls:"car-h car-west",y:"14%",c:"#b86adf",d:"-12s",t:"16s"}
];
function windowsHTML(r,c){return `<span class="a-win" style="--r:${r};--c:${c}">${"<i></i>".repeat(r*c)}</span>`}
function zoneArt(z){
 const cfg=zoneArtCfg[z.id]||{};
 const orn=cfg.orn?`<span class="a-orn orn-${cfg.orn}">${ornSVG[cfg.orn]}</span>`:"";
 if(cfg.kind==="academic")return `<span class="zone-art art-academic"><span class="a-roof"></span>${windowsHTML(cfg.rows,cfg.cols)}<span class="a-door"></span>${orn}</span>`;
 if(cfg.kind==="hostel")return `<span class="zone-art art-hostel${cfg.tall?" is-tall":""}"><span class="a-roof"></span>${windowsHTML(cfg.rows,cfg.cols)}${orn}</span>`;
 if(cfg.kind==="field")return `<span class="zone-art art-field"><span class="f-track"></span><span class="f-mid"></span><span class="f-circle"></span><span class="f-goal f-goal-l"></span><span class="f-goal f-goal-r"></span></span>`;
 if(cfg.kind==="workshop")return `<span class="zone-art art-workshop"><span class="w-saw"></span><span class="w-stack"></span><span class="w-door"></span></span>`;
 if(cfg.kind==="canteen")return `<span class="zone-art art-canteen"><span class="c-awning"></span><span class="c-scallop"></span><span class="c-table c-t1"></span><span class="c-table c-t2"></span><span class="c-table c-t3"></span></span>`;
 if(cfg.kind==="parking"){const row=a=>`<span class="p-row">${a.map(c=>`<span class="p-stall">${c?`<b class="p-car" style="--car:${c}"></b>`:""}</span>`).join("")}</span>`;return `<span class="zone-art art-parking">${row(parkingCars[0])}${row(parkingCars[1])}</span>`}
 if(cfg.kind==="gate")return `<span class="zone-art art-gate"><span class="g-pillar g-l"></span><span class="g-pillar g-r"></span><span class="g-barrier"></span></span>`;
 return `<span class="zone-art"></span>`;
}
function zoneTypeClass(z){return "zone-"+z.type.split(" ").join(" zone-")}
function zoneButton(z){
 const zoneBuildingKey={rngpit:"rngpit",electrical:"electrical",mechanical:"mechanical",chemical:"chemical"}[z.id];
 const zoneBuilding=zoneBuildingKey?buildingName(zoneBuildingKey):z.building;
 const cnt=zoneBuilding?locations.filter(l=>l.building===zoneBuilding).length:0;
 const tall=!!(zoneArtCfg[z.id]&&zoneArtCfg[z.id].tall);
 const below=parseFloat(z.top)<12;
 const compact=["academic","workshop","canteen","gate"].includes((zoneArtCfg[z.id]||{}).kind);
 const tip=cnt?`${cnt} place${cnt>1?"s":""} · click for details`:"Click for details";
 return `<button class="zone ${zoneTypeClass(z)}${tall?" zone-tall":""}${compact?" zone-compact":""}${below?" tip-below":""}" data-zone="${z.id}" style="top:${z.top};left:${z.left};width:${z.width};height:${z.height}" onclick="openZone('${z.id}')" aria-label="${esc(z.name)}. ${tip}">${zoneArt(z)}<span class="zone-plate"><span class="zone-icon">${z.icon}</span><span class="zone-label">${esc(z.short||z.name)}</span></span><span class="zone-tip">${esc(z.name)}<small>${tip}</small></span></button>`;
}
function featAttrs(id){const f=mapFeatures[id];return `data-feature="${id}" role="button" tabindex="0" aria-label="${esc(f.name)}. Click for details" title="${esc(f.name)}" onclick="openFeature('${id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openFeature('${id}')}"`}
function mapHTML(){return `<h1 class="page-title">Campus Map</h1><p class="subtitle">Illustrated map of N G Patel Polytechnic campus. Click any block to explore it.</p>
 <div class="map-layout"><div class="card map-card"><div class="map-canvas" id="mapCanvas">
 <div class="compound-wall" aria-hidden="true"></div>
 <div class="pathway-ring" ${featAttrs("pathway")}></div>
 ${mapTrees.map(t=>`<i class="tree" aria-hidden="true" style="left:${t[0]}%;top:${t[1]}%;--s:${t[2]}"></i>`).join("")}
 <div class="garden-patch" ${featAttrs("green")}><span class="garden-path garden-path-h"></span><span class="garden-path garden-path-v"></span></div>
 <div class="road road-main" ${featAttrs("road")}>${mapCars.map(c=>`<i class="car ${c.cls}" style="--x:${c.x};--c:${c.c};animation-delay:${c.d};animation-duration:${c.t}"></i>`).join("")}</div>
 <div class="road road-cross" ${featAttrs("road")}>${mapCarsH.map(c=>`<i class="car ${c.cls}" style="--y:${c.y};--c:${c.c};animation-delay:${c.d};animation-duration:${c.t}"></i>`).join("")}</div>
 <div class="crosswalk crosswalk-l" aria-hidden="true"></div>
 <div class="crosswalk crosswalk-r" aria-hidden="true"></div>
 <div class="roundabout" ${featAttrs("road")}><span class="roundabout-island"></span></div>
 <div class="gate-structure" aria-hidden="true"><span class="gate-pillar gate-pillar-l"></span><span class="gate-arch">N G PATEL POLYTECHNIC</span><span class="gate-pillar gate-pillar-r"></span></div>
 <div class="compass-rose" aria-hidden="true"><i>N</i><i>E</i><i>S</i><i>W</i><span class="compass-needle"></span></div>
 ${campusZones.map(zoneButton).join("")}
 <div class="map-hint" aria-hidden="true">👆 Tap any building to explore</div>
 </div>
 </div>
 <div id="mapPanel" class="card map-panel">${defaultPanelHTML()}</div></div>`}
function defaultPanelHTML(){return `<div class="panel-title"><h2>Select a Zone</h2></div><p class="subtitle" style="margin:12px 0 18px">Click any building, hostel, or facility on the map to see details.</p><div class="panel-sub">Quick jump</div><div class="jump-grid">${campusZones.map(z=>`<button class="jump-chip" onclick="openZone('${z.id}')" onmouseenter="mapHover('${z.id}',true)" onmouseleave="mapHover('${z.id}',false)"><span>${z.icon}</span>${esc(z.short||z.name)}</button>`).join("")}</div>`}
function mapHover(id,on){document.querySelectorAll(`[data-zone="${id}"],[data-feature="${id}"]`).forEach(el=>el.classList.toggle("is-hover",on))}
function setMapSelection(key){
 document.querySelectorAll(".zone,[data-feature]").forEach(el=>el.classList.remove("is-selected"));
 document.querySelectorAll(".legend-chip").forEach(el=>el.classList.toggle("is-active",el.dataset.legend===key));
 document.querySelectorAll(`[data-zone="${key}"],[data-feature="${key}"]`).forEach(el=>el.classList.add("is-selected"));
 const canvas=document.getElementById("mapCanvas");if(canvas)canvas.classList.toggle("has-selection",!!key);
}
function panelHTML(o){
 return `<div class="panel-hero" style="--accent:${o.accent}"><span class="panel-emoji">${o.icon}</span><div><div class="panel-kind">${esc(o.kind)}</div><h2>${esc(o.name)}</h2></div><button class="close" aria-label="Close panel" onclick="closeMapPanel()">×</button></div>`+
 (o.desc?`<p class="panel-desc">${esc(o.desc)}</p>`:"")+
 (o.items&&o.items.length?`<div class="panel-sub">Inside this block · ${o.items.length}</div><div class="panel-list">${o.items.map(l=>`<button onclick="locationDetails('${l.id}')"><span class="pl-ic">${iconFor(l.category)}</span><span class="pl-text"><b>${esc(l.name)}</b><br><span style="color:#61738e">${esc(l.floor)} · ${esc(l.category)}</span></span><span class="pl-go">›</span></button>`).join("")}</div>`:"")+
 (o.navId?`<button class="small-btn primary panel-nav" onclick="navigateTo('${o.navId}')">⌖ Navigate here</button>`:"");
}
function showPanel(html){
 const panel=document.getElementById("mapPanel");if(!panel)return;
 panel.innerHTML=html;
 // Do not scroll the page when a map location is selected. The overview below
 // the map should remain where the user left it; only the map panel content changes.

}
function openZone(id){
 const z=campusZones.find(zz=>zz.id===id); if(!z)return;
 if(window.moveMapCatToZone) window.moveMapCatToZone(id);
 const zoneBuildingKey={rngpit:"rngpit",electrical:"electrical",mechanical:"mechanical",chemical:"chemical"}[id];
 const actualBuilding=zoneBuildingKey?buildingName(zoneBuildingKey):z.building;
 selectedBuilding=actualBuilding||null;
 if(!document.getElementById("mapPanel"))return;
 const info=zoneInfo[z.id]||{accent:"#bd6a45",kind:"Campus"};
 const arr=actualBuilding?locations.filter(l=>l.building===actualBuilding):[];
 setMapSelection(z.id);
 showPanel(panelHTML({icon:z.icon,name:z.name,accent:info.accent,kind:info.kind,desc:z.desc||(arr.length?"Choose a place below to see exactly where it is.":""),items:arr,navId:byId(z.id)?z.id:null}));
}
function openFeature(id){
 const f=mapFeatures[id]; if(!f||!document.getElementById("mapPanel"))return;
 selectedBuilding=null;
 setMapSelection(id);
 showPanel(panelHTML({icon:f.icon,name:f.name,accent:f.accent,kind:f.kind,desc:f.desc,items:[],navId:null}));
}
function openBuilding(building){
 const key=buildingKeyForLocation(building);
 const zoneId=key?({rngpit:"rngpit",electrical:"electrical",mechanical:"mechanical",chemical:"chemical"}[key]):null;
 const z=zoneId?campusZones.find(zz=>zz.id===zoneId):campusZones.find(zz=>zz.building===building);
 if(z)openZone(z.id)
}
function closeMapPanel(){selectedBuilding=null;setMapSelection(null);const p=document.getElementById("mapPanel");if(p)p.innerHTML=defaultPanelHTML()}

function examCenterHTML(){
 const items=examCenters.map((e,i)=>{
   const b=e.buildingKey?buildingName(e.buildingKey):(e.building||"—");
   const zoneKey=Object.keys({rngpit:1,electrical:1,mechanical:1,chemical:1}).find(k=>buildingName(k)===b);
   const time=e.time||"—";
   return `<div class="card exam-student-card"><div class="exam-student-icon">▣</div><div class="exam-student-main"><span class="tag">Exam Center</span><h2>${esc(e.className||"Class")}</h2><div class="exam-student-details"><span>🕒 <b>${esc(time)}</b></span><span>📍 <b>${esc(b)}</b></span></div></div>${zoneKey?`<button class="small-btn primary" onclick="setPage('map');setTimeout(()=>openZone('${zoneKey}'),0)">🗺️ View on Map</button>`:""}</div>`;
 });
 return `<h1 class="page-title">Exam Center</h1><p class="subtitle">Check your exam center, time, building, and class details.</p>
 <div class="exam-student-list">${items.length?items.join(""):`<div class="card exam-student-empty"><div class="big-icon">✓</div><h2>No Exam Center</h2><p>No exam center is currently scheduled.</p></div>`}</div>`;
}

function assistantHTML(){return `<h1 class="page-title">AI Campus Assistant</h1><p class="subtitle">Ask about locations, buildings, shortcuts, directions, facilities, or general campus information.</p>
 <div class="card chat"><div id="messages" class="messages"><div class="message bot">Hello! I’m your Campus Compass assistant. You can ask in short or natural phrases — even “where is lib?”, “electrical lab?”, “where r washrooms?”, or “how do I reach canteen?”</div></div>
 <form class="chat-input" onsubmit="event.preventDefault();sendChat()"><input id="chatInput" class="input" placeholder="Ask about the campus… e.g. “where is lib?”" autocomplete="off"><button type="button" class="chat-mic" onclick="voiceAssistant()" title="Ask by voice">🎙</button><button type="submit">➤</button></form></div>`}
function sendChat(){const input=document.getElementById("chatInput"),q=input.value.trim();if(!q)return;addMessage(q,"user");input.value="";setTimeout(()=>addMessage(answerQuestion(q),"bot"),180)}
function addMessage(text,type){const box=document.getElementById("messages");if(!box)return;const div=document.createElement("div");div.className=`message ${type}`;div.innerHTML=text;box.appendChild(div);box.scrollTop=box.scrollHeight}
function voiceAssistant(){
 if(!speechSupported()){toast("Voice input is not supported in this browser.");return;}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;const rec=new Recognition();rec.lang="en-IN";rec.interimResults=false;rec.maxAlternatives=3;toast("Listening for your question…");
 rec.onresult=e=>{const q=e.results[0][0].transcript.trim();const input=document.getElementById("chatInput");if(input)input.value=q;addMessage(q,"user");if(input)input.value="";const target=resolveLocationFromQuery(q);if(target){toast(`Opening ${target.name}.`);locationDetails(target.id);addMessage(`Opening <b>${esc(target.name)}</b>.`,"bot");}else{setTimeout(()=>addMessage(answerQuestion(q),"bot"),150)}};
 rec.onerror=()=>toast("I couldn't hear the question. Please try again.");rec.start();
}
function answerQuestion(q){
 const low=(q||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
 const compact=normalizeVoiceQuery(low);
 const found=resolveLocationFromQuery(q);
 if(found){
   return `<b>${esc(found.name)}</b> is in the <b>${esc(found.building)}</b>, ${esc(found.floor)}.<br><br>${esc(found.description)}<br><br><button class="small-btn primary" onclick="locationDetails('${found.id}')">View Location</button>`;
 }
 if(/\b(buildings?|departments?|branches?)\b/.test(low)&&/how many|list|which|what are|names/.test(low)) return `The main academic buildings are <b>${esc(buildingName("electrical"))}</b>, <b>${esc(buildingName("mechanical"))}</b>, and <b>${esc(buildingName("chemical"))}</b>. The campus also includes ${esc(buildingName("rngpit"))}, hostels, the canteen, workshop, parking, and other facilities.`;
 if(/\b(first|1st)\s*(floor)?\b/.test(low)&&/electrical|class|room/.test(low)) return `The main <b>Classrooms</b> are on the <b>1st Floor</b> of the ${esc(buildingName("electrical"))}.`;
 if(/\b(second|2nd)\s*(floor)?\b/.test(low)&&/electrical|lab|library/.test(low)) return `<b>Electrical Labs</b> are on the 2nd Floor of the ${esc(buildingName("electrical"))}. The <b>Library</b> is on the 2nd Floor of the ${esc(buildingName("chemical"))}.`;
 if(/\bground|ground floor\b/.test(low)&&/chemical|lab|washroom/.test(low)) return `<b>Chemical Labs</b> and <b>Washrooms</b> are on the Ground Floor of the ${esc(buildingName("chemical"))}.`;
 if(/\bprincipal\b/.test(low)) return `The Principal's Office is on the <b>Ground Floor</b>, on the right side of the ${esc(buildingName("electrical"))}.`;
 if(/\b(admin|administration)\b/.test(low)) return `The Administration Office is on the <b>Ground Floor</b> of the ${esc(buildingName("electrical"))}.`;
 if(/\b(library|lib)\b/.test(low)) return `The <b>Library</b> is on the <b>2nd Floor</b> of the ${esc(buildingName("chemical"))}.`;
 if(/\b(canteen|cafeteria|food)\b/.test(low)) return `The <b>Canteen</b> is behind the Chemical Building, near the Workshop.`;
 if(/\b(workshop)\b/.test(low)) return `The <b>Workshop</b> is beside the Canteen, behind the academic buildings.`;
 if(/\b(playground|sports|ground)\b/.test(low)) return `The <b>Playground</b> is behind the academic buildings and is used for sports and campus activities.`;
 if(/\b(hostel|hostels|accommodation)\b/.test(low)) return `There are <b>Boys Hostel</b> and <b>Girls Hostel</b> areas on the campus. You can ask “Where is the boys hostel?” or “Where is girls hostel?”`;
 if(/\b(parking|park my|vehicle)\b/.test(low)) return `The <b>Parking</b> area is near the main campus access road. Ask “Navigate to parking” for directions.`;
 if(/\b(medical|first aid|doctor)\b/.test(low)) return `The <b>Medical Room</b> is available on the Ground Floor of the ${esc(buildingName("electrical"))}.`;
 if(/\b(exam|exam center|examination)\b/.test(low)) return examCenters.length?`There ${examCenters.length===1?"is":"are"} <b>${examCenters.length}</b> scheduled exam center${examCenters.length===1?"":"s"}. Open <b>Exam Center</b> from the sidebar to see the time, building, and class.`:`There is currently <b>no exam center scheduled</b>.`;
 if(/\b(hello|hi|hey|good morning|good afternoon|good evening)\b/.test(low)) return `Hello! 👋 I can help you find campus locations, buildings, labs, classrooms, the library, exam centers, and directions.`;
 if(/\b(thank|thanks|thx)\b/.test(low)) return `You're welcome! 😊 Ask me anytime if you need another campus location.`;
 if(/\b(help|what can you do|how can you help)\b/.test(low)) return `I can answer questions such as:<br>• Where is the library / <b>lib</b>?<br>• Which floor are Electrical Labs on?<br>• Where is admin / principal / canteen?<br>• How do I reach the workshop or parking?<br>• What buildings are on campus?<br>• Is there an exam center?<br>• Navigate me to Chemical.`;
 if(/\b(fee|fees|placement|admission|course|courses|contact|phone|email|website|result|scholarship|principal name|hod)\b/.test(low)) return `For official information about admissions, fees, courses, placements, contact details, and other college information, please visit the <a href="https://ngpatelpoly.ac.in/" target="_blank" rel="noopener" style="color:#0b55bd;font-weight:700">official N. G. Patel Polytechnic website</a>.`;
 if(/\b(where|location|find|search)\b/.test(low)||compact) return `I can search the campus directory. Try <b>“lib”</b>, <b>“electrical”</b>, <b>“where is admin?”</b>, <b>“chemical lab”</b>, or <b>“navigate to canteen”</b>.`;
 return `I’m focused on N G Patel Polytechnic campus information. You can ask about any location, building, department, lab, classroom, library, washroom, parking, hostel, canteen, workshop, exam center, or navigation.`;
}
function adminHTML(){
 return `<h1 class="page-title">Admin Dashboard</h1><p class="subtitle">Manage campus locations, building names, and exam-center information.</p>
 <div class="stats"><div class="card stat"><div>Total Locations</div><div class="num">${locations.length}</div></div><div class="card stat"><div>Buildings</div><div class="num">4</div></div><div class="card stat"><div>Exam Centers</div><div class="num">${examCenters.length}</div></div></div>
 <div class="card admin-section"><div class="admin-head"><div><b>Building Name Settings</b><div style="color:var(--muted)">Change any main building name. The new name is used throughout the campus map and location directory.</div></div></div>
 <div class="building-name-grid">${[["rngpit","RNGPIT"],["electrical","Electrical"],["mechanical","Mechanical"],["chemical","Chemical"],["boysHostel","Boys Hostel"],["girlsHostel","Girls Hostel"],["canteen","Canteen"],["workshop","Workshop"]].map(([k,label])=>`<div class="building-name-item"><label>${label}</label><div class="inline-edit"><input id="building-${k}" class="input" value="${esc(buildingName(k))}"><button class="small-btn primary" onclick="saveBuildingName('${k}')">Save</button></div></div>`).join("")}</div></div>
 <div class="card admin-section"><div class="admin-head"><div><b>Exam Center Panel</b><div style="color:var(--muted)">Add the exam time, building name, and class name when the college is being used as an exam center.</div></div><button class="add-btn" onclick="openExamModal()">＋ Add Exam Center</button></div>
 <div id="examCenterList" class="exam-center-list"></div></div>
 <div class="card"><div class="admin-head"><div><b>Location Directory</b><div style="color:var(--muted)">Add, edit, or remove campus locations.</div></div><div style="display:flex;gap:10px"><input id="adminSearch" class="input" style="width:280px" placeholder="Search locations..." oninput="renderAdminTable()"><button class="add-btn" onclick="openLocationModal()">＋ Add Location</button></div></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Building</th><th>Floor</th><th>Category</th><th>Actions</th></tr></thead><tbody id="adminTable"></tbody></table></div></div>`;
}
function renderAdminTable(){
 const q=(document.getElementById("adminSearch")?.value||"").toLowerCase();
 const arr=locations.filter(l=>`${l.name} ${l.building} ${l.floor} ${l.category}`.toLowerCase().includes(q));
 document.getElementById("adminTable").innerHTML=arr.map(l=>`<tr><td>${esc(l.name)}</td><td>${esc(l.building)}</td><td>${esc(l.floor)}</td><td>${esc(l.category)}</td><td><div class="admin-actions"><button class="small-btn" onclick="openLocationModal('${l.id}')">Edit</button><button class="small-btn" onclick="deleteLocation('${l.id}')">Delete</button></div></td></tr>`).join("");
 renderExamCenters();
}
function saveBuildingName(key){
 const input=document.getElementById(`building-${key}`); if(!input)return;
 const next=input.value.trim(); if(!next){toast("Building name cannot be empty.");return;}
 const old=buildingName(key);
 if(next===old){toast("No change was made.");return;}
 buildingNames[key]=next;
 locations.forEach(l=>{if(l.building===old)l.building=next;});
 saveBuildingNames(); saveLocations().then(()=>{render();toast(`${next} saved.`);});
}
function renderExamCenters(){
 const box=document.getElementById("examCenterList");if(!box)return;
 box.innerHTML=examCenters.length?examCenters.map((e,i)=>{
   const b=e.buildingKey?buildingName(e.buildingKey):(e.building||"—");
   return `<div class="exam-center-row"><div class="exam-center-info"><span class="tag">Exam Center</span><b>${esc(e.className)}</b><span>🕒 ${esc(e.time||"—")} &nbsp; · &nbsp; 📍 ${esc(b)}</span></div><button class="small-btn" onclick="deleteExamCenter(${i})">Delete</button></div>`;
 }).join(""):`<div class="exam-none"><span>✓</span><div><b>None</b><small>No exam center is currently scheduled.</small></div></div>`;
}
function openExamModal(){
 document.body.insertAdjacentHTML("beforeend",`<div class="modal-backdrop" id="examModal"><div class="modal"><h2>Add Exam Center</h2><p style="color:var(--muted);margin-top:-6px">Students can view these details from the Exam Center section.</p><div class="form-grid"><div><label>Time</label><input id="examTime" class="input" type="time"></div><div><label>Building Name</label><select id="examBuilding" class="select">${["rngpit","electrical","mechanical","chemical"].map(k=>`<option value="${esc(k)}">${esc(buildingName(k))}</option>`).join("")}</select></div><div class="full"><label>Class Name</label><input id="examClass" class="input" placeholder="e.g. 4th Sem IT - Room 204"></div></div><div class="modal-footer"><button class="small-btn" onclick="closeExamModal()">Cancel</button><button class="add-btn" onclick="saveExamCenter()">Save Exam Center</button></div></div></div>`);
}
function closeExamModal(){document.getElementById("examModal")?.remove()}
function saveExamCenter(){
 const time=document.getElementById("examTime").value.trim(),buildingKey=document.getElementById("examBuilding").value.trim(),className=document.getElementById("examClass").value.trim();
 if(!time||!buildingKey||!className){toast("Please fill in time, building, and class name.");return;}
 examCenters.push({time,buildingKey,className});saveExamCenters();closeExamModal();render();toast("Exam center added.");
}
function deleteExamCenter(index){examCenters.splice(index,1);saveExamCenters();render();toast("Exam center removed.");}
function openLocationModal(id=""){
 editingId=id;const l=id?byId(id):{name:"",building:buildingName("electrical"),floor:"Ground Floor",category:"Classroom",description:""};
 const cats=["Administration","Principal Office","Classroom","Laboratory","Library","Washroom","Parking","Medical Room","Department Office","Other"];
 const buildings=["rngpit","electrical","mechanical","chemical"].map(k=>buildingName(k)).concat(["Campus"]);
 document.body.insertAdjacentHTML("beforeend",`<div class="modal-backdrop" id="locationModal"><div class="modal"><h2>${id?"Edit Location":"Add Location"}</h2>
 <div class="form-grid"><div class="full"><label>Name</label><input id="fName" class="input" value="${esc(l.name)}"></div>
 <div><label>Building</label><select id="fBuilding" class="select">${buildings.map(x=>`<option ${x===l.building?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
 <div><label>Floor</label><input id="fFloor" class="input" value="${esc(l.floor)}"></div>
 <div><label>Category</label><select id="fCategory" class="select">${cats.map(x=>`<option ${x===l.category?"selected":""}>${x}</option>`).join("")}</select></div>
 <div class="full"><label>Description</label><textarea id="fDescription" class="input" rows="4">${esc(l.description)}</textarea></div></div>
 <div class="modal-footer"><button class="small-btn" onclick="closeModal()">Cancel</button><button class="add-btn" onclick="saveLocation()">Save Location</button></div></div></div>`);
}
function closeModal(){document.getElementById("locationModal")?.remove()}
function saveLocation(){
 const name=document.getElementById("fName").value.trim();if(!name){toast("Please enter a location name.");return}
 const data={id:editingId||name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+Date.now(),name,building:document.getElementById("fBuilding").value,floor:document.getElementById("fFloor").value.trim(),category:document.getElementById("fCategory").value,description:document.getElementById("fDescription").value.trim()};
 if(editingId){const i=locations.findIndex(x=>x.id===editingId);locations[i]=data}else locations.push(data);
 saveLocations().then(()=>{closeModal();render();toast(editingId?"Location updated.":"Location added.");});
}
function deleteLocation(id){const l=byId(id);if(!l)return;if(!confirm(`Delete "${l.name}"?`))return;locations=locations.filter(x=>x.id!==id);saveLocations().then(()=>{render();toast("Location deleted.")})}

function initMapCat(){
 const canvas=document.getElementById("mapCanvas");
 if(!canvas)return;
 const old=document.getElementById("mapCat"); if(old)old.remove();
 const cat=document.createElement("div");
 cat.id="mapCat"; cat.className="map-cat";
 cat.innerHTML=`<img src="images/cat-scooter.png" alt="" aria-hidden="true">`;
 canvas.appendChild(cat);

 // The main vertical road and the cross-road are the cat's normal driving network.
 const start={x:50,y:93.5}, roadY=62.7, roadX=50, roadMin=13, roadMax=87;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const zoneById=id=>campusZones.find(z=>z.id===id);
 let token=0;

 // Places without a usable road connection get a direct hop. Targets are
 // calculated from the actual zone rectangles so the cat always lands on
 // the location that was clicked, even if the map layout is adjusted later.
 const noRoadZones=new Set(["playground","workshop","canteen","boys-hostel","girls-hostel","parking"]);
 const zoneCenter=id=>{
   const z=zoneById(id);
   if(!z)return null;
   return {
     x:parseFloat(z.left)+parseFloat(z.width)/2,
     y:parseFloat(z.top)+parseFloat(z.height)/2
   };
 };
 const zoneTarget={
   rngpit:{x:23.5,y:62.7}, electrical:{x:40.75,y:62.7}, mechanical:{x:55.75,y:62.7}, chemical:{x:73,y:62.7},
   entrance:{x:50,y:93.5},
   playground:zoneCenter("playground"),
   workshop:zoneCenter("workshop"),
   canteen:zoneCenter("canteen"),
   parking:zoneCenter("parking"),
   "boys-hostel":zoneCenter("boys-hostel"),
   "girls-hostel":zoneCenter("girls-hostel")
 };

 function pose(x,y,dir){
   cat.style.left=x+"%"; cat.style.top=y+"%";
   // Keep the scooter upright at all times. The cat image is already a side-view
   // scooter, so only mirror it when travelling to the right; never rotate it
   // vertically (rotation was making the cat appear sideways on some zones).
   const mirror=dir===1?1:-1;
   cat.style.transform=`translate(-50%,-78%) scaleX(${mirror})`;
 }
 function direction(a,b){
   if(Math.abs(b.x-a.x)>=Math.abs(b.y-a.y))return b.x>=a.x?1:-1;
   return b.y>=a.y?3:2;
 }
 function routeFor(tx,ty){
   const candidates=[{x:clamp(tx,roadMin,roadMax),y:roadY}];
   if(ty>=58 && ty<=91)candidates.push({x:roadX,y:clamp(ty,58,91)});
   candidates.push({x:roadX,y:93.5});
   const end=candidates.sort((a,b)=>dist({x:tx,y:ty},a)-dist({x:tx,y:ty},b))[0];
   if(Math.abs(end.x-roadX)>0.1)return [start,{x:roadX,y:roadY},end];
   return [start,end];
 }
 function animateRoad(points){
   const my=++token;
   const total=points.reduce((n,p,i)=>i?n+dist(points[i-1],p):0,0);
   const duration=Math.max(500,Math.min(2100,total*19));
   const t0=performance.now();
   function frame(now){
     if(my!==token)return;
     const progress=Math.min(1,(now-t0)/duration), eased=1-Math.pow(1-progress,3);
     const wanted=total*eased; let acc=0;
     for(let i=1;i<points.length;i++){
       const a=points[i-1],b=points[i],seg=dist(a,b);
       if(acc+seg>=wanted){
         const q=seg?(wanted-acc)/seg:1;
         pose(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q,direction(a,b));
         break;
       }
       acc+=seg;
     }
     if(progress<1){requestAnimationFrame(frame);return;}
     cat.classList.add("cat-arrived");
     setTimeout(()=>cat.classList.remove("cat-arrived"),500);
   }
   requestAnimationFrame(frame);
 }
 function hopTo(target){
   const my=++token;
   const sx=parseFloat(cat.style.left)||start.x, sy=parseFloat(cat.style.top)||start.y;
   const ex=target.x,ey=target.y;
   const d=direction({x:sx,y:sy},{x:ex,y:ey});
   const lift=Math.max(5,Math.min(12,dist({x:sx,y:sy},{x:ex,y:ey})*.13));
   const t0=performance.now(),duration=520;
   cat.classList.add("cat-jumping");
   function frame(now){
     if(my!==token)return;
     const p=Math.min(1,(now-t0)/duration),e=1-Math.pow(1-p,3);
     const x=sx+(ex-sx)*e,y=sy+(ey-sy)*e-Math.sin(p*Math.PI)*lift;
     pose(x,y,d);
     if(p<1){requestAnimationFrame(frame);return;}
     pose(ex,ey,d);cat.classList.remove("cat-jumping");cat.classList.add("cat-arrived");
     setTimeout(()=>cat.classList.remove("cat-arrived"),500);
   }
   requestAnimationFrame(frame);
 }
 function goTo(tx,ty,zoneId=""){
   const target=zoneTarget[zoneId];
   if(target && noRoadZones.has(zoneId)) return hopTo(target);
   if(target) return animateRoad(routeFor(target.x,target.y));
   return animateRoad(routeFor(tx,ty));
 }
 window.moveMapCatToZone=(zoneId)=>{
   const target=zoneTarget[zoneId];
   if(!target)return;
   goTo(target.x,target.y,zoneId);
 };
 canvas.addEventListener("click",e=>{
   if(e.target.closest(".map-cat"))return;
   const zone=e.target.closest(".zone");
   if(zone){
     const id=zone.dataset.zone;
     const target=zoneTarget[id]||null;
     if(target){goTo(target.x,target.y,id);return;}
   }
   const r=canvas.getBoundingClientRect();
   const tx=((e.clientX-r.left)/r.width)*100,ty=((e.clientY-r.top)/r.height)*100;
   goTo(tx,ty);
 },false);
 pose(start.x,start.y,3);
}
function bindPageEvents(){if(currentPage==="locations")filterLocations();if(currentPage==="admin")renderAdminTable();if(currentPage==="navigate"){}if(currentPage==="map")setTimeout(initMapCat,0)}
function toggleTheme(){document.body.classList.toggle("dark");localStorage.setItem(THEME_KEY,document.body.classList.contains("dark")?"1":"0")}
function applyTheme(){if(localStorage.getItem(THEME_KEY)==="1")document.body.classList.add("dark")}

window.setPage=setPage;window.showLoginForm=showLoginForm;window.clearLoginForm=clearLoginForm;window.performLogin=performLogin;window.logout=logout;window.locationDetails=locationDetails;window.navigateTo=navigateTo;window.filterLocations=filterLocations;window.swapRoute=swapRoute;window.showRoute=showRoute;window.openBuilding=openBuilding;window.openZone=openZone;window.openFeature=openFeature;window.mapHover=mapHover;window.closeMapPanel=closeMapPanel;window.sendChat=sendChat;window.toggleTheme=toggleTheme;window.openLocationModal=openLocationModal;window.closeModal=closeModal;window.saveLocation=saveLocation;window.deleteLocation=deleteLocation;window.renderAdminTable=renderAdminTable;window.saveBuildingName=saveBuildingName;window.openExamModal=openExamModal;window.closeExamModal=closeExamModal;window.saveExamCenter=saveExamCenter;window.deleteExamCenter=deleteExamCenter;window.quickSearch=quickSearch;window.startVoiceSearch=startVoiceSearch;window.startVoiceNavigation=startVoiceNavigation;window.voiceAssistant=voiceAssistant;




/* ---------- TRUE FLUID / LIQUID NIGHT WALLPAPER ---------- */
function initFluidWallpaper(){
 const canvas=document.getElementById("fluidWallpaper");
 if(!canvas)return;
 const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,premultipliedAlpha:false}) || canvas.getContext("webgl",{alpha:false,antialias:false,premultipliedAlpha:false});
 if(!gl){return initFluidWallpaper2D(canvas);}

 const vertex=`#version 300 es
 in vec2 a_position;
 out vec2 v_uv;
 void main(){v_uv=a_position*.5+.5;gl_Position=vec4(a_position,0.0,1.0);}`;
 const fragment=`#version 300 es
 precision highp float;
 in vec2 v_uv;
 out vec4 outColor;
 uniform sampler2D u_tex;
 uniform vec2 u_res;
 uniform vec2 u_mouse;
 uniform vec2 u_prevMouse;
 uniform float u_time;
 uniform float u_velocity;

 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
   float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+vec2(1.,1.));
   return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
 }
 float fbm(vec2 p){
   float v=0.,a=.5;
   for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.02+vec2(17.3,9.1);a*=.5;}
   return v;
 }
 void main(){
   vec2 uv=v_uv;
   float aspect=u_res.x/u_res.y;
   vec2 p=uv; p.x*=aspect;
   float t=u_time;

   // Slowly evolving vector field: this is the continuous liquid motion.
   vec2 q=p;
   float n1=fbm(q*1.35+vec2(t*.045,-t*.025));
   float n2=fbm(q*1.8+vec2(-t*.035,t*.055)+n1*.9);
   vec2 flow=vec2(n1-.5,n2-.5);
   flow += .34*vec2(sin(q.y*3.2+t*.25),cos(q.x*2.7-t*.18));
   q += flow*(.10+.025*sin(t*.3));

   // Cursor behaves like a gentle moving force in the fluid.
   vec2 m=u_mouse; m.x*=aspect;
   vec2 d=q-m;
   float distM=length(d);
   float influence=exp(-distM*4.2);
   vec2 mouseDir=normalize(d+vec2(.0001));
   vec2 cursorForce=mouseDir*influence*(.11+.018*sin(t*2.0))
                   + vec2(-u_prevMouse.y,u_prevMouse.x)*influence*u_velocity*.65;
   q += cursorForce;

   // Domain warping creates actual flowing folds instead of sliding image strips.
   float warp=fbm(q*2.2+vec2(t*.025,-t*.018));
   q += vec2(
      fbm(q*2.8+vec2(warp*2.0,t*.045)),
      fbm(q*2.8+vec2(-t*.04,warp*2.0))
   )*.065;

   // Cover viewport while preserving the supplied wallpaper composition.
   float imgAspect=1.0;
   vec2 texUV=uv;
   // The supplied image is portrait; emulate cover cropping.
   float targetAspect=u_res.x/u_res.y;
   if(targetAspect>imgAspect){
      float scale=targetAspect/imgAspect;
      texUV.y=(texUV.y-.5)/scale+.5;
   }else{
      float scale=imgAspect/targetAspect;
      texUV.x=(texUV.x-.5)/scale+.5;
   }
   texUV += (q-p)*.72;
   texUV += flow*.012;
   texUV=clamp(texUV,vec2(.001),vec2(.999));

   vec3 col=texture(u_tex,texUV).rgb;

   // Soft luminous fluid sheen follows the moving field.
   float sheen=fbm(q*3.5+vec2(t*.08,-t*.06));
   float ribbon=smoothstep(.62,.9,sheen)*.10;
   float glow=influence*(.10+.04*sin(t*1.7));
   col += vec3(.18,.28,.38)*(ribbon+glow);
   col*=1.0+.035*sin(t*.7+q.x*2.0);

   // Keep the night-blue palette rich and readable.
   col=mix(col,col*vec3(.72,.84,1.10),.22);
   outColor=vec4(col,1.0);
 }`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));gl.deleteShader(s);return null;}return s;}
 const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment); if(!vs||!fs)return initFluidWallpaper2D(canvas);
 const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(program));return initFluidWallpaper2D(canvas);}
 gl.useProgram(program);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'a_position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const img=new Image();img.src="images/fluid-night-wallpaper.jpg";
 const uRes=gl.getUniformLocation(program,'u_res'),uMouse=gl.getUniformLocation(program,'u_mouse'),uPrev=gl.getUniformLocation(program,'u_prevMouse'),uTime=gl.getUniformLocation(program,'u_time'),uVelocity=gl.getUniformLocation(program,'u_velocity');
 let w=0,h=0,dpr=1,raf=0,ready=false;
 const mouse={x:.5,y:.5,px:.5,py:.5,tx:.5,ty:.5,v:0,active:false};
 function resize(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';gl.viewport(0,0,canvas.width,canvas.height);}
 function pointer(e){const nx=e.clientX/w,ny=1-e.clientY/h;mouse.tx=nx;mouse.ty=ny;mouse.active=true;}
 addEventListener('resize',resize,{passive:true});addEventListener('pointermove',pointer,{passive:true});addEventListener('blur',()=>mouse.active=false);
 img.onload=()=>{ready=true;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);};
 resize();
 function frame(ms){
   mouse.x+=(mouse.tx-mouse.x)*.075;mouse.y+=(mouse.ty-mouse.y)*.075;
   const dx=mouse.x-mouse.px,dy=mouse.y-mouse.py; mouse.v+=(Math.hypot(dx,dy)-mouse.v)*.12; mouse.px+=(mouse.x-mouse.px)*.35;mouse.py+=(mouse.y-mouse.py)*.35;
   if(!ready){gl.clearColor(.015,.035,.075,1);gl.clear(gl.COLOR_BUFFER_BIT);raf=requestAnimationFrame(frame);return;}
   gl.useProgram(program);gl.uniform2f(uRes,w,h);gl.uniform2f(uMouse,mouse.x,mouse.y);gl.uniform2f(uPrev,mouse.px,mouse.py);gl.uniform1f(uTime,ms*.001);gl.uniform1f(uVelocity,Math.min(mouse.v*7,1));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);raf=requestAnimationFrame(frame);
 }
 raf=requestAnimationFrame(frame);
}

// Fallback for browsers without WebGL: a genuinely animated 2D liquid warp.
function initFluidWallpaper2D(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const img=new Image();img.src='images/fluid-night-wallpaper.jpg';let w=0,h=0,raf=0,t0=performance.now();
 const mouse={x:.5,y:.5,tx:.5,ty:.5};
 function resize(){w=innerWidth;h=innerHeight;canvas.width=w;canvas.height=h;}
 addEventListener('resize',resize,{passive:true});addEventListener('pointermove',e=>{mouse.tx=e.clientX/w;mouse.ty=1-e.clientY/h},{passive:true});resize();
 function frame(now){const t=(now-t0)*.001;mouse.x+=(mouse.tx-mouse.x)*.06;mouse.y+=(mouse.ty-mouse.y)*.06;ctx.clearRect(0,0,w,h);if(img.complete){const iw=img.naturalWidth,ih=img.naturalHeight,s=Math.max(w/iw,h/ih),dw=iw*s,dh=ih*s,ox=(w-dw)/2,oy=(h-dh)/2;const slices=120,sh=ih/slices;for(let i=0;i<slices;i++){const n=i/slices;const sy=i*sh;let shift=Math.sin(t*.32+n*9)*14+Math.sin(t*.18+n*20)*8;const inf=Math.exp(-Math.abs(n-(1-mouse.y))*5);shift+=(mouse.x-.5)*65*inf;ctx.drawImage(img,0,sy,iw,sh,ox+shift,oy+sy*s,dw,sh*s+1);}}raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame);
}
window.addEventListener("storage",(event)=>{
 if(event.key===EXAM_CENTERS_KEY){examCenters=loadExamCenters();if(currentUser?.role!=="admin" && currentPage==="exam-center")render();}
 if(event.key===BUILDING_NAMES_KEY){buildingNames=loadBuildingNames();if(currentUser?.role!=="admin" && currentPage==="exam-center")render();}
});

currentPage=currentUser?"home":"login";
render();applyTheme();loadLocationsFromBackend();
initFluidWallpaper();
