const tour = document.querySelector("#tour");
const chapters = document.querySelector(".chapters");
const cues = [...chapters.querySelectorAll("button")];
const watch = document.querySelector("#watch");

const scene = document.querySelector("#scene");
const captions = [
  [0, "Set a baseline before the export. Studio is using 2 GiB of memory."],
  [4.5, "An export starts. Studio’s tile grows as it uses more memory."],
  [7.6, "Choose Changes to see which app grew the most."],
  [10, "Studio is up 4.5 GiB. Open its tile to find out why."],
  [12.7, "One new process, Export, accounts for the entire 4.5 GiB increase."],
  [16.9, "Switch to CPU Rings. Studio is using 55% of the Mac’s CPU."],
  [20, "Select Studio. Export alone is using 51% of the Mac’s CPU."],
  [23.4, "Open Ask and compare with the baseline. Studio’s CPU use rose by 51 percentage points."]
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
    if (tour.error) watch.href = "./preview-031.mp4";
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
  watch.href = "./preview-031.mp4";
});
selectChapter();
chapters.hidden = false;
scene.hidden = false;
