const $=id=>document.getElementById(id),KEY="nutrinext.v01";
let s;try{s=JSON.parse(localStorage.getItem(KEY))||{meals:[],water:0,goal:0}}catch{s={meals:[],water:0,goal:0}}
s.meals=s.meals||[];s.foodCache=s.foodCache||[];
const day=()=>new Date().toLocaleDateString("en-CA");
const today=()=>s.meals.filter(m=>m.day===day());
const sum=k=>today().reduce((a,m)=>a+(Number(m[k])||0),0);
const fmt=n=>(Math.round((Number(n)||0)*10)/10).toLocaleString("it-IT");
function save(){localStorage.setItem(KEY,JSON.stringify(s));render()}
function render(){
 $("kcal").textContent=Math.round(sum("kcal")).toLocaleString("it-IT");
 ["protein","carbs","fats"].forEach(k=>$(k).textContent=fmt(sum(k))+" g");
 $("progress").style.width=s.goal?Math.min(100,sum("kcal")/s.goal*100)+"%":"0%";
 $("goal-label").textContent=s.goal?"Obiettivo: "+s.goal+" kcal":"Obiettivo non impostato";
 $("water").textContent=(s.water||0).toLocaleString("it-IT")+" ml";
 const box=$("meals");box.replaceChildren();
 if(!today().length){const e=document.createElement("div");e.className="empty";e.textContent="La giornata comincia qui. Aggiungi il primo alimento.";box.append(e)}
 today().slice().reverse().forEach(m=>{
  const row=document.createElement("div");row.className="meal";
  const info=document.createElement("span");const name=document.createElement("b");name.textContent=m.name;
  const meta=document.createElement("small");meta.textContent=[m.meal,m.portion].filter(Boolean).join(" · ");info.append(name,meta);
  const kcal=document.createElement("b");kcal.textContent=Math.round(m.kcal)+" kcal";
  const del=document.createElement("button");del.textContent="×";del.onclick=()=>{s.meals=s.meals.filter(x=>x.id!==m.id);save()};
  row.append(info,kcal,del);box.append(row)
 });
}
$("today").textContent=new Intl.DateTimeFormat("it-IT",{weekday:"long",day:"numeric",month:"long"}).format(new Date()).toUpperCase();
const md=$("meal-dialog"),gd=$("goal-dialog");
$("add").onclick=()=>{resetFoodSearch();md.showModal()};
$("close").onclick=()=>md.close();
$("set-goal").onclick=()=>{if(s.goal)$("goal-form").elements.goal.value=s.goal;gd.showModal()};
$("close-goal").onclick=()=>gd.close();
$("goal-form").onsubmit=e=>{e.preventDefault();s.goal=Number(new FormData(e.currentTarget).get("goal"));gd.close();save()};
document.querySelectorAll("[data-water]").forEach(b=>b.onclick=()=>{s.water+=Number(b.dataset.water);save()});
$("reset-water").onclick=()=>{s.water=0;save()};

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
let selectedFood=null,searchTimer=null,requestController=null,catalogReady=false;
async function loadNutritionCatalog(){try{const r=await fetch("./food-catalog.json",{cache:"no-cache"});if(!r.ok)throw new Error("catalog unavailable");const data=await r.json();if(Array.isArray(data.foods)){const known=new Set(localFoods.map(f=>f.id));localFoods=localFoods.concat(data.foods.filter(f=>f.id&&!known.has(f.id)));catalogReady=true;console.info("NutriNext catalog:",localFoods.length,"foods")}}catch(e){console.warn("NutriNext: catalog not yet available",e)}}
loadNutritionCatalog();
function resetFoodSearch(){selectedFood=null;$("food-search").value="";$("food-results").replaceChildren();$("food-selected").hidden=true;const p=document.createElement("p");p.className="hint";p.textContent="Scrivi il nome dell'alimento. Puoi scegliere un alimento dal database o cercare prodotti confezionati."; $("food-results").append(p);$("meal-form").elements.meal.value=""}
function normalize(v){return String(v||"").toLocaleLowerCase("it").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/yogh?urt/g,"yogurt").replace(/greco/g,"greek").replace(/magro|scremato|light/g,"lowfat").replace(/intero|whole/g,"whole").replace(/soia/g,"soya").trim()}
function foodMatches(q){const tokens=normalize(q).split(/[^a-z0-9]+/).filter(Boolean);if(!tokens.length)return[];return localFoods.filter(f=>{const hay=normalize(f.name+" "+(f.aliases||[]).join(" "));return tokens.every(t=>hay.includes(t))})}
function showResults(items,append){
 const box=$("food-results");if(!append)box.replaceChildren();
 if(!items.length&&!append){const p=document.createElement("p");p.className="hint";p.textContent="Nessun alimento trovato. Prova un nome più semplice o cerca un prodotto confezionato.";box.append(p);return}
 items.forEach(f=>{const b=document.createElement("button");b.type="button";b.className="food-result";const name=document.createElement("strong");name.textContent=f.name;const meta=document.createElement("small");meta.textContent=Math.round(f.kcal)+" kcal / 100 g · "+f.source;b.append(name,meta);b.onclick=()=>selectFood(f);box.append(b)})
}
function selectFood(f){selectedFood=f;$("selected-name").textContent=f.name;$("selected-source").textContent=f.source==="CREA"?"CREA · valori per 100 g":f.source==="RIF"?"Valori medi di riferimento · per 100 g":f.source==="Ciqual-France"?"Ciqual France · per 100 g":f.source==="CoFID-UK"?"CoFID UK · per 100 g":"Open Food Facts · per 100 g";$("food-selected").hidden=false;$("food-grams").value=100;updatePreview();$("food-results").replaceChildren();$("food-search").value=f.name}
function updatePreview(){if(!selectedFood)return;const factor=(Number($("food-grams").value)||0)/100;$("preview-kcal").textContent=Math.round(selectedFood.kcal*factor);$("preview-protein").textContent=fmt(selectedFood.protein*factor)+" g";$("preview-carbs").textContent=fmt(selectedFood.carbs*factor)+" g";$("preview-fats").textContent=fmt(selectedFood.fats*factor)+" g"}
$("food-grams").addEventListener("input",updatePreview);
$("food-search").addEventListener("input",()=>{
 const q=$("food-search").value.trim();selectedFood=null;$("food-selected").hidden=true;
 if(requestController)requestController.abort();clearTimeout(searchTimer);
 if(q.length<2){$("food-results").replaceChildren();const p=document.createElement("p");p.className="hint";p.textContent="Scrivi almeno 2 caratteri."; $("food-results").append(p);return}
 const local=foodMatches(q);showResults(local,false);
 searchTimer=setTimeout(()=>searchOpenFoodFacts(q,local.length>0),500);
});
async function searchOpenFoodFacts(q,hasLocal){
 requestController=new AbortController();
 try{
  const url="https://world.openfoodfacts.org/cgi/search.pl?search_terms="+encodeURIComponent(q)+"&search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments,code";
  const response=await fetch(url,{signal:requestController.signal,headers:{"Accept":"application/json"}});
  if(!response.ok)throw new Error("Ricerca non disponibile");
  const data=await response.json();
  const found=(data.products||[]).filter(p=>p.product_name&&p.nutriments&&Number.isFinite(Number(p.nutriments["energy-kcal_100g"]))).map(p=>({id:"off-"+p.code,name:p.product_name+(p.brands?" · "+p.brands:""),kcal:Number(p.nutriments["energy-kcal_100g"]),protein:Number(p.nutriments.proteins_100g)||0,carbs:Number(p.nutriments.carbohydrates_100g)||0,fats:Number(p.nutriments.fat_100g)||0,source:"OFF",url:"https://world.openfoodfacts.org/product/"+p.code}));
  const unique=found.filter(f=>!localFoods.some(l=>normalize(l.name)===normalize(f.name)));
  if(unique.length){showResults(unique,hasLocal);s.foodCache=s.foodCache||[];unique.forEach(f=>{if(!s.foodCache.some(x=>x.id===f.id))s.foodCache.push(f)});s.foodCache=s.foodCache.slice(-300);localStorage.setItem(KEY,JSON.stringify(s))}
  else if(!hasLocal){const cached=(s.foodCache||[]).filter(f=>normalize(f.name).includes(normalize(q)));showResults(cached,false)}
 }catch(err){if(err.name!=="AbortError"&&!hasLocal){const cached=(s.foodCache||[]).filter(f=>normalize(f.name).includes(normalize(q)));showResults(cached,false)}}
}
$("meal-form").onsubmit=e=>{
 e.preventDefault();if(!selectedFood){alert("Seleziona prima un alimento dal database.");return}
 const grams=Number($("food-grams").value);if(!Number.isFinite(grams)||grams<=0){alert("Inserisci una quantità valida in grammi.");return}
 const factor=grams/100,meal=String(new FormData(e.currentTarget).get("meal")||"").trim();
 s.meals.push({id:Date.now()+Math.random(),day:day(),name:selectedFood.name,portion:grams+" g",meal,kcal:selectedFood.kcal*factor,protein:selectedFood.protein*factor,carbs:selectedFood.carbs*factor,fats:selectedFood.fats*factor,source:selectedFood.source});
 e.currentTarget.reset();md.close();save()
};
render();
if("serviceWorker"in navigator&&location.protocol!=="file:")addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));