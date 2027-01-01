import json, re, unicodedata, urllib.request, urllib.parse
from openpyxl import load_workbook
from pathlib import Path

OUT=Path("food-catalog.json")
SOURCES=[
 ("CoFID-UK","https://assets.publishing.service.gov.uk/media/60538b91e90e07527df82ae4/McCance_Widdowsons_Composition_of_Foods_Integrated_Dataset_2021..xlsx","cofid.xlsx"),
]
DATAVERSE="https://entrepot.recherche.data.gouv.fr"
def request(url):
 req=urllib.request.Request(url,headers={"User-Agent":"NutriNext public nutrition catalog importer"})
 return urllib.request.urlopen(req,timeout=180)
def download(url,path):
 with request(url) as r, open(path,"wb") as f:
  while True:
   b=r.read(1024*1024)
   if not b: break
   f.write(b)
def norm(s):
 return re.sub(r"\s+"," ",unicodedata.normalize("NFKD",str(s or "")).encode("ascii","ignore").decode().lower()).strip()
def num(v):
 if isinstance(v,(int,float)): return float(v)
 if v is None: return None
 s=str(v).strip().replace(",",".")
 m=re.search(r"-?\d+(?:\.\d+)?",s)
 try: return float(m.group()) if m else None
 except: return None
def find_col(headers,patterns):
 for i,h in enumerate(headers):
  n=norm(h)
  if any(re.search(p,n) for p in patterns): return i
 return None
def parse_book(path,source):
 wb=load_workbook(path,read_only=True,data_only=True)
 output=[]
 for ws in wb.worksheets:
  rows=ws.iter_rows(values_only=True)
  preview=[]
  for _ in range(20):
   try: preview.append(next(rows))
   except StopIteration: break
  best=None
  for ri,row in enumerate(preview):
   headers=[str(x or "") for x in row]
   name=find_col(headers,[r"food.?name",r"alim.?nom.?fr",r"nom.?aliment",r"description"])
   kcal=find_col(headers,[r"energy.*kcal",r"energie.*kcal",r"energy.*\(kcal",r"energie.*\(kcal"])
   protein=find_col(headers,[r"protein.*g",r"proteines.*g",r"proteine.*g"])
   carbs=find_col(headers,[r"carbohydrate.*g",r"glucides.*g",r"available carbohydrate"])
   fat=find_col(headers,[r"total lipid.*g",r"fat.*g",r"lipides.*g"])
   if name is not None and kcal is not None and protein is not None and carbs is not None and fat is not None:
    best=(ri,name,kcal,protein,carbs,fat); break
  if not best: continue
  ri,ni,ki,pi,ci,fi=best
  data_rows=preview[ri+1:]
  def add(row):
   if not row or ni>=len(row): return
   name=str(row[ni] or "").strip()
   if not name or len(name)<2: return
   vals=[num(row[j]) if j<len(row) else None for j in (ki,pi,ci,fi)]
   if any(v is None for v in vals): return
   kcal,protein,carbs,fat=vals
   if not (0<=kcal<=950 and 0<=protein<=100 and 0<=carbs<=100 and 0<=fat<=100): return
   output.append({"id":source+"-"+str(len(output)+1),"name":name,"aliases":[],"kcal":round(kcal,2),"protein":round(protein,2),"carbs":round(carbs,2),"fats":round(fat,2),"source":source})
  for row in data_rows: add(row)
  for row in rows: add(row)
  if output: break
 wb.close()
 return output

def ciqual_download():
 url=DATAVERSE+"/api/datasets/:persistentId/versions/:latest?persistentId="+urllib.parse.quote("doi:10.57745/RDMHWY",safe="")
 with request(url) as r: meta=json.load(r)
 files=meta.get("data",{}).get("latestVersion",{}).get("files",[])
 for entry in files:
  datafile=entry.get("dataFile",{})
  name=datafile.get("filename","")
  if name.lower().endswith(".xlsx"):
   fid=datafile.get("id")
   if fid:
    download(DATAVERSE+"/api/access/datafile/"+str(fid),"ciqual.xlsx")
    return "ciqual.xlsx"
 raise RuntimeError("Ciqual XLSX not found in official Dataverse metadata")

all_foods=[]
for source,url,path in SOURCES:
 try:
  download(url,path)
  foods=parse_book(path,source)
  print(source,"parsed",len(foods))
  all_foods.extend(foods)
 except Exception as e: print("WARNING",source,str(e))
try:
 path=ciqual_download()
 foods=parse_book(path,"Ciqual-France")
 print("Ciqual-France parsed",len(foods))
 all_foods.extend(foods)
except Exception as e: print("WARNING Ciqual-France",str(e))
seen=set(); clean=[]
for f in all_foods:
 key=(norm(f["name"]),f["kcal"],f["protein"],f["carbs"],f["fats"])
 if key in seen: continue
 seen.add(key); clean.append(f)
if len(clean)<100:
 raise SystemExit("Catalog build aborted: fewer than 100 foods parsed; refusing to publish an incomplete catalog.")
OUT.write_text(json.dumps({"version":"2027-01-01","sources":[{"name":"CoFID 2021","country":"UK"},{"name":"Ciqual 2025","country":"France"}],"count":len(clean),"foods":clean},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
print("Wrote",len(clean),"foods",OUT.stat().st_size,"bytes")
