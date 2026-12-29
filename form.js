(function(){
const $=id=>document.getElementById(id);
// A rule is a template: picking one fills these fields, and each stays editable.
const RULES=[
 {number:"AMR-1",name:"Annual licences — 12 months",frequency:"Monthly",computation:"Prorata",time:"Cycle Start",duration:12,prepaid:"Prepaid Expenses",account:"Software Subscriptions"},
 {number:"AMR-2",name:"Insurance premium",frequency:"Monthly",computation:"Non Prorata",time:"Frequency Start",duration:12,prepaid:"Prepaid Insurance",account:"Insurance Expense"},
 {number:"AMR-3",name:"Events — 3 months",frequency:"Monthly",computation:"First and Last Prorata",time:"Cycle End",duration:3,prepaid:"Prepaid Expenses",account:"Advertising and Marketing"}];
const FROM_RULE=["frequency","computation","time","duration","prepaid","account"];
// Sample items
const ITEMS=["Zoho One licence","AWS reserved instance","Group health insurance","Office rent","Trade show booth","HVAC maintenance contract"];
const REQUIRED={name:"Enter a registry name.",number:"Enter a registry number.",rule:"Select an amortization rule.",amount:"Enter an amount greater than zero.",start:"Enter the period start date.",duration:"Enter a whole number of 1 or more.",frequency:"Select a frequency.",computation:"Select a computation type.",time:"Select an amortization time.",prepaid:"Select a prepaid account.",account:"Select an expense account."};

const dfmt=new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"});
const inr=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:2});
function endDate(start,count,unit){const[y,m,d]=start.split("-").map(Number),months=m-1+count*(unit==="Years"?12:1),last=new Date(Date.UTC(y,months+1,0)).getUTCDate();return new Date(Date.UTC(y,months,Math.min(d,last))-864e5)}

ITEMS.forEach(i=>$("item").add(new Option(i,i)));
RULES.forEach(r=>$("rule").add(new Option(`${r.number} · ${r.name}`,r.number)));

function updateEnd(){const s=$("start").value,n=Number($("duration").value);$("end").value=s&&Number.isInteger(n)&&n>0?dfmt.format(endDate(s,n,$("unit").value)):""}
function applyRule(){const r=RULES.find(x=>x.number===$("rule").value);
 FROM_RULE.forEach(k=>$(k).value=r?r[k]:"");$("unit").value="Months";$("mode").value=r?"Rule Based":""}

let tried=false;
function validate(){const e={};
 for(const k in REQUIRED){const v=$(k).value.trim();
  if(!v||(k==="amount"&&!(Number(v)>0))||(k==="duration"&&!(Number.isInteger(Number(v))&&Number(v)>0)))e[k]=REQUIRED[k]}
 document.querySelectorAll("[data-err]").forEach(n=>{const k=n.dataset.err;n.textContent=e[k]||"";$(k).setAttribute("aria-invalid",!!e[k])});
 return e}
function banner(tone,title,body){const b=$("banner");b.hidden=false;b.className="banner "+tone;b.replaceChildren();const t=document.createElement("strong");t.textContent=title;const p=document.createElement("div");p.textContent=body;b.append(t,p);b.scrollIntoView({block:"nearest"})}
function save(status){tried=true;const keys=Object.keys(validate());
 if(keys.length){banner("danger",keys.length===1?"1 thing needs attention":`${keys.length} things need attention`,"Fields are marked below.");$(keys[0]).focus();return}
 banner("success",`${$("number").value} saved as ${status}`,`"${$("name").value}" for ${inr.format(Number($("amount").value))}. This is a prototype, so nothing is stored.`)}

$("form").addEventListener("input",ev=>{
 if(ev.target.id==="rule")applyRule();
 if(ev.target.id==="item"&&!$("name").value)$("name").value=ev.target.value;
 updateEnd();if(tried)validate()});
$("form").onsubmit=e=>e.preventDefault();
$("activate").onclick=()=>save("Active");$("draft").onclick=()=>save("Draft");
$("cancel").onclick=()=>{$("form").reset();tried=false;document.querySelectorAll("[data-err]").forEach(n=>{n.textContent="";$(n.dataset.err).removeAttribute("aria-invalid")});$("banner").hidden=true};
})();
