const topics = [
  {
    id: "variables",
    label: "Variables",
    javaFocus: "storing named values such as numbers, text, and true/false states",
    dotaLens: "hero health, mana, gold, level, cooldown state, and item timing"
  },
  {
    id: "methods",
    label: "Methods",
    javaFocus: "creating named actions that can receive inputs and run reusable steps",
    dotaLens: "casting abilities, using items, and repeating a clear play pattern"
  },
  {
    id: "if-statements",
    label: "If Statements",
    javaFocus: "checking a condition and choosing which block of code should run",
    dotaLens: "fight-or-farm decisions based on health, vision, cooldowns, and objectives"
  },
  {
    id: "loops",
    label: "Loops",
    javaFocus: "repeating code while a condition is true or for a known number of turns",
    dotaLens: "last hitting waves, clearing camps, stacking, and checking objective timers"
  },
  {
    id: "classes",
    label: "Classes",
    javaFocus: "defining a blueprint with fields and methods for future objects",
    dotaLens: "a hero design with stats, abilities, role identity, and possible actions"
  },
  {
    id: "objects",
    label: "Objects",
    javaFocus: "creating specific instances from a class, each with its own state",
    dotaLens: "one hero inside one match with current health, items, level, and cooldowns"
  },
  {
    id: "arrays",
    label: "Arrays",
    javaFocus: "storing a fixed-size ordered group of values with index positions",
    dotaLens: "a five-player lineup, fixed inventory slots, and ordered objective checks"
  },
  {
    id: "arraylist",
    label: "ArrayList",
    javaFocus: "storing a flexible ordered list that can grow or shrink while the program runs",
    dotaLens: "changing ward spots, item queues, gank targets, and active objectives"
  }
];

const learnerLevels = [
  {
    id: "beginner",
    label: "Beginner",
    promptText: "I am a beginner. Avoid assuming prior coding knowledge."
  },
  {
    id: "basics",
    label: "Knows basics",
    promptText: "I know some basics, but I need the concept to click clearly."
  },
  {
    id: "confused",
    label: "Confused on this",
    promptText: "I am confused about this topic. Slow down and correct likely misunderstandings."
  }
];

const roleLenses = [
  {
    id: "carry",
    label: "Carry",
    promptText: "Use carry ideas like farming, scaling, last hits, item timing, and choosing when to fight."
  },
  {
    id: "support",
    label: "Support",
    promptText: "Use support ideas like warding, saving teammates, stacking, positioning, and enabling the team."
  },
  {
    id: "mid",
    label: "Mid",
    promptText: "Use mid ideas like lane control, tempo, rotations, power spikes, and map pressure."
  },
  {
    id: "offlane",
    label: "Offlane",
    promptText: "Use offlane ideas like creating space, surviving pressure, initiation, and forcing reactions."
  },
  {
    id: "roaming",
    label: "Roaming / Jungle",
    promptText: "Use roaming and jungle concepts like ganks, camps, map movement, objective setup, and Roshan timing."
  }
];

const storageKey = "stackcoach-prompt-progress-v1";
const legacyStorageKey = "lanecode-prompt-progress-v1";
const chatGptUrl = "https://chatgpt.com/";
const app = document.querySelector("#app");

let progress = loadProgress();
let promptState = {
  topicId: getStoredTopicId(progress.lastTopicId),
  learnerLevel: "beginner",
  roleLens: "carry"
};
let copyStatus = "";

function loadProgress() {
  const current = readProgress(storageKey);
  if (current) return current;

  const legacy = readProgress(legacyStorageKey);
  if (legacy) {
    localStorage.setItem(storageKey, JSON.stringify(legacy));
    return legacy;
  }

  return getEmptyProgress();
}

function readProgress(key) {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(key)));
  } catch {
    return null;
  }
}

function saveProgress() {
  localStorage.setItem(storageKey, JSON.stringify(progress));
}

function normalizeProgress(saved) {
  if (!saved || typeof saved !== "object") return null;

  return {
    copyCount: Number.isFinite(saved.copyCount) ? saved.copyCount : 0,
    lastTopicId: typeof saved.lastTopicId === "string" ? saved.lastTopicId : null,
    lastCopiedAt: typeof saved.lastCopiedAt === "string" ? saved.lastCopiedAt : null
  };
}

function getEmptyProgress() {
  return {
    copyCount: 0,
    lastTopicId: null,
    lastCopiedAt: null
  };
}

function getStoredTopicId(topicId) {
  return topics.some((topic) => topic.id === topicId) ? topicId : topics[0].id;
}

function render() {
  const topic = getCurrentTopic();
  const learnerLevel = getCurrentLearnerLevel();
  const roleLens = getCurrentRoleLens();
  const prompt = buildPrompt(topic, learnerLevel, roleLens);

  app.innerHTML = `
    <div class="app-shell">
      ${renderTopbar(topic)}
      <main class="main-grid">
        ${renderControls(topic, learnerLevel, roleLens)}
        ${renderPromptPanel(prompt)}
        ${renderCoachPanel(topic, roleLens)}
      </main>
    </div>
  `;

  bindEvents();
}

function renderTopbar(topic) {
  return `
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">SC</div>
        <div>
          <h1>StackCoach</h1>
          <p>Learn Java with Dota 2 analogies through ChatGPT.</p>
        </div>
      </div>
      <div class="stats-strip" aria-label="Prompt progress">
        <div class="stat">
          <span>Copied</span>
          <strong>${progress.copyCount}</strong>
        </div>
        <div class="stat">
          <span>Last Topic</span>
          <strong>${progress.lastTopicId ? getTopicById(progress.lastTopicId).label : topic.label}</strong>
        </div>
        <div class="stat">
          <span>Last Copy</span>
          <strong>${formatDate(progress.lastCopiedAt)}</strong>
        </div>
      </div>
    </header>
  `;
}

