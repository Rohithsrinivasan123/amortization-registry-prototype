(function(){
const $=id=>document.getElementById(id);
const RULES=[
 {number:"AMR-1",name:"Annual licences — 12 months",mode:"Rule Based",frequency:"Monthly",computation:"Prorata",time:"Cycle Start",months:12,prepaid:"Prepaid Expenses"},
 {number:"AMR-2",name:"Insurance premium",mode:"Rule Based",frequency:"Monthly",computation:"Non Prorata",time:"Frequency Start",months:12,prepaid:"Prepaid Insurance"},
 {number:"AMR-3",name:"Events — 3 months",mode:"Rule Based",frequency:"Monthly",computation:"First and Last Prorata",time:"Cycle End",months:3,prepaid:"Prepaid Expenses"}];
// Sample transactions that have no registry yet
const SOURCES=[
 {type:"Bill",number:"BILL-00447",party:"Atlassian",date:"2026-12-18",amount:96000,account:"Software Subscriptions",location:"Head Office",project:"Platform",name:"Atlassian annual subscription"},
 {type:"Bill",number:"BILL-00452",party:"Sri Lakshmi Properties",date:"2026-12-22",amount:150000,account:"Rent Expense",location:"Chennai Branch",project:"",name:"Chennai office rent advance"},
 {type:"Expense",number:"EXP-00203",party:"Star Health Insurance",date:"2026-12-05",amount:36000,account:"Insurance Expense",location:"Head Office",project:"",name:"Add-on health cover"},
 {type:"Expense",number:"EXP-00211",party:"Tech Expo India",date:"2026-12-27",amount:45000,account:"Advertising and Marketing",location:"Bengaluru Branch",project:"",name:"Trade show booth"}];

const inr=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:2});
const dfmt=new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"});
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(Date.UTC(y,m-1,d))};
const iso=d=>d.toISOString().slice(0,10);
const show=d=>dfmt.format(d);
const addDays=(d,n)=>new Date(d.getTime()+n*864e5);
const days=(a,b)=>Math.round((b-a)/864e5)+1;
const r2=n=>Math.round(n*100)/100;
const endDate=(start,months)=>{const y=start.getUTCFullYear(),m=start.getUTCMonth()+months,last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return addDays(new Date(Date.UTC(y,m,Math.min(start.getUTCDate(),last))),-1)};
function periods(start,end){const out=[];let c=start;while(c<=end){const me=new Date(Date.UTC(c.getUTCFullYear(),c.getUTCMonth()+1,0)),e=me<end?me:end;out.push({start:c,end:e});c=addDays(e,1)}return out}
function split(amount,ps,comp){const total=ps.reduce((t,p)=>t+days(p.start,p.end),0);const v=ps.map(p=>r2(comp==="Non Prorata"?amount/ps.length:amount*days(p.start,p.end)/total));v[v.length-1]=r2(v[v.length-1]+r2(amount-v.reduce((a,b)=>a+b,0)));return v}

const now=new Date(),today=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
const source=()=>SOURCES.find(s=>s.number===$("source").value);
const rule=()=>RULES.find(r=>r.number===$("rule").value);
SOURCES.forEach(s=>$("source").add(new Option(`${s.number} · ${s.party} · ${inr.format(s.amount)}`,s.number)));
RULES.forEach(r=>$("rule").add(new Option(`${r.number} · ${r.name}`,r.number)));

function fillSource(){const s=source();
 $("name").value=s?s.name:"";$("amount").value=s?s.amount.toFixed(2):"";$("start").value=s?s.date:"";
 $("account").value=s?s.account:"";$("location").value=s?s.location:"Head Office";$("project").value=s?s.project:"";}

function render(){
 const r=rule(),s=source(),amount=Number($("amount").value),start=$("start").value;
 ["mode","frequency","computation","time","prepaid"].forEach(k=>$(k).value=r?r[k]:"");
 $("duration").value=r?`${r.months} Months`:"";
 const end=r&&start?endDate(parse(start),r.months):null;
 $("end").value=end?show(end):"";
 const ok=end&&amount>0;
 $("empty").hidden=ok;$("preview").hidden=!ok;
 if(!ok)return;
 const ps=periods(parse(start),end),vals=split(amount,ps,r.computation);let acc=0,due=0;
 $("rows").innerHTML=ps.map((p,i)=>{const post=r.time.endsWith("End")?p.end:p.start;acc=r2(acc+vals[i]);const past=post<=today;if(past)due++;
  return `<tr><td>${i+1}</td><td>${show(p.start)} – ${show(p.end)}</td><td>${show(post)}${past?' <span class="tag">Posts on activation</span>':''}</td><td class="n">${inr.format(vals[i])}</td><td class="n">${inr.format(acc)}</td><td class="n">${inr.format(r2(amount-acc))}</td></tr>`}).join("");
 $("sum-amount").textContent=inr.format(amount);$("sum-periods").textContent=ps.length;$("sum-due").textContent=due;
 $("journal").textContent=s?`On activation, a deferral journal dated ${show(parse(s.date))} debits ${r.prepaid} and credits ${s.account} with ${inr.format(amount)}.`:"";
}

function validate(){const s=source(),a=Number($("amount").value),e={};
 if(!s)e.source="Select the bill or expense to amortize.";
 if(!$("name").value.trim())e.name="Enter a registry name.";
 if(!$("number").value.trim())e.number="Enter a registry number.";
 if(!$("rule").value)e.rule="Select an amortization rule.";
 if(!$("start").value)e.start="Enter the period start date.";
 if(!(a>0))e.amount="Enter an amount greater than zero.";
 else if(s&&a>s.amount)e.amount=`Amount can't exceed the transaction's ${inr.format(s.amount)}.`;
 document.querySelectorAll("[data-err]").forEach(n=>{const k=n.dataset.err;n.textContent=e[k]||"";$(k).setAttribute("aria-invalid",!!e[k])});
 return e}

let tried=false;
function banner(tone,title,body){const b=$("banner");b.hidden=false;b.className="banner "+tone;b.replaceChildren();const t=document.createElement("strong");t.textContent=title;const p=document.createElement("div");p.textContent=body;b.append(t,p);b.scrollIntoView({block:"nearest"})}
function save(status){tried=true;const e=validate(),keys=Object.keys(e);
 if(keys.length){banner("danger",keys.length===1?"1 thing needs attention":`${keys.length} things need attention`,"Fields are marked below.");$(keys[0]).focus();return}
 banner("success",`${$("number").value} saved as ${status}`,`"${$("name").value}" for ${inr.format(Number($("amount").value))}. This is a prototype, so nothing is stored.`);}

$("source").onchange=()=>{fillSource();render();if(tried)validate()};
$("form").addEventListener("input",ev=>{if(ev.target.id!=="source"){render();if(tried)validate()}});
$("form").onsubmit=e=>e.preventDefault();
$("activate").onclick=()=>save("Active");$("draft").onclick=()=>save("Draft");
$("cancel").onclick=()=>{$("form").reset();tried=false;fillSource();render();validate();document.querySelectorAll("[data-err]").forEach(n=>{n.textContent="";$(n.dataset.err).removeAttribute("aria-invalid")});$("banner").hidden=true};
render();
})();
