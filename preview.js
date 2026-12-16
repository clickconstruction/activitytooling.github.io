// Fictional readings in GiB, percent of whole-Mac CPU and MB/s.
const apps = [
  ["Studio", "#475bde", [["Export",4.5,13.7,48],["Canvas",1,13.7,10],["Studio",0.5,13.7,2],["Preview",0.5,13.7,1]]],
  ["Browser", "#19b7a0", [["Work tabs",1.75,1.5,1],["Video",0.75,1.5,4],["Browser",1.25,1.5,1],["Renderer",0.5,1.5,2]]],
  ["Editor", "#8764ed", [["Index",1.61,1,3],["Editor",0.85,1,1],["Terminal",0.5,1,1]]],
  ["Music", "#f4a53b", [["Player",0.5,1,6],["Queue",0.4,1,1]]],
  ["Chat", "#eb6487", [["Chat",0.45,1.5,1],["Calls",0.4,1.5,3]]],
  ["Mail", "#6396ad", [["Mail",0.74,0.5,0.5],["Search",0.45,0.5,0.5]]],
  ["Notes", "#ba56d1", [["Notes",0.62,1,1]]],
  ["Calendar", "#319445", [["Calendar",0.43,0.5,0.5]]]
];
const $ = id => document.getElementById(id);
const controls = [...document.querySelectorAll(".metric button")];
let metric = 0, selection = null;
function value(n) {
  return n.toLocaleString("en-US", {maximumFractionDigits:1}) + [" GiB","%"," MB/s"][metric];
}
function arc(start, end, r, w, color, action, opacity = 1) {
  const circle = document.createElementNS("http://www.w3.org/2000/svg","circle");
  const circumference = 2 * Math.PI * r;
  const len = Math.max(0.2, (end - start) * circumference - 3);
  const attrs = {r,fill:"none",stroke:color,"stroke-width":w,"stroke-dasharray":len+" "+circumference,
    transform:"rotate("+(360*start-90)+")",opacity};
  for (const [key,v] of Object.entries(attrs)) circle.setAttribute(key,v);
  circle.addEventListener("click",action);
  $("rings").append(circle);
}
function choose(item) { selection = item; draw(); }
function draw() {
  const rows = selection ? selection[2].map(([name,...values],i) =>
    [name,selection[1],values[metric],[],1-i*0.2]) :
    apps.map(([name,color,parts])=>[name,color,parts.reduce((s,p)=>s+p[metric+1],0),parts,1]);
  rows.sort((a,b)=>b[2]-a[2]);
  const sum = rows.reduce((n,r)=>n+r[2],0);
  $("rings").replaceChildren();
  $("rows").replaceChildren();
  $("scope").textContent = $("group").textContent = selection ? selection[0] : "All apps";
  $("unit").textContent = selection ? "← All apps" : controls[metric].textContent;
  $("total").textContent = value(sum);
  $("back").hidden = !selection;
  $("center").disabled = !selection;
  $("tip").textContent = selection ? "Processes in this app · select the center to go back." : "Choose an app or ring segment to see its helpers.";
  controls.forEach((el,i)=>el.setAttribute("aria-pressed",String(metric===i)));
  if (metric === 1) $("tip").textContent += " 100% means the whole Mac. The last column shows each share of the selected total.";
  let start = 0;
  for (const [name,color,n,parts,opacity] of rows) {
    const end = start + n/sum;
    const action = () => choose(selection ? null : apps.find(a=>a[0]===name));
    arc(start,end,selection?138:120,selection?97:62,color,action,opacity);
    let childStart = start;
    parts.forEach((part,i)=>{
      const next = childStart+part[metric+1]/sum;
      arc(childStart,next,172,35,color,action,0.8-i*0.14);
      childStart = next;
    });
    const el = document.createElement(selection ? "div":"button");
    el.className = "row";
    el.style.setProperty("--swatch",color);
    el.style.setProperty("--alpha",opacity);
    for (const label of [name,value(n),Math.round(n*100/sum)+"%"]) {
      const span = document.createElement("span");
      span.textContent = label;
      el.append(span);
    }
    if (!selection) el.addEventListener("click",action);
    $("rows").append(el);
    start = end;
  }
}
controls.forEach((b,i)=>b.addEventListener("click",()=>{metric=i;draw()}));
$("back").onclick = $("center").onclick = () => choose(null);
draw();
