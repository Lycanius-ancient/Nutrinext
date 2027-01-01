const $=id=>document.getElementById(id),KEY="nutrinext.v02";
const isoDate=d=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")};
const todayKey=()=>isoDate(new Date());
let s;try{s=JSON.parse(localStorage.getItem(KEY))||JSON.parse(localStorage.getItem("nutrinext.v01"))||{meals:[],water:0,goal:0}}catch{s={meals:[],water:0,goal:0}}
s.entries=s.entries||s.meals||[];s.waterByDay=s.waterByDay||{};if(s.waterByDay[todayKey()]==null&&s.water)s.waterByDay[todayKey()]=s.water;
s.profile=s.profile||{};s.weights=s.weights||[];s.targets=s.targets||{water:2000,protein:0,carbs:0,fats:0};s.entries=s.entries.map(e=>({...e,date:e.date||e.day||todayKey(),mealType:e.mealType||e.meal||"Altro"}));
let selectedDate=todayKey(),period=7,selectedFood=null,searchTimer=null,requestController=null;
const fmt=n=>(Math.round((Number(n)||0)*10)/10).toLocaleString("it-IT"),dateObj=k=>new Date(k+"T12:00:00"),shift=(k,n)=>{const d=dateObj(k);d.setDate(d.getDate()+n);return isoDate(d)},dateLabel=k=>new Intl.DateTimeFormat("it-IT",{weekday:"long",day:"numeric",month:"long"}).format(dateObj(k)),monthLabel=k=>new Intl.DateTimeFormat("it-IT",{month:"short",day:"numeric"}).format(dateObj(k));
const meals=["Colazione","Spuntino mattutino","Pranzo","Spuntino pomeridiano","Cena","Dopocena","Altro"];
function save(){localStorage.setItem(KEY,JSON.stringify(s));render()}
function entriesFor(k){return s.entries.filter(e=>e.date===k)}
function totals(list){return list.reduce((a,e)=>{["kcal","protein","carbs","fats"].forEach(k=>a[k]+=(Number(e[k])||0));return a},{kcal:0,protein:0,carbs:0,fats:0})}
function profileCalc(){const p=s.profile;if(!p.birth||!p.sex||!p.height||!p.weight)return null;const age=Math.floor((Date.now()-dateObj(p.birth).getTime())/31557600000);if(age<18||age>100)return null;const base=10*p.weight+6.25*p.height-5*age+(p.sex==="male"?5:-161),tdee=base*(Number(p.activity)||1.2),adjust=p.goal==="lose"?-300:p.goal==="gain"?250:0;return{age,bmr:base,tdee,target:Math.round((tdee+adjust)/10)*10}}
function dailyTarget(){const c=profileCalc();return c?.target||Number(s.goal)||0}
function macroTargets(){const c=profileCalc(),kcal=dailyTarget(),weight=Number(s.profile.weight)||0;if(!c||!kcal||!weight)return null;const activity=Number(s.profile.activity)||1.2;let proteinFactor=activity>=1.7?1.8:activity>=1.5?1.6:activity>=1.35?1.4:1.2;if(s.profile.goal==="lose")proteinFactor=Math.max(1.6,proteinFactor);if(s.profile.goal==="gain")proteinFactor=Math.max(1.4,proteinFactor);const protein=weight*proteinFactor,fats=kcal*.30/9,carbs=Math.max(0,(kcal-protein*4-fats*9)/4);return{protein:Math.round(protein),fats:Math.round(fats),carbs:Math.round(carbs),proteinFactor,fatPercent:30}}
function macroStatus(actual,target){if(!target)return"Completa il profilo";const pct=actual/target*100;if(pct<90)return"Ancora "+fmt(target-actual)+" g";if(pct<=110)return"In linea";return"Superato di "+fmt(actual-target)+" g"}
function setView(name){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===name));["diary","stats","profile"].forEach(v=>$(v+"-view").hidden=v!==name);if(name==="stats")renderStats();if(name==="profile")renderProfile()}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>setView(b.dataset.view));
function renderWeek(){}
function selectDate(k){selectedDate=k;$("selected-date").value=k;render()}
function renderDiary(){const list=entriesFor(selectedDate),t=totals(list),target=dailyTarget(),water=s.waterByDay[selectedDate]||0,groups=$("meal-groups");$("today-label").textContent=dateLabel(selectedDate).toLocaleUpperCase("it-IT");$("selected-date").value=selectedDate;$("eaten-kcal").textContent=Math.round(t.kcal).toLocaleString("it-IT");$("remaining-kcal").textContent=target?Math.round(target-t.kcal).toLocaleString("it-IT"):"--";$("target-kcal").textContent=target?Math.round(target).toLocaleString("it-IT"):"Non impostato";$("burned-kcal").textContent="--";$("goal-status").textContent=target?"Obiettivo attivo":"Configura obiettivo";const pct=target?Math.min(100,t.kcal/target*100):0;$("calorie-progress").style.width=pct+"%";$("calorie-ring").style.background="conic-gradient(var(--accent) "+pct*3.6+"deg,#344238 0deg)";
const macroGoal=macroTargets();["protein","carbs","fats"].forEach(k=>{const goal=macroGoal?macroGoal[k]:0,pct=goal?Math.min(100,t[k]/goal*100):0;$(k).textContent=fmt(t[k])+" / "+(goal?fmt(goal):"--")+" g";$(k+"-bar").style.width=pct+"%";$(k+"-bar").classList.toggle("macro-over",!!goal&&t[k]>goal*1.1);$(""+k+"-status").textContent=macroGoal?macroStatus(t[k],goal):"Completa il profilo";$(""+k+"-status").classList.toggle("macro-good",!!goal&&t[k]>=goal*.9&&t[k]<=goal*1.1);$(""+k+"-status").classList.toggle("macro-over-text",!!goal&&t[k]>goal*1.1)});
$("meal-count").textContent=list.length+" aliment"+(list.length===1?"o":"i")+" registrati · "+new Set(list.map(e=>e.mealType)).size+" pasti";
groups.replaceChildren();meals.forEach(type=>{const items=list.filter(e=>e.mealType===type);if(!items.length&&type==="Altro")return;const section=document.createElement("section");section.className="meal-group";const h=document.createElement("div");h.className="meal-group-head";const title=document.createElement("strong");title.textContent=type;const controls=document.createElement("div");controls.className="meal-group-controls";const total=document.createElement("small");total.textContent=items.length?Math.round(totals(items).kcal)+" kcal":"";const add=document.createElement("button");add.type="button";add.className="meal-add";add.textContent="+ Aggiungi";add.onclick=()=>openFoodDialog(type);controls.append(total,add);h.append(title,controls);section.append(h);if(!items.length){const empty=document.createElement("div");empty.className="meal-empty";empty.textContent="Aggiungi un alimento a "+type.toLowerCase();section.append(empty)}items.forEach(e=>{const row=document.createElement("div");row.className="meal-entry";const info=document.createElement("div");info.className="entry-info";const name=document.createElement("b");name.textContent=e.name;const meta=document.createElement("small");meta.textContent=e.portion+" · "+fmt(e.protein)+" P · "+fmt(e.carbs)+" C · "+fmt(e.fats)+" G";info.append(name,meta);const kcal=document.createElement("b");kcal.className="entry-kcal";kcal.textContent=Math.round(e.kcal)+" kcal";const del=document.createElement("button");del.textContent="×";del.title="Elimina";del.onclick=()=>{s.entries=s.entries.filter(x=>x.id!==e.id);save()};row.append(info,kcal,del);section.append(row)});groups.append(section)});
$("water-total").textContent=water.toLocaleString("it-IT")+" ml";$("water-label").textContent="Obiettivo: "+(s.targets.water||2000).toLocaleString("it-IT")+" ml";$("water-progress").style.width=Math.min(100,water/(s.targets.water||2000)*100)+"%";
renderWeek();renderWeight()}
function renderWeight(){const w=s.weights.slice().sort((a,b)=>a.date.localeCompare(b.date));if(!w.length){$("latest-weight").textContent="-- kg";$("weight-change").textContent="Registra il primo peso per iniziare.";return}const last=w[w.length-1],prev=w.length>1?w[0]:null;$("latest-weight").textContent=fmt(last.weight)+" kg";$("weight-change").textContent=prev?"Variazione dallo storico iniziale: "+(last.weight-prev.weight>0?"+":"")+fmt(last.weight-prev.weight)+" kg":"Primo dato registrato"}
function renderProfile(){const p=s.profile,c=profileCalc();$("profile-summary").textContent=p.birth?[p.sex==="male"?"Maschile":"Femminile",p.height+" cm",p.weight+" kg",c?c.age+" anni":"Età non calcolabile"].join(" · "):"Completa il profilo per calcolare il fabbisogno energetico.";$("bmr-value").textContent=c?Math.round(c.bmr).toLocaleString("it-IT"):"--";$("tdee-value").textContent=c?Math.round(c.tdee).toLocaleString("it-IT"):"--";$("goal-value").textContent=c?c.target.toLocaleString("it-IT"):"--";$("water-goal").value=s.targets.water||2000;const mt=macroTargets();["protein","carbs","fats"].forEach(k=>$(k+"-goal").textContent=mt?fmt(mt[k])+" g / giorno":"Completa il profilo");$("macro-method").textContent=mt?"Stima automatica: proteine "+mt.proteinFactor+" g/kg, grassi circa "+mt.fatPercent+"% dell’energia, carboidrati a completamento.":"Inserisci i dati personali per calcolare i macronutrienti."}
function renderStats(){const end=dateObj(selectedDate),days=period===365?365:period;let rows=[];for(let i=days-1;i>=0;i--){const k=shift(selectedDate,-i),list=entriesFor(k);rows.push({date:k,...totals(list),water:s.waterByDay[k]||0,tracked:list.length>0})}const tracked=rows.filter(x=>x.tracked),waterDays=rows.filter(x=>x.water>0);$("avg-kcal").textContent=tracked.length?Math.round(tracked.reduce((a,x)=>a+x.kcal,0)/tracked.length).toLocaleString("it-IT"):"--";$("tracked-days").textContent=tracked.length;$("avg-water").textContent=waterDays.length?Math.round(waterDays.reduce((a,x)=>a+x.water,0)/waterDays.length).toLocaleString("it-IT"):"--";const w=s.weights.filter(x=>x.date>=rows[0].date&&x.date<=selectedDate).sort((a,b)=>a.date.localeCompare(b.date));$("weight-trend").textContent=w.length>1?((w[w.length-1].weight-w[0].weight>0?"+":"")+fmt(w[w.length-1].weight-w[0].weight)+" kg"):"--";
const chart=$("kcal-chart");chart.replaceChildren();const max=Math.max(dailyTarget(),...rows.map(x=>x.kcal),1);const sample=period===365?rows.filter((x,i)=>i%30===0||i===364):rows;sample.forEach(x=>{const col=document.createElement("div");col.className="bar-col";const val=document.createElement("b");val.textContent=x.tracked?Math.round(x.kcal):"";const bar=document.createElement("i");bar.style.height=Math.max(2,x.kcal/max*110)+"px";const lab=document.createElement("small");lab.textContent=period===365?new Intl.DateTimeFormat("it-IT",{month:"short"}).format(dateObj(x.date)):dateObj(x.date).getDate();col.append(val,bar,lab);chart.append(col)});const wc=$("weight-chart");wc.replaceChildren();w.forEach(x=>{const el=document.createElement("div");el.className="weight-point";const b=document.createElement("b");b.textContent=fmt(x.weight)+" kg";const sm=document.createElement("small");sm.textContent=monthLabel(x.date);el.append(b,sm);wc.append(el)});if(!w.length)wc.textContent="Nessun peso registrato nel periodo."}
function render(){renderDiary();if(!$("stats-view").hidden)renderStats();if(!$("profile-view").hidden)renderProfile()}
$("selected-date").value=selectedDate;$("selected-date").onchange=e=>selectDate(e.target.value||todayKey());$("prev-day").onclick=()=>selectDate(shift(selectedDate,-1));$("next-day").onclick=()=>selectDate(shift(selectedDate,1));$("today-btn").onclick=()=>selectDate(todayKey());document.querySelectorAll("[data-period]").forEach(b=>b.onclick=()=>{period=Number(b.dataset.period);document.querySelectorAll("[data-period]").forEach(x=>x.classList.toggle("active",x===b));renderStats()});
document.querySelectorAll("[data-water]").forEach(b=>b.onclick=()=>{s.waterByDay[selectedDate]=(s.waterByDay[selectedDate]||0)+Number(b.dataset.water);save()});
const foodDialog=$("food-dialog"),profileDialog=$("profile-dialog"),weightDialog=$("weight-dialog");
$("add-food").onclick=()=>openFoodDialog("Altro");
function openFoodDialog(mealType){resetFoodSearch();$("meal-type").value=mealType||"Altro";renderRecentFoods();foodDialog.showModal()}
function renderRecentFoods(){const box=$("recent-foods");if(!box)return;box.replaceChildren();const seen=new Set(),recent=[];for(const e of [...s.entries].sort((a,b)=>(b.date||"").localeCompare(a.date||""))){if(seen.has(e.name)||!Number(e.portion?.match(/[0-9.]+/)?.[0]))continue;seen.add(e.name);recent.push(e);if(recent.length===6)break}if(!recent.length)return;const heading=document.createElement("p");heading.className="hint";heading.textContent="Usati di recente";box.append(heading);recent.forEach(e=>{const b=document.createElement("button");b.type="button";b.className="recent-food";b.textContent=e.name;b.onclick=()=>{const grams=Number((e.portion||"").match(/[0-9.]+/)?.[0])||100;selectFood({id:"recent-"+e.id,name:e.name,kcal:Number(e.kcal)/grams*100,protein:Number(e.protein)/grams*100,carbs:Number(e.carbs)/grams*100,fats:Number(e.fats)/grams*100,source:"Alimento recente"});};box.append(b)})}document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("profile-open").onclick=$("edit-profile").onclick=()=>openProfile();
function openProfile(){const f=$("profile-form");Object.entries(s.profile).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v});profileDialog.showModal()}
$("profile-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);s.profile={sex:f.get("sex"),birth:f.get("birth"),height:Number(f.get("height")),weight:Number(f.get("weight")),activity:Number(f.get("activity")),goal:f.get("goal")};s.weights.push({date:todayKey(),weight:s.profile.weight});profileDialog.close();save();setView("profile")};
$("save-targets").onclick=()=>{s.targets={...s.targets,water:Number($("water-goal").value)||2000};save()};
$("add-weight").onclick=()=>{$("weight-form").elements.date.value=selectedDate;$("weight-form").elements.weight.value=s.profile.weight||"";weightDialog.showModal()};
$("weight-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget),date=f.get("date"),weight=Number(f.get("weight"));if(!date||!weight)return;s.weights=s.weights.filter(x=>x.date!==date);s.weights.push({date,weight});s.profile.weight=weight;weightDialog.close();save()};
$("export-data").onclick=()=>{const blob=new Blob([JSON.stringify(s,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="nutrinext-backup-"+todayKey()+".json";a.click();URL.revokeObjectURL(url)};
$("import-data").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data.entries||data.meals))throw new Error();if(!confirm("Importare il backup e sostituire i dati attuali?"))return;s={...s,...data,entries:data.entries||data.meals};save();alert("Backup importato.")}catch{alert("File di backup non valido.")}e.target.value=""};
let localFoods=[
{id:"crea-007150",name:"Mela Golden, fresca, con buccia",aliases:["mela","mele","golden"],kcal:46,protein:.4,carbs:10.7,fats:.1,source:"CREA"},
{id:"crea-007160",name:"Mela Granny Smith, fresca",aliases:["mela granny","granny smith"],kcal:42,protein:.5,carbs:9.4,fats:.1,source:"CREA"},
{id:"crea-007120",name:"Mela fresca, con buccia",aliases:["mela con buccia"],kcal:44,protein:.2,carbs:10,fats:.1,source:"CREA"},
{id:"crea-007110",name:"Mela fresca, senza buccia",aliases:["mela senza buccia"],kcal:57,protein:.3,carbs:13,fats:.1,source:"CREA"},
{id:"ref-1",name:"Banana",aliases:["banana"],kcal:89,protein:1.1,carbs:22.8,fats:0.3,source:"RIF"},
{id:"ref-2",name:"Arancia",aliases:["arancia"],kcal:47,protein:0.9,carbs:11.8,fats:0.1,source:"RIF"},
{id:"ref-3",name:"Pera",aliases:["pera"],kcal:57,protein:0.4,carbs:15.2,fats:0.1,source:"RIF"},
{id:"ref-4",name:"Fragole",aliases:["fragole"],kcal:32,protein:0.7,carbs:7.7,fats:0.3,source:"RIF"},
{id:"ref-5",name:"Kiwi",aliases:["kiwi"],kcal:61,protein:1.1,carbs:14.7,fats:0.5,source:"RIF"},
{id:"ref-6",name:"Pesca",aliases:["pesca"],kcal:39,protein:0.9,carbs:9.5,fats:0.3,source:"RIF"},
{id:"ref-7",name:"Pesca noce",aliases:["nettarina"],kcal:44,protein:1.1,carbs:10.6,fats:0.3,source:"RIF"},
{id:"ref-8",name:"Uva",aliases:["uva"],kcal:69,protein:0.7,carbs:18.1,fats:0.2,source:"RIF"},
{id:"ref-9",name:"Mandarino",aliases:["clementina"],kcal:47,protein:0.9,carbs:12,fats:0.2,source:"RIF"},
{id:"ref-10",name:"Ananas",aliases:["ananas"],kcal:50,protein:0.5,carbs:13.1,fats:0.1,source:"RIF"},
{id:"ref-11",name:"Mango",aliases:["mango"],kcal:60,protein:0.8,carbs:15,fats:0.4,source:"RIF"},
{id:"ref-12",name:"Melone",aliases:["melone"],kcal:34,protein:0.8,carbs:8.2,fats:0.2,source:"RIF"},
{id:"ref-13",name:"Anguria",aliases:["cocomero"],kcal:30,protein:0.6,carbs:7.6,fats:0.2,source:"RIF"},
{id:"ref-14",name:"Avocado",aliases:["avocado"],kcal:160,protein:2,carbs:8.5,fats:14.7,source:"RIF"},
{id:"ref-15",name:"Mirtilli",aliases:["mirtilli"],kcal:57,protein:0.7,carbs:14.5,fats:0.3,source:"RIF"},
{id:"ref-16",name:"Ciliegie",aliases:["ciliegie"],kcal:63,protein:1.1,carbs:16,fats:0.2,source:"RIF"},
{id:"ref-17",name:"Limone",aliases:["limone"],kcal:29,protein:1.1,carbs:9.3,fats:0.3,source:"RIF"},
{id:"ref-18",name:"Pomodoro",aliases:["pomodori"],kcal:18,protein:0.9,carbs:3.9,fats:0.2,source:"RIF"},
{id:"ref-19",name:"Zucchine",aliases:["zucchina"],kcal:17,protein:1.2,carbs:3.1,fats:0.3,source:"RIF"},
{id:"ref-20",name:"Carote",aliases:["carota"],kcal:41,protein:0.9,carbs:9.6,fats:0.2,source:"RIF"},
{id:"ref-21",name:"Patate crude",aliases:["patata","cruda"],kcal:77,protein:2,carbs:17.5,fats:0.1,source:"RIF"},
{id:"ref-22",name:"Patate lesse",aliases:["patate","bollite"],kcal:87,protein:1.9,carbs:20.1,fats:0.1,source:"RIF"},
{id:"ref-23",name:"Broccoli",aliases:["broccolo"],kcal:34,protein:2.8,carbs:6.6,fats:0.4,source:"RIF"},
{id:"ref-24",name:"Spinaci",aliases:["spinacio"],kcal:23,protein:2.9,carbs:3.6,fats:0.4,source:"RIF"},
{id:"ref-25",name:"Lattuga",aliases:["insalata"],kcal:15,protein:1.4,carbs:2.9,fats:0.2,source:"RIF"},
{id:"ref-26",name:"Cetriolo",aliases:["cetrioli"],kcal:15,protein:0.7,carbs:3.6,fats:0.1,source:"RIF"},
{id:"ref-27",name:"Peperone",aliases:["peperoni"],kcal:31,protein:1,carbs:6,fats:0.3,source:"RIF"},
{id:"ref-28",name:"Melanzane",aliases:["melanzana"],kcal:25,protein:1,carbs:6,fats:0.2,source:"RIF"},
{id:"ref-29",name:"Cipolla",aliases:["cipolle"],kcal:40,protein:1.1,carbs:9.3,fats:0.1,source:"RIF"},
{id:"ref-30",name:"Funghi champignon",aliases:["funghi"],kcal:22,protein:3.1,carbs:3.3,fats:0.3,source:"RIF"},
{id:"ref-31",name:"Cavolfiore",aliases:["cavolfiori"],kcal:25,protein:1.9,carbs:5,fats:0.3,source:"RIF"},
{id:"ref-32",name:"Fagiolini",aliases:["fagiolino"],kcal:31,protein:1.8,carbs:7,fats:0.2,source:"RIF"},
{id:"ref-33",name:"Riso bianco crudo",aliases:["riso","crudo"],kcal:365,protein:7.1,carbs:80,fats:0.7,source:"RIF"},
{id:"ref-34",name:"Riso bianco cotto",aliases:["riso","cotto"],kcal:130,protein:2.7,carbs:28.2,fats:0.3,source:"RIF"},
{id:"ref-35",name:"Pasta secca cruda",aliases:["pasta","cruda"],kcal:371,protein:13,carbs:74,fats:1.5,source:"RIF"},
{id:"ref-36",name:"Pasta cotta",aliases:["pasta","bollita"],kcal:158,protein:5.8,carbs:30.9,fats:0.9,source:"RIF"},
{id:"ref-37",name:"Pane bianco",aliases:["pane"],kcal:265,protein:8.9,carbs:49,fats:3.2,source:"RIF"},
{id:"ref-38",name:"Pane integrale",aliases:["integrale"],kcal:247,protein:13,carbs:41,fats:3.4,source:"RIF"},
{id:"ref-39",name:"Fiocchi d'avena",aliases:["avena"],kcal:389,protein:16.9,carbs:66.3,fats:6.9,source:"RIF"},
{id:"ref-40",name:"Farina 00",aliases:["farina"],kcal:364,protein:10.3,carbs:76.3,fats:1,source:"RIF"},
{id:"ref-41",name:"Cous cous cotto",aliases:["couscous"],kcal:112,protein:3.8,carbs:23.2,fats:0.2,source:"RIF"},
{id:"ref-42",name:"Polenta cotta",aliases:["polenta"],kcal:70,protein:1.7,carbs:15.3,fats:0.4,source:"RIF"},
{id:"ref-43",name:"Petto di pollo crudo",aliases:["pollo","crudo"],kcal:120,protein:22.5,carbs:0,fats:2.6,source:"RIF"},
{id:"ref-44",name:"Petto di pollo cotto",aliases:["pollo","grigliato"],kcal:165,protein:31,carbs:0,fats:3.6,source:"RIF"},
{id:"ref-45",name:"Petto di tacchino",aliases:["tacchino"],kcal:135,protein:29,carbs:0,fats:1.5,source:"RIF"},
{id:"ref-46",name:"Manzo magro",aliases:["manzo","bovino"],kcal:170,protein:26,carbs:0,fats:7,source:"RIF"},
{id:"ref-47",name:"Carne macinata bovina 10%",aliases:["macinato","carne"],kcal:176,protein:20,carbs:0,fats:10,source:"RIF"},
{id:"ref-48",name:"Lonza di maiale",aliases:["lonza","maiale"],kcal:143,protein:21,carbs:0,fats:6,source:"RIF"},
{id:"ref-49",name:"Prosciutto cotto",aliases:["prosciutto"],kcal:145,protein:19,carbs:1,fats:7,source:"RIF"},
{id:"ref-50",name:"Prosciutto crudo",aliases:["crudo"],kcal:270,protein:26,carbs:0,fats:18,source:"RIF"},
{id:"ref-51",name:"Bresaola",aliases:["bresaola"],kcal:151,protein:32,carbs:0,fats:2,source:"RIF"},
{id:"ref-52",name:"Tonno al naturale sgocciolato",aliases:["tonno"],kcal:116,protein:26,carbs:0,fats:1,source:"RIF"},
{id:"ref-53",name:"Salmone fresco",aliases:["salmone"],kcal:208,protein:20,carbs:0,fats:13,source:"RIF"},
{id:"ref-54",name:"Merluzzo",aliases:["merluzzo"],kcal:82,protein:18,carbs:0,fats:0.7,source:"RIF"},
{id:"ref-55",name:"Gamberi",aliases:["gamberetto"],kcal:99,protein:24,carbs:0,fats:0.3,source:"RIF"},
{id:"ref-56",name:"Uovo intero",aliases:["uova","uovo"],kcal:143,protein:12.6,carbs:0.7,fats:9.5,source:"RIF"},
{id:"ref-57",name:"Albume",aliases:["albumi"],kcal:52,protein:10.9,carbs:0.7,fats:0.2,source:"RIF"},
{id:"ref-58",name:"Latte intero",aliases:["latte"],kcal:64,protein:3.3,carbs:4.8,fats:3.6,source:"RIF"},
{id:"ref-59",name:"Latte parzialmente scremato",aliases:["latte","scremato"],kcal:46,protein:3.3,carbs:4.9,fats:1.6,source:"RIF"},
{id:"ref-60",name:"Yogurt bianco naturale",aliases:["yogurt"],kcal:61,protein:3.5,carbs:4.7,fats:3.3,source:"RIF"},
{id:"ref-61",name:"Yogurt greco 0%",aliases:["greco","yogurt"],kcal:59,protein:10.3,carbs:3.6,fats:0.4,source:"RIF"},
{id:"ref-62",name:"Yogurt greco 5%",aliases:["greco","yogurt"],kcal:97,protein:9,carbs:3.9,fats:5,source:"RIF"},
{id:"ref-63",name:"Skyr naturale",aliases:["skyr"],kcal:63,protein:11,carbs:4,fats:0.2,source:"RIF"},
{id:"ref-64",name:"Fiocchi di latte",aliases:["cottage","cheese"],kcal:98,protein:11.1,carbs:3.4,fats:4.3,source:"RIF"},
{id:"ref-65",name:"Mozzarella",aliases:["mozzarella"],kcal:253,protein:18.7,carbs:2.2,fats:19.5,source:"RIF"},
{id:"ref-66",name:"Parmigiano Reggiano",aliases:["parmigiano","grana"],kcal:402,protein:32.4,carbs:0,fats:29.7,source:"RIF"},
{id:"ref-67",name:"Ricotta vaccina",aliases:["ricotta"],kcal:146,protein:8.8,carbs:3.5,fats:10.9,source:"RIF"},
{id:"ref-68",name:"Feta",aliases:["feta"],kcal:265,protein:14.2,carbs:4.1,fats:21.5,source:"RIF"},
{id:"ref-69",name:"Ceci cotti",aliases:["ceci"],kcal:164,protein:8.9,carbs:27.4,fats:2.6,source:"RIF"},
{id:"ref-70",name:"Lenticchie cotte",aliases:["lenticchie"],kcal:116,protein:9,carbs:20.1,fats:0.4,source:"RIF"},
{id:"ref-71",name:"Fagioli borlotti cotti",aliases:["fagioli","borlotti"],kcal:127,protein:8.7,carbs:22.8,fats:0.5,source:"RIF"},
{id:"ref-72",name:"Piselli cotti",aliases:["piselli"],kcal:84,protein:5.4,carbs:15.6,fats:0.2,source:"RIF"},
{id:"ref-73",name:"Mandorle",aliases:["mandorla"],kcal:579,protein:21.2,carbs:21.6,fats:49.9,source:"RIF"},
{id:"ref-74",name:"Noci",aliases:["noce"],kcal:654,protein:15.2,carbs:13.7,fats:65.2,source:"RIF"},
{id:"ref-75",name:"Nocciole",aliases:["nocciola"],kcal:628,protein:15,carbs:16.7,fats:60.8,source:"RIF"},
{id:"ref-76",name:"Arachidi",aliases:["arachide"],kcal:567,protein:25.8,carbs:16.1,fats:49.2,source:"RIF"},
{id:"ref-77",name:"Olio extravergine di oliva",aliases:["olio","evo"],kcal:884,protein:0,carbs:0,fats:100,source:"RIF"},
{id:"ref-78",name:"Burro",aliases:["burro"],kcal:717,protein:0.9,carbs:0.1,fats:81,source:"RIF"},
{id:"ref-79",name:"Miele",aliases:["miele"],kcal:304,protein:0.3,carbs:82.4,fats:0,source:"RIF"},
{id:"ref-80",name:"Zucchero",aliases:["zucchero"],kcal:387,protein:0,carbs:100,fats:0,source:"RIF"},
{id:"ref-81",name:"Cioccolato fondente 70%",aliases:["cioccolato","fondente"],kcal:598,protein:7.8,carbs:45.9,fats:42.6,source:"RIF"}
];
async function loadNutritionCatalog(){try{const r=await fetch("./food-catalog.json",{cache:"no-cache"});if(!r.ok)throw new Error();const data=await r.json();if(Array.isArray(data.foods)){const known=new Set(localFoods.map(f=>f.id));localFoods=localFoods.concat(data.foods.filter(f=>f.id&&!known.has(f.id)));console.info("NutriNext foods",localFoods.length)}}catch(e){console.warn("Catalogo non disponibile",e)}}
loadNutritionCatalog();
function normalize(v){return String(v||"").toLocaleLowerCase("it").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/yogh?urt/g,"yogurt").replace(/greco/g,"greek").replace(/magro|scremato|light/g,"lowfat").replace(/intero|whole/g,"whole").replace(/soia/g,"soya").trim()}
function foodMatches(q){const tokens=normalize(q).split(/[^a-z0-9]+/).filter(Boolean);return localFoods.filter(f=>{const hay=normalize(f.name+" "+(f.aliases||[]).join(" "));return tokens.every(t=>hay.includes(t))}).slice(0,35)}
function showFoodResults(items){const box=$("food-results");box.replaceChildren();if(!items.length){const p=document.createElement("p");p.className="hint";p.textContent="Nessun risultato locale. Prova anche in inglese oppure attendi la ricerca online.";box.append(p);return}items.forEach(f=>{const b=document.createElement("button");b.type="button";b.className="food-result";const n=document.createElement("strong");n.textContent=f.name;const m=document.createElement("small");m.textContent=Math.round(f.kcal)+" kcal / 100 g · "+f.source;b.append(n,m);b.onclick=()=>selectFood(f);box.append(b)})}
function selectFood(f){selectedFood=f;if($("recent-foods"))$("recent-foods").replaceChildren();$("selected-name").textContent=f.name;$("selected-source").textContent=f.source+" · valori per 100 g";$("food-selected").hidden=false;$("food-grams").value=100;updateFoodPreview();$("food-results").replaceChildren()}
function resetFoodSearch(){selectedFood=null;$("food-search").value="";$("food-selected").hidden=true;if($("recent-foods"))$("recent-foods").replaceChildren();$("food-results").replaceChildren();const p=document.createElement("p");p.className="hint";p.textContent="Cerca nel catalogo alimentare."; $("food-results").append(p)}
function updateFoodPreview(){if(!selectedFood)return;const x=Number($("food-grams").value)||0,f=x/100;$("preview-kcal").textContent=Math.round(selectedFood.kcal*f);$("preview-protein").textContent=fmt(selectedFood.protein*f)+" g";$("preview-carbs").textContent=fmt(selectedFood.carbs*f)+" g";$("preview-fats").textContent=fmt(selectedFood.fats*f)+" g"}
$("food-grams").oninput=updateFoodPreview;
$("food-search").oninput=()=>{const q=$("food-search").value.trim();selectedFood=null;$("food-selected").hidden=true;clearTimeout(searchTimer);if(requestController)requestController.abort();if(q.length<2){$("food-results").replaceChildren();return}const local=foodMatches(q);showFoodResults(local);searchTimer=setTimeout(()=>searchOFF(q,local.length),450)};
async function searchOFF(q,localCount){requestController=new AbortController();try{const url="https://world.openfoodfacts.org/cgi/search.pl?search_terms="+encodeURIComponent(q)+"&search_simple=1&action=process&json=1&page_size=15&fields=product_name,brands,nutriments,code";const r=await fetch(url,{signal:requestController.signal,headers:{Accept:"application/json"}});if(!r.ok)throw new Error();const data=await r.json();const products=(data.products||[]).filter(p=>p.product_name&&p.nutriments&&Number.isFinite(Number(p.nutriments["energy-kcal_100g"]))).map(p=>({id:"off-"+p.code,name:p.product_name+(p.brands?" · "+p.brands:""),kcal:Number(p.nutriments["energy-kcal_100g"]),protein:Number(p.nutriments.proteins_100g)||0,carbs:Number(p.nutriments.carbohydrates_100g)||0,fats:Number(p.nutriments.fat_100g)||0,source:"Open Food Facts"}));if(products.length){const box=$("food-results");products.forEach(f=>{if(!box.querySelectorAll("button").length||!Array.from(box.querySelectorAll("button")).some(b=>b.textContent===f.name)){const b=document.createElement("button");b.type="button";b.className="food-result";const n=document.createElement("strong");n.textContent=f.name;const m=document.createElement("small");m.textContent=Math.round(f.kcal)+" kcal / 100 g · Open Food Facts";b.append(n,m);b.onclick=()=>selectFood(f);box.append(b)}})}}catch(e){}}
$("food-form").onsubmit=e=>{e.preventDefault();if(!selectedFood)return;const grams=Number($("food-grams").value);if(!grams||grams<=0)return;const factor=grams/100,mealType=$("meal-type").value;s.entries.push({id:Date.now()+Math.random(),date:selectedDate,mealType,name:selectedFood.name,portion:grams+" g",kcal:selectedFood.kcal*factor,protein:selectedFood.protein*factor,carbs:selectedFood.carbs*factor,fats:selectedFood.fats*factor,source:selectedFood.source});foodDialog.close();save()};
if(!s.profile.birth&&!s.profile.height&&!s.profile.weight){/* first run remains usable without forcing profile setup */}
render();
if("serviceWorker"in navigator&&location.protocol!=="file:")addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));