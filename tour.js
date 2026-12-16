const tour = document.querySelector("#tour");
const chapters = document.querySelector(".chapters");
const cues = [...chapters.querySelectorAll("button")];
const watch = document.querySelector("#watch");

const scene = document.querySelector("#scene");
const captions = [
  [0, "Chrome leads the list. Its 77 processes use nearly 10 GB of memory."],
  [4.5, "Open Chrome to see that its 51 renderers use over three quarters of its memory."],
  [9, "Compare individual renderers. The largest uses about 509 MB."],
  [12, "Switch to CPU to see which helpers are busy right now."],
  [19, "Rewind from 7.9% CPU to see when Chrome was using 18%."]
];

function selectChapter() {
  const [, text] = captions.filter(([time]) => time <= tour.currentTime).pop();
  if (scene.textContent !== text) scene.textContent = text;
  const current = cues.filter(button => Number(button.dataset.time) <= tour.currentTime).pop();
  for (const button of cues) {
    if (button === current) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
}

function playFrom(seconds) {
  // Request playback in the click handler so it works on mobile Safari.
  const playback = tour.play();
  tour.currentTime = seconds;
  playback.catch(() => {
    if (tour.error) watch.href = "./local-activity.mp4";
  });
}
watch.addEventListener("click", event => {
  if (tour.error || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  document.querySelector("#demo").scrollIntoView({ block: "center" });
  tour.focus({ preventScroll: true });
  playFrom(0);
});
for (const button of cues) {
  button.addEventListener("click", () => {
    document.querySelector("#demo").scrollIntoView({ block: "nearest" });
    playFrom(Number(button.dataset.time));
  });
}
tour.addEventListener("timeupdate", selectChapter);
tour.addEventListener("ended", () => cues.forEach(button => button.removeAttribute("aria-current")));
tour.querySelector("source").addEventListener("error", () => {
  chapters.hidden = true;
  scene.hidden = true;
  watch.href = "./local-activity.mp4";
});
selectChapter();
chapters.hidden = false;
scene.hidden = false;
