const tour = document.querySelector("#tour");
const chapters = document.querySelector(".chapters");
const cues = [...chapters.querySelectorAll("button")];
const watch = document.querySelector("#watch");

const scene = document.querySelector("#scene");
const captions = [
  [0, "Set a baseline before starting a task. Studio is using 2 GiB of memory."],
  [4.5, "An export starts. Watch Studio’s tile grow as it uses more memory."],
  [7.5, "Changes puts Studio first. Its memory use has risen by 4.5 GiB."],
  [12.5, "Open Studio. The new Export process accounts for all 4.5 GiB of the increase."],
  [17.5, "Switch to CPU. Studio takes up most of the ring."],
  [21.5, "Open Studio to see four processes sharing about 55% of the Mac’s CPU."]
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
    if (tour.error) watch.href = "./preview-030.mp4";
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
  watch.href = "./preview-030.mp4";
});
selectChapter();
chapters.hidden = false;
scene.hidden = false;
