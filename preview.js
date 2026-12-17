// Fictional readings in GiB, percent of whole-Mac CPU and MB/s.
const apps = [
  ["Studio", "#475bde", [["Export",4.5,51,48],["Canvas",1,4/3,10],["Studio",0.5,4/3,2],["Preview",0.5,4/3,1]]],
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
const phases = [...document.querySelectorAll(".phases button")];
const prompts = [...document.querySelectorAll(".prompts button")];
let metric = 0, selection = null, exporting = true, question = 0;
function processes(app) {
  return exporting ? app[2] : app[2].filter(([name]) => name !== "Export");
}
function answerSample() {
  const [name,memory,cpu] = apps[0][2][0];
  const answers = [
    exporting ? `Studio uses 6.5 GiB, including ${memory} GiB for the export. Browser is next at 4.25 GiB, including 1.75 GiB for work tabs.` :
      "Browser uses the most memory at 4.25 GiB. Its work tabs and video account for 2.5 GiB together.",
    exporting ? `Studio leads at 55% of the whole Mac. ${name} uses ${cpu}% and the other three processes together use 4%.` :
      "Browser leads at 6% of the Mac’s CPU. Studio and Editor each use 4%.",
    exporting ? "Studio launched Export. Choose Studio in the map to compare Export with the other three processes." :
      "Export hasn’t started yet. Switch to During export to see which app launches it."
  ];
  $("answer").textContent = answers[question];
  prompts.forEach((button,i) => button.setAttribute("aria-pressed", String(i === question)));
}
$("ask").onclick = () => {
  $("answers").hidden = !$("answers").hidden;
  $("ask").setAttribute("aria-expanded", String(!$("answers").hidden));
  answerSample();
};
prompts.forEach((button,i) => button.onclick = () => { question = i; answerSample(); });
phases.forEach((button,i) => button.onclick = () => { exporting = i === 1; draw(); });
function value(n) {
  return n.toLocaleString("en-US", {maximumFractionDigits:metric === 0 ? 2 : 1}) + [" GiB","%"," MB/s"][metric];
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
  phases.forEach((button,i) => button.setAttribute("aria-pressed", String(i === Number(exporting))));
  answerSample();
  const rows = selection ? processes(selection).map(([name,...values],i) =>
    [name,selection[1],values[metric],[],1-i*0.2]) :
    apps.map(app => {
      const parts = processes(app);
      return [app[0], app[1], parts.reduce((s,p)=>s+p[metric+1],0), parts, 1];
    });
  rows.sort((a,b)=>b[2]-a[2]);
  const sum = rows.reduce((n,r)=>n+r[2],0);
  $("rings").replaceChildren();
  $("rows").replaceChildren();
  $("scope").textContent = $("group").textContent = selection ? selection[0] : "All apps";
  $("unit").textContent = selection ? "← All apps" : controls[metric].textContent;
  $("total").textContent = value(sum);
  $("back").hidden = !selection;
  $("center").disabled = !selection;
  $("tip").textContent = selection ? "Select the center to go back to all apps." : "Choose an app to see what’s running inside it.";
  if (metric === 0 && selection?.[0] === "Studio") {
    $("tip").textContent = exporting
      ? "The export accounts for 4.5 GiB. Quitting Studio now could interrupt it."
      : "Studio uses 2 GiB before the export. Choose During export to compare.";
  }
  if (metric === 0 && selection?.[0] === "Browser") {
    $("tip").textContent = "Work tabs and Video use 2.5 GiB together. Close any tabs you’re done with, then check memory again.";
  }
  controls.forEach((el,i)=>el.setAttribute("aria-pressed",String(metric===i)));
  if (metric === 1) $("tip").textContent += " 100% means the whole Mac. The last column shows the share of this group.";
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