function renderControls(topic, learnerLevel, roleLens) {
  return `
    <section class="panel control-panel">
      <div class="panel-title">
        <p class="eyebrow">Prompt Loadout</p>
        <h2>Pick the angle</h2>
      </div>

      <label class="field" for="topic">
        <span>Java topic</span>
        <select id="topic" data-field="topicId">
          ${topics.map((item) => renderOption(item.id, item.label, topic.id)).join("")}
        </select>
      </label>

      <label class="field" for="learner-level">
        <span>Learner level</span>
        <select id="learner-level" data-field="learnerLevel">
          ${learnerLevels.map((item) => renderOption(item.id, item.label, learnerLevel.id)).join("")}
        </select>
      </label>

      <label class="field" for="role-lens">
        <span>Dota 2 lens</span>
        <select id="role-lens" data-field="roleLens">
          ${roleLenses.map((item) => renderOption(item.id, item.label, roleLens.id)).join("")}
        </select>
      </label>

      <div class="focus-card">
        <span>Java focus</span>
        <p>${topic.javaFocus}.</p>
      </div>

      <div class="focus-card">
        <span>Dota 2 anchor</span>
        <p>${topic.dotaLens}.</p>
      </div>
    </section>
  `;
}

function renderPromptPanel(prompt) {
  return `
    <section class="panel prompt-panel">
      <div class="panel-title split-title">
        <div>
          <p class="eyebrow">ChatGPT Prompt</p>
          <h2>Your coach request</h2>
        </div>
        <span class="copy-pill">${progress.copyCount} copied</span>
      </div>

      <textarea id="prompt-output" readonly spellcheck="false" aria-label="Generated ChatGPT prompt">${escapeHtml(prompt)}</textarea>

      <div class="action-row">
        <button class="primary-btn" data-copy>Copy Prompt</button>
        <a class="secondary-btn" href="${chatGptUrl}" target="_blank" rel="noreferrer">Open ChatGPT</a>
      </div>

      <p class="feedback" role="status">${copyStatus}</p>
    </section>
  `;
}

function renderCoachPanel(topic, roleLens) {
  return `
    <aside class="coach-rail">
      <section class="map-wrap" aria-label="Dota 2 coaching map visual">
        <div class="map-board">
          <div class="river"></div>
          <div class="lane"></div>
          <div class="map-label">Turn ${topic.label} into a Dota 2 explanation before moving to code.</div>
          <div class="base ally">YOU</div>
          <div class="base enemy">JAVA</div>
          <div class="tower one">ASK</div>
          <div class="tower two">TRY</div>
          <div class="marker">AI</div>
        </div>
      </section>

      <section class="panel coach-card">
        <div class="panel-title">
          <p class="eyebrow">Coach Shape</p>
          <h2>${roleLens.label}</h2>
        </div>
        <ul class="coach-list">
          <li>Use Dota 2 concepts, not random analogies.</li>
          <li>Keep the Java example small enough to type.</li>
          <li>End with a mini-check so the learner knows if it clicked.</li>
        </ul>
      </section>
    </aside>
  `;
}

function renderOption(value, label, selectedValue) {
  return `<option value="${value}" ${value === selectedValue ? "selected" : ""}>${label}</option>`;
}

function bindEvents() {
  document.querySelectorAll("[data-field]").forEach((control) => {
    control.addEventListener("change", () => {
      promptState = {
        ...promptState,
        [control.dataset.field]: control.value
      };
      copyStatus = "";
      render();
    });
  });

  const copyButton = document.querySelector("[data-copy]");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const promptOutput = document.querySelector("#prompt-output");
      const copied = await copyText(promptOutput.value);

      if (copied) {
        progress = {
          copyCount: progress.copyCount + 1,
          lastTopicId: promptState.topicId,
          lastCopiedAt: new Date().toISOString()
        };
        saveProgress();
        copyStatus = "Prompt copied. Paste it into ChatGPT and start the coaching session.";
      } else {
        copyStatus = "Copy failed. Select the prompt text and copy it manually.";
      }

      render();
    });
  }
}

function buildPrompt(topic, learnerLevel, roleLens) {
  return `Act as a patient Java coach for a learner who understands Dota 2 better than coding.

Teach me this Java topic: ${topic.label}.

My level: ${learnerLevel.promptText}

Use this Dota 2 lens: ${roleLens.promptText}

Focus on: ${topic.javaFocus}.

Use Dota 2 concepts like lanes, roles, cooldowns, ganks, wards, farming, objectives, and Roshan when they help. Do not rely on specific hero names unless I ask.

Please structure the answer like this:
1. Explain the concept in plain English.
2. Explain it again using a Dota 2 analogy.
3. Show one small Java example.
4. Walk through the example line by line.
5. Give me one mini-check question.
6. Ask me to paste my confusion or my Java code so you can coach me next.`;
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return fallbackCopy(text);
    }
  }

  return fallbackCopy(text);
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

function getCurrentTopic() {
  return getTopicById(promptState.topicId);
}

function getTopicById(topicId) {
  return topics.find((topic) => topic.id === topicId) || topics[0];
}

function getCurrentLearnerLevel() {
  return learnerLevels.find((level) => level.id === promptState.learnerLevel) || learnerLevels[0];
}

function getCurrentRoleLens() {
  return roleLenses.find((lens) => lens.id === promptState.roleLens) || roleLenses[0];
}

function formatDate(value) {
  if (!value) return "None";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "None";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric"
  }).format(date);
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

render();
