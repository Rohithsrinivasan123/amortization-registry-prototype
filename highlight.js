// Review aid: marks what changed in this version. Remove this file's script tag to drop it.
(function(){
const marked=[],added=[];
const make=(tag,text,css)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;added.push(e);return e};
function mark(id,label){const r=document.getElementById(id).closest(".grid");marked.push(r);r.append(make("b",label,"position:absolute;right:6px;top:7px;background:#f08c00;color:#fff;border-radius:10px;padding:1px 8px;font-size:11px"))}
const note=text=>make("div",text,"border:2px dashed #e03131;background:#fff5f5;color:#c92a2a;padding:10px 14px;border-radius:6px;font-size:13px;font-weight:600;flex:none");
mark("rule","1 · Template");["duration","frequency","computation","time","prepaid","account"].forEach(i=>mark(i,"1"));mark("item","3 · New");
const box=document.querySelector("#form>div");
box.children[0].after(note("2 · Removed: Source Transaction (Bill / Expense) section was here"));
box.append(note("4 · Removed: Amortization Schedule preview was here (to be added after the basic requirements)"));
const button=document.createElement("button");button.type="button";
button.style.cssText="border:1px solid #f08c00;background:#fff3bf;border-radius:6px;padding:4px 12px;font-size:13px;font-weight:500";
document.querySelector("#zf-main>header").append(button);
let on=true;
function paint(){marked.forEach(r=>Object.assign(r.style,on?{position:"relative",background:"#fff3bf",outline:"2px solid #f08c00",outlineOffset:"3px",borderRadius:"4px",marginInlineEnd:"8px"}:{background:"",outline:"",marginInlineEnd:""}));
 added.forEach(e=>e.hidden=!on);button.textContent=on?"Hide changes":"Show changes"}
button.onclick=()=>{on=!on;paint()};paint();
})();
