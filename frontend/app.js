const apiStatus = document.getElementById("apiStatus");
const rateLimit = document.getElementById("rateLimit");

const trendForm = document.getElementById("trendForm");
const userForm = document.getElementById("userForm");
const repoForm = document.getElementById("repoForm");
const searchForm = document.getElementById("searchForm");

const formButtons = document.querySelectorAll("form button");

const trendResult = document.getElementById("trendResult");
const userResult = document.getElementById("userResult");
const repoResult = document.getElementById("repoResult");
const searchResult = document.getElementById("searchResult");

const setStatus = (text, isError = false) => {
  apiStatus.textContent = text;
  apiStatus.className = isError ? "error" : "";
};

const setFormBusy = (isBusy) => {
  formButtons.forEach((button) => {
    if (isBusy) {
      if (!button.dataset.label) {
        button.dataset.label = button.textContent;
      }
      button.textContent = "Loading...";
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
    } else {
      const label = button.dataset.label || "Submit";
      button.textContent = label;
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
};

const setBusy = (target, isBusy) => {
  target.setAttribute("aria-busy", String(isBusy));
};

const renderLoading = (target, message) => {
  setBusy(target, true);
  target.innerHTML = `<p class="status">${message}</p>`;
};

const renderError = (target, message) => {
  setBusy(target, false);
  target.innerHTML = `<p class="status error">${message}</p>`;
};

const renderEmpty = (target, message) => {
  setBusy(target, false);
  target.innerHTML = `<p class="status">${message}</p>`;
};

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const detail = payload.detail || "Something went wrong";
    throw new Error(detail);
  }
  return response.json();
};

const renderUser = (profile, repos) => {
  const repoCards = repos
    .slice(0, 12)
    .map(
      (repo) => `
        <div class="card">
          <h3>${repo.name}</h3>
          <p>${repo.description || "No description"}</p>
          <div class="chips">
            <span class="chip">Stars: ${repo.stargazers_count ?? 0}</span>
            <span class="chip">Forks: ${repo.forks_count ?? 0}</span>
            <span class="chip">${repo.language || "Unknown"}</span>
          </div>
          <a href="${repo.html_url}" target="_blank">View repo</a>
        </div>
      `
    )
    .join("");

  userResult.innerHTML = `
    <div class="card">
      <h3>${profile.name || profile.login}</h3>
      <p>${profile.bio || "No bio provided."}</p>
      <div class="chips">
        <span class="chip">Followers: ${profile.followers ?? 0}</span>
        <span class="chip">Following: ${profile.following ?? 0}</span>
        <span class="chip">Public repos: ${profile.public_repos ?? 0}</span>
        <span class="chip">${profile.location || "Location unknown"}</span>
      </div>
      <a href="${profile.html_url}" target="_blank">View profile</a>
    </div>
    <div class="grid">
      ${repoCards || "<p class='status'>No repositories found.</p>"}
    </div>
  `;
  setBusy(userResult, false);
};

const renderRepo = (repo, issues, pulls, languages) => {
  const languageChips = Object.entries(languages || {})
    .map(([name, bytes]) => `<span class="chip">${name}: ${bytes}</span>`)
    .join("");

  const issueItems = (issues || [])
    .slice(0, 8)
    .map(
      (issue) => `
      <a href="${issue.html_url}" target="_blank">${issue.title}</a>
    `
    )
    .join("");

  const pullItems = (pulls || [])
    .slice(0, 8)
    .map(
      (pull) => `
      <a href="${pull.html_url}" target="_blank">${pull.title}</a>
    `
    )
    .join("");

  repoResult.innerHTML = `
    <div class="card">
      <h3>${repo.full_name}</h3>
      <p>${repo.description || "No description"}</p>
      <div class="chips">
        <span class="chip">Stars: ${repo.stargazers_count ?? 0}</span>
        <span class="chip">Forks: ${repo.forks_count ?? 0}</span>
        <span class="chip">Watchers: ${repo.watchers_count ?? 0}</span>
        <span class="chip">Open issues: ${repo.open_issues_count ?? 0}</span>
      </div>
      <a href="${repo.html_url}" target="_blank">View repo</a>
    </div>
    <div class="card">
      <h3>Languages</h3>
      <div class="chips">${languageChips || "No language data."}</div>
    </div>
    <div class="card">
      <h3>Open Issues</h3>
      <div class="stack">${issueItems || "No open issues."}</div>
    </div>
    <div class="card">
      <h3>Open Pull Requests</h3>
      <div class="stack">${pullItems || "No open pull requests."}</div>
    </div>
  `;
  setBusy(repoResult, false);
};

const renderSearch = (result, type) => {
  const items = result.items || [];
  if (items.length === 0) {
    renderEmpty(searchResult, "No results found.");
    return;
  }
  const cards = items
    .slice(0, 12)
    .map((item) => {
      const title = type === "users" ? item.login : item.full_name;
      const description = item.description || item.type || "No description";
      const link = item.html_url;
      return `
        <div class="card">
          <h3>${title}</h3>
          <p>${description}</p>
          <a href="${link}" target="_blank">View on GitHub</a>
        </div>
      `;
    })
    .join("");
  searchResult.innerHTML = cards;
  setBusy(searchResult, false);
};

const renderTrending = (result) => {
  const items = result.items || [];
  if (items.length === 0) {
    renderEmpty(trendResult, "No trending repositories found.");
    return;
  }
  const cards = items
    .map(
      (repo) => `
        <div class="card">
          <h3>${repo.full_name}</h3>
          <p>${repo.description || "No description"}</p>
          <div class="chips">
            <span class="chip">Stars: ${repo.stargazers_count ?? 0}</span>
            <span class="chip">Forks: ${repo.forks_count ?? 0}</span>
            <span class="chip">${repo.language || "Unknown"}</span>
          </div>
          <a href="${repo.html_url}" target="_blank">View repo</a>
        </div>
      `
    )
    .join("");
  trendResult.innerHTML = cards;
  setBusy(trendResult, false);
};

const refreshRateLimit = async () => {
  try {
    const data = await fetchJson("/api/rate_limit");
    const remaining = data.rate?.remaining ?? "?";
    const limit = data.rate?.limit ?? "?";
    rateLimit.textContent = `${remaining} / ${limit}`;
  } catch (error) {
    rateLimit.textContent = "Unavailable";
  }
};

const loadTrending = async (days = 7, count = 20) => {
  renderLoading(trendResult, "Loading trending repositories...");
  setStatus("Loading trending...");
  setFormBusy(true);
  try {
    const data = await fetchJson(`/api/trending?days=${days}&per_page=${count}`);
    renderTrending(data);
    setStatus("Trending loaded");
    refreshRateLimit();
  } catch (error) {
    renderError(trendResult, error.message);
    setStatus("Error loading trending", true);
  } finally {
    setFormBusy(false);
  }
};

trendForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(trendForm);
  const days = Number(formData.get("days")) || 7;
  const count = Number(formData.get("count")) || 20;
  loadTrending(days, count);
});

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(userForm);
  const username = formData.get("username").trim();
  if (!username) return;
  renderLoading(userResult, "Loading user profile...");
  setStatus("Fetching user...");
  setFormBusy(true);
  try {
    const [profile, repos] = await Promise.all([
      fetchJson(`/api/user/${username}`),
      fetchJson(`/api/user/${username}/repos`),
    ]);
    renderUser(profile, repos);
    setStatus("User loaded");
    refreshRateLimit();
  } catch (error) {
    renderError(userResult, error.message);
    setStatus("Error fetching user", true);
  } finally {
    setFormBusy(false);
  }
});

repoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(repoForm);
  const owner = formData.get("owner").trim();
  const repo = formData.get("repo").trim();
  if (!owner || !repo) return;
  renderLoading(repoResult, "Loading repository...");
  setStatus("Fetching repo...");
  setFormBusy(true);
  try {
    const [repoData, issues, pulls, languages] = await Promise.all([
      fetchJson(`/api/repo/${owner}/${repo}`),
      fetchJson(`/api/repo/${owner}/${repo}/issues`),
      fetchJson(`/api/repo/${owner}/${repo}/pulls`),
      fetchJson(`/api/repo/${owner}/${repo}/languages`),
    ]);
    renderRepo(repoData, issues, pulls, languages);
    setStatus("Repo loaded");
    refreshRateLimit();
  } catch (error) {
    renderError(repoResult, error.message);
    setStatus("Error fetching repo", true);
  } finally {
    setFormBusy(false);
  }
});

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(searchForm);
  const query = formData.get("query").trim();
  const type = formData.get("type");
  if (!query) return;
  renderLoading(searchResult, "Searching...");
  setStatus("Searching...");
  setFormBusy(true);
  try {
    const data = await fetchJson(`/api/search/${type}?q=${encodeURIComponent(query)}`);
    renderSearch(data, type);
    setStatus("Search complete");
    refreshRateLimit();
  } catch (error) {
    renderError(searchResult, error.message);
    setStatus("Error searching", true);
  } finally {
    setFormBusy(false);
  }
});

refreshRateLimit();
loadTrending();
