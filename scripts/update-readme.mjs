import { readFile, writeFile } from "node:fs/promises";

const username = process.env.GITHUB_REPOSITORY_OWNER || "zipher0xy";
const pinned = new Set([
  username.toLowerCase(),
  "node-jwt-rest-api",
  "telegram-admin-bot",
  "books-scraper-google-sheets",
  "site2md",
]);

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "profile-readme-bot",
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

const apiHost = ["api", "github", "com"].join(".");
const url = `https://${apiHost}/users/${username}/repos?sort=pushed&per_page=15&type=owner`;
const res = await fetch(url, { headers });
if (!res.ok) {
  throw new Error(`GitHub API error ${res.status}: ${await res.text()}`);
}

const repos = await res.json();
console.log(`Fetched ${repos.length} public repos for ${username}`);

const lines = repos
  .filter((r) => !pinned.has(r.name.toLowerCase()))
  .slice(0, 5)
  .map((r) => `- [${r.name}](${r.html_url}) — ${r.description ?? "No description"}`);

const stamp = `_Last checked: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC_`;
const body =
  lines.length > 0
    ? `${lines.join("\n")}\n\n${stamp}`
    : `_No other public repositories yet._\n\n${stamp}`;

const readme = await readFile("README.md", "utf8");
const markerPattern = /<!-- BOT-START -->[\s\S]*?<!-- BOT-END -->/;
if (!markerPattern.test(readme)) {
  throw new Error("Missing <!-- BOT-START --> or <!-- BOT-END --> in README.md");
}

const updated = readme.replace(
  markerPattern,
  `<!-- BOT-START -->\n${body}\n<!-- BOT-END -->`
);
await writeFile("README.md", updated, "utf8");
console.log("Updated README.md");
