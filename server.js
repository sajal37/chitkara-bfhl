const express = require("express");
const dotenv = require("dotenv");
const Groq = require("groq-sdk");

dotenv.config();

const app = express();
app.use(express.json());

const officialEmail = process.env.OFFICIAL_EMAIL || "";
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function isSafeIntegerNumber(x) {
  return typeof x === "number" && Number.isInteger(x) && Number.isFinite(x);
}

function validateNumberArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return false;

  for (let i = 0; i < arr.length; i++) {
    if (!isSafeIntegerNumber(arr[i])) return false;
    if (arr[i] <= 0) return false;
  }
  return true;
}

function fibonacciSeries(n) {
  const out = [];
  if (n <= 0) return out;

  let a = 0;
  let b = 1;

  for (let i = 0; i < n; i++) {
    out.push(a);
    const next = a + b;
    a = b;
    b = next;
  }
  return out;
}

function isPrime(num) {
  if (!isSafeIntegerNumber(num)) return false;
  if (num <= 1) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;

  for (let d = 3; d * d <= num; d += 2) {
    if (num % d === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  let x = a;
  let y = b;

  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function lcmTwo(a, b) {
  return (a / gcd(a, b)) * b;
}

function lcmArray(arr) {
  let ans = arr[0];
  for (let i = 1; i < arr.length; i++) {
    ans = lcmTwo(ans, arr[i]);
  }
  return ans;
}

function hcfArray(arr) {
  let ans = arr[0];
  for (let i = 1; i < arr.length; i++) {
    ans = gcd(ans, arr[i]);
  }
  return ans;
}

app.get("/health", function (req, res) {
  return res.status(200).json({
    is_success: true,
    official_email: officialEmail,
  });
});

app.post("/bfhl", async function (req, res) {
  try {
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        is_success: false,
        official_email: officialEmail,
        data: null,
      });
    }

    const keys = Object.keys(body);
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: officialEmail,
        data: null,
      });
    }

    const key = keys[0];
    const value = body[key];

    if (key === "fibonacci") {
      if (!isSafeIntegerNumber(value) || value < 0) {
        return res.status(400).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      return res.status(200).json({
        is_success: true,
        official_email: officialEmail,
        data: fibonacciSeries(value),
      });
    }

    if (key === "prime") {
      if (!Array.isArray(value)) {
        return res.status(400).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      const primes = [];
      for (let i = 0; i < value.length; i++) {
        if (!isSafeIntegerNumber(value[i])) {
          return res.status(400).json({
            is_success: false,
            official_email: officialEmail,
            data: null,
          });
        }
        if (isPrime(value[i])) primes.push(value[i]);
      }

      return res.status(200).json({
        is_success: true,
        official_email: officialEmail,
        data: primes,
      });
    }

    if (key === "lcm") {
      if (!validateNumberArray(value)) {
        return res.status(400).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      return res.status(200).json({
        is_success: true,
        official_email: officialEmail,
        data: lcmArray(value),
      });
    }

    if (key === "hcf") {
      if (!validateNumberArray(value)) {
        return res.status(400).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      return res.status(200).json({
        is_success: true,
        official_email: officialEmail,
        data: hcfArray(value),
      });
    }

    if (key === "AI") {
      if (typeof value !== "string" || value.trim().length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      if (
        !process.env.GROQ_API_KEY ||
        process.env.GROQ_API_KEY.trim().length === 0
      ) {
        return res.status(500).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      let text = "";

      try {
        const completion = await groq.chat.completions.create({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "user",
              content: "Answer in ONE WORD only. No explanation.\n\n" + value,
            },
          ],
          temperature: 0,
          max_tokens: 10,
        });

        const msg =
          completion &&
          completion.choices &&
          completion.choices[0] &&
          completion.choices[0].message &&
          completion.choices[0].message.content
            ? completion.choices[0].message.content
            : "";

        text = (msg || "").trim();
      } catch (e) {
        return res.status(502).json({
          is_success: false,
          official_email: officialEmail,
          data: null,
        });
      }

      const first = text.trim().split(/\s+/)[0];
      const oneWord = first.replace(/[^a-zA-Z0-9_-]/g, "");

      return res.status(200).json({
        is_success: true,
        official_email: officialEmail,
        data: oneWord,
      });
    }

    return res.status(400).json({
      is_success: false,
      official_email: officialEmail,
      data: null,
    });
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      is_success: false,
      official_email: officialEmail,
      data: null,
    });
  }
});

app.use(function (req, res) {
  return res.status(404).json({
    is_success: false,
    official_email: officialEmail,
    data: null,
  });
});

app.listen(process.env.PORT || 3000, function () {
  console.log("Server running on port " + (process.env.PORT || 3000));
});
