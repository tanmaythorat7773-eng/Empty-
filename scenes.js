
function createScenes() {
  const script = document.getElementById("script").value.trim();
  const title = document.getElementById("title").value.trim();
  const style = document.getElementById("style").value;

  if (!script) {
    alert("Please paste your documentary script first.");
    return;
  }

  const sentences = script
    .split(/(?<=[.!?])\s+/)
    .filter(sentence => sentence.trim().length > 0);

  const scenes = sentences.map((sentence, index) => {
    return {
      number: index + 1,
      narration: sentence.trim(),
      visualPrompt:
        "Create a cinematic " + style +
        " scene illustrating: " + sentence.trim() +
        ". Use realistic documentary imagery, layered foreground, " +
        "midground and background, atmospheric depth, cinematic lighting, " +
        "subtle camera movement and professional composition.",
      camera:
        index % 3 === 0 ? "Slow cinematic zoom" :
        index % 3 === 1 ? "Left-to-right camera movement" :
        "Slow forward camera push"
    };
  });

  const output = document.getElementById("sceneOutput");
  output.innerHTML = "";

  scenes.forEach(scene => {
    const card = document.createElement("div");
    card.className = "scene-card";

    const heading = document.createElement("h3");
    heading.textContent = "Scene " + scene.number;

    const narration = document.createElement("p");
    narration.textContent = "Narration: " + scene.narration;

    const visual = document.createElement("p");
    visual.textContent = "Visual prompt: " + scene.visualPrompt;

    const camera = document.createElement("p");
    camera.textContent = "Camera: " + scene.camera;

    card.append(heading, narration, visual, camera);
    output.appendChild(card);
  });

  document.getElementById("sceneCount").textContent =
    scenes.length + " scenes created for " + title;
}
