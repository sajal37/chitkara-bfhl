const dotenv = require("dotenv");

dotenv.config();

async function main() {
  const key = process.env.GEMINI_API_KEY;

  if (!key || key.trim().length === 0) {
    console.log("Missing GEMINI_API_KEY in .env");
    return;
  }

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models?key=" + key;

  const res = await fetch(url);
  const text = await res.text();

  if (!res.ok) {
    console.log("HTTP " + res.status);
    console.log(text);
    return;
  }

  const json = JSON.parse(text);
  const models = json.models || [];

  for (let i = 0; i < models.length; i++) {
    const m = models[i];
    const methods = m.supportedGenerationMethods || [];

    let ok = false;
    for (let j = 0; j < methods.length; j++) {
      if (methods[j] === "generateContent") ok = true;
    }

    if (ok) {
      console.log(m.name);
    }
  }
}

main();
