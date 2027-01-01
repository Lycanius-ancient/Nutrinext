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

const localFoods=[
 {id:"crea-007150",name:"Mela Golden, fresca, con buccia",aliases:["mela","mele","golden","mela golden"],kcal:46,protein:.4,carbs:10.7,fats:.1,source:"CREA",url:"https://www.alimentinutrizione.it/tabelle-nutrizionali/007150"},
 {id:"crea-007160",name:"Mela Granny Smith, fresca",aliases:["mela granny","granny smith"],kcal:42,protein:.5,carbs:9.4,fats:.1,source:"CREA",url:"https://www.alimentinutrizione.it/tabelle-nutrizionali/007160"},
 {id:"crea-007120",name:"Mela fresca, con buccia",aliases:["mela con buccia"],kcal:44,protein:.2,carbs:10.0,fats:.1,source:"CREA",url:"https://www.alimentinutrizione.it/tabelle-nutrizionali/007120"},
 {id:"crea-007110",name:"Mela fresca, senza buccia",aliases:["mela senza buccia"],kcal:57,protein:.3,carbs:13.0,fats:.1,source:"CREA",url:"https://www.alimentinutrizione.it/tabelle-nutrizionali/007110"}
];
let selectedFood=null,searchTimer=null,requestController=null;
function resetFoodSearch(){selectedFood=null;$("food-search").value="";$("food-results").replaceChildren();$("food-selected").hidden=true;const p=document.createElement("p");p.className="hint";p.textContent="Scrivi il nome dell'alimento. Puoi scegliere un alimento dal database o cercare prodotti confezionati."; $("food-results").append(p);$("meal-form").elements.meal.value=""}
function normalize(v){return String(v||"").toLocaleLowerCase("it").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}
function foodMatches(q){const n=normalize(q);return localFoods.filter(f=>normalize(f.name+" "+f.aliases.join(" ")).includes(n)||f.aliases.some(a=>normalize(a).includes(n)))}
function showResults(items,append){
 const box=$("food-results");if(!append)box.replaceChildren();
 if(!items.length&&!append){const p=document.createElement("p");p.className="hint";p.textContent="Nessun alimento trovato. Prova un nome più semplice o cerca un prodotto confezionato.";box.append(p);return}
 items.forEach(f=>{const b=document.createElement("button");b.type="button";b.className="food-result";const name=document.createElement("strong");name.textContent=f.name;const meta=document.createElement("small");meta.textContent=Math.round(f.kcal)+" kcal / 100 g · "+f.source;b.append(name,meta);b.onclick=()=>selectFood(f);box.append(b)})
}
function selectFood(f){selectedFood=f;$("selected-name").textContent=f.name;$("selected-source").textContent=f.source==="CREA"?"Dati CREA · valori per 100 g": "Open Food Facts · valori per 100 g";$("food-selected").hidden=false;$("food-grams").value=100;updatePreview();$("food-results").replaceChildren();$("food-search").value=f.name}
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