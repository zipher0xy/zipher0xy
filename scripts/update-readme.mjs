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

const apiUrl = new URL(`/users/${username}/repos`, "https://github.com");
apiUrl.searchParams.set("sort", "pushed");
apiUrl.searchParams.set("per_page", "15");
apiUrl.searchParams.set("type", "owner");

const res = await fetch(apiUrl, { headers });
if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);

const repos = await res.json();
const lines = repos
  .filter((r) => !pinned.has(r.name.toLowerCase()))
  .slice(0, 5)
  .map((r) => `- [${r.name}](${r.html_url}) — ${r.description ?? "No description"}`);

const body =
  lines.length > 0 ? lines.join("\n") : "_No other public repositories yet._";
const readme = await readFile("README.md", "utf8");
const block = `<!-- BOT-START -->\n${body}\n<!-- BOT-END -->`;
const updated = readme.replace(/<!-- BOT-START -->[\s\S]*?<!-- BOT-END -->/, block);

if (updated !== readme) {
  await writeFile("README.md", updated, "utf8");
}
