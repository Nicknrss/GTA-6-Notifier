#!/usr/bin/env python3
"""Central monitor for GTA 6 Notifier. Uses public Atom feeds and PortWatch tracker."""
from __future__ import annotations

import hashlib
import json
import os
import re
import urllib.parse
import concurrent.futures
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
REPOS_DEFAULT = [
    'dazacode/vilauncher',
    'anrq0/SeriesX-Emulator',
    'avatarmanz/VIctory-7900XTX',
    'Belobug/VIctory-Belobug-AMD',
    'brcly/TuxBox',
    'californiaAlmonds/OpenScarlett',
    'Dark3581/AnyBox',
    'DexNom/VIctory',
    'edupode/anyxboxseries',
    'ethan00013/keylime',
    'Freminet/ScarlettX',
    'fxceless/victory-fork',
    'Hylanderry/DedSec',
    'ItsNotRexed/Leonida',
    'jadeowaowa/scarlett-layer',
    'JamesCicada/GTAVI-Recomp',
    'JPTuba9/xlaunch-vi',
    'Kajcsi/G6Recomp',
    'ljm-233/Xbgtasix',
    'LooperSalty/AnyXboxX',
    'luizwidmer/palmetto',
    'Marvisak/VIctory',
    'omonkeyz/xbox-emulator',
    'OnlyMoisties/GTA6-BootTest',
    'OpenCommunityEdition/OpenScarlett',
    'p-portela/SCARAB',
    'ProhorovIlja/NativeX-Runtime',
    'R0Y00/Xbox2Windows',
    'realdody/americas-recomp',
    'rpatty-dev/PercyScarlett',
    'sammwyy/xvalkyrie',
    'SSTGxf/ScarlettCompat',
    'Steinkoloss/port-of-the-americas',
    'stellarr-studio/kelvaroq',
    'ThatRecompDev/five-star-recomp',
    'trustno1-coder/VIctory-NVIDIA',
    'uiliannn/VItoriaBr',
    'xcl-dev/xcl',
    'Zettrox/ztrx',
    'zohaiblazuli/GrandTheftXbox',
]
TRACKER_URL = "https://portwatch-vi.xyz/data/tracker.json"
VIPORTLIVE_URL = "https://viportlive.com/api/launcher"
MANUAL_REPOS = ["readmet3xt-lab/foxhound", "FlaMeCr0Wn/opti-vicity"]
PORTWATCH_HOME = "https://portwatch-vi.xyz/"
USER_AGENT = "GTA-6-Notifier-Central/3.0.0 (+https://github.com/Nicknrss/GTA-6-Notifier)"
MAX_WORKERS = 10
FEED_TIMEOUT_SECONDS = 18


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def load_json(name: str, default: dict) -> dict:
    path = DATA / name
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as f:
        value = json.load(f)
    return value if isinstance(value, dict) else default


def save_json(name: str, value: dict) -> None:
    path = DATA / name
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def fetch(url: str, accept: str = "*/*", timeout: int = FEED_TIMEOUT_SECONDS) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": accept})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()


def repo_from_value(value) -> str | None:
    """Accept only explicit GitHub owner/repository references."""
    if not isinstance(value, str):
        return None
    value = value.strip()
    match = re.search(r"(?:https?://)?(?:www\.)?github\.com/([^/\s]+)/([^/#?\s]+)", value, re.I)
    if match:
        owner, repo = match.group(1), match.group(2).removesuffix(".git")
    elif re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", value):
        owner, repo = value.split("/", 1)
    else:
        return None
    if owner in {"features", "topics", "collections", "orgs", "users", "settings"}:
        return None
    return f"{owner}/{repo}"


def discover_repositories(tracker: dict, existing: list[str]) -> list[str]:
    """Expand the central list using GitHub links explicitly present in PortWatch."""
    repos = {r for r in REPOS_DEFAULT} | set(MANUAL_REPOS)
    for value in existing if isinstance(existing, list) else []:
        repo = repo_from_value(value)
        if repo:
            repos.add(repo)
    if isinstance(tracker, dict):
        for group in ("efforts", "candidates"):
            rows = tracker.get(group)
            if not isinstance(rows, list):
                continue
            for effort in rows:
                if not isinstance(effort, dict) or effort.get("nuked"):
                    continue
                for key in ("github", "githubUrl", "github_url", "repositoryUrl", "repository_url", "repoUrl", "repo_url", "repository", "repo"):
                    candidate = effort.get(key)
                    if isinstance(candidate, dict):
                        owner = candidate.get("owner")
                        if isinstance(owner, dict):
                            owner = owner.get("login") or owner.get("name")
                        name = candidate.get("name") or candidate.get("repo")
                        candidate = f"{owner}/{name}" if owner and name else None
                    repo = repo_from_value(candidate)
                    if repo:
                        repos.add(repo)
                owner = effort.get("githubOwner") or effort.get("github_owner")
                name = effort.get("githubRepo") or effort.get("github_repo")
                if isinstance(owner, str) and isinstance(name, str):
                    repo = repo_from_value(f"{owner}/{name}")
                    if repo:
                        repos.add(repo)
    return sorted(repos, key=str.casefold)


def check_release_feed(repo: str) -> tuple[str, list[dict], str | None]:
    try:
        raw = fetch(f"https://github.com/{repo}/releases.atom", "application/atom+xml, application/xml", FEED_TIMEOUT_SECONDS)
        return repo, parse_atom(raw, repo), None
    except Exception as exc:
        return repo, [], f"{type(exc).__name__}: {exc}"


def discover_github_search_repositories(token: str | None) -> tuple[list[str], list[str]]:
    """Find additional public PC-focused GTA VI projects through GitHub Search."""
    if not token:
        return [], ["GITHUB_TOKEN unavailable; GitHub Search discovery skipped"]
    queries = (
        "GTA6 PC in:name,description",
        '\"Grand Theft Auto VI\" in:name,description',
        "GTA-6 emulator in:name,description",
        "GTA VI port in:name,description",
        "topic:gta6",
    )
    relevant_terms = ("pc", "windows", "emulator", "recomp", "runtime", "launcher",
                      "compat", "port", "directx", "vulkan", "xbox", "playstation", "graphics")
    found: set[str] = set()
    errors: list[str] = []
    for query in queries:
        url = "https://api.github.com/search/repositories?" + urllib.parse.urlencode({
            "q": query, "sort": "updated", "order": "desc", "per_page": 100
        })
        req = urllib.request.Request(url, headers={
            "User-Agent": USER_AGENT, "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {token}", "X-GitHub-Api-Version": "2022-11-28"
        })
        try:
            with urllib.request.urlopen(req, timeout=18) as response:
                payload = json.loads(response.read().decode("utf-8"))
            for item in payload.get("items", []):
                if not isinstance(item, dict) or item.get("archived") or item.get("private"):
                    continue
                full_name = repo_from_value(item.get("full_name"))
                if not full_name:
                    continue
                haystack = " ".join([
                    str(item.get("name") or ""), str(item.get("description") or ""),
                    " ".join(item.get("topics") or [])
                ]).casefold()
                gta_signal = any(term in haystack for term in ("gta6", "gta 6", "gta-6", "gta vi", "grand theft auto vi", "gtavi"))
                pc_signal = any(term in haystack for term in relevant_terms)
                if gta_signal and pc_signal:
                    found.add(full_name)
        except Exception as exc:
            errors.append(f"GitHub Search [{query}]: {type(exc).__name__}: {exc}")
    return sorted(found, key=str.casefold), errors


def parse_atom(raw: bytes, repo: str) -> list[dict]:
    root = ET.fromstring(raw)
    ns = {"a": "http://www.w3.org/2005/Atom"}
    entries = []
    for item in root.findall("a:entry", ns):
        link_el = item.find("a:link", ns)
        entry_id = (item.findtext("a:id", default="", namespaces=ns) or "").strip()
        link = link_el.attrib.get("href", "") if link_el is not None else ""
        title = (item.findtext("a:title", default="Release", namespaces=ns) or "Release").strip()
        published = (item.findtext("a:published", default="", namespaces=ns) or
                     item.findtext("a:updated", default="", namespaces=ns) or "").strip()
        summary = (item.findtext("a:content", default="", namespaces=ns) or
                   item.findtext("a:summary", default="", namespaces=ns) or "").strip()
        if entry_id or link:
            entries.append({
                "id": entry_id or link, "repository": repo, "title": title,
                "published": published, "url": link or f"https://github.com/{repo}/releases",
                "summary": summary,
            })
    return entries


def clamp01(value) -> float:
    try:
        n = float(value)
    except (TypeError, ValueError):
        return 0.0
    return min(1.0, max(0.0, n))


def ladder_value(value) -> float:
    if value is True:
        return 1.0
    if value is False or value is None:
        return 0.0
    return clamp01(value)


def effort_score(effort: dict) -> float:
    # Mirrors the score calculation already present in extension/chromium/background.js.
    gw = effort.get("groundwork") or {}
    groundwork = (
        0.20 * clamp01(gw.get("loader"))
        + 0.28 * clamp01(gw.get("shaders"))
        + 0.32 * clamp01(gw.get("graphics"))
        + 0.20 * clamp01(gw.get("proven"))
    )
    gta = effort.get("gta") or {}
    ticks = {"loads": 10, "boots": 20, "menu": 30, "world": 40, "playable": 50}
    score = 10 * groundwork
    previous = score
    reached = "groundwork"
    for key in ("loads", "boots", "menu", "world", "playable"):
        value = ladder_value(gta.get(key))
        if value >= 1:
            score = ticks[key]
            previous = score
            reached = key
            continue
        if value > 0:
            score = max(score, previous + value * (ticks[key] - previous))
        break
    if reached == "playable":
        stability_map = {
            "unknown": 0, "constant": 0, "often": 0.25,
            "sometimes": 0.55, "rarely": 0.8, "stable": 1,
        }
        stability_raw = gta.get("stability", "unknown")
        stability = clamp01(stability_raw) if isinstance(stability_raw, (int, float)) else stability_map.get(stability_raw, 0)
        quality = (
            0.35 * clamp01(gta.get("story"))
            + 0.25 * clamp01(gta.get("render"))
            + 0.20 * clamp01((float(gta.get("fps") or 0)) / 30)
            + 0.20 * stability
        )
        score = 50 + quality * 50
    manual = effort.get("manualScore")
    if isinstance(manual, (int, float)):
        score = min(100, max(0, manual))
    return round(score, 1)


def get_ranking(tracker: dict) -> list[dict]:
    efforts = tracker.get("efforts") if isinstance(tracker.get("efforts"), list) else []
    rows = []
    for e in efforts:
        if str(e.get("tier", "")).lower() != "tracked" or e.get("nuked"):
            continue
        name = e.get("name") or e.get("title") or e.get("owner") or e.get("slug") or e.get("repo") or e.get("repository") or "Projeto sem nome"
        identity = str(e.get("id") or e.get("repo") or e.get("slug") or e.get("repository") or name)
        rows.append({"id": identity, "name": name, "score": effort_score(e), "stars": int((e.get("stats") or {}).get("stars") or 0)})
    rows.sort(key=lambda x: (-x["score"], -x["stars"], x["name"].casefold()))
    return [{"id": x["id"], "name": x["name"], "score": x["score"], "position": i + 1} for i, x in enumerate(rows)]


def latest_progress(ranking: list[dict]) -> tuple[float | None, str | None]:
    """Use the latest PortWatch checkpoint: the current top tracked score."""
    if not ranking:
        return None, None
    leader = ranking[0]
    return round(float(leader["score"]), 1), str(leader.get("name") or "")


HISTORICAL_MILESTONES = [
    ("AvatarManz", 81.8),
    ("Doomsday", 82.1),
    ("DarkWorldHM", 84.8),
    ("NotchNose", 87.1),
    ("CGBJ", 89.6),
    ("BelloBug", 91.3),
]


def seed_progress_history(progress: dict) -> None:
    """Keep chart milestones separate from live measurements and never invent dates."""
    checkpoints = [
        {"timestamp": None, "label": name, "value": value,
         "method": "user-provided-historical-checkpoint", "sequence": index}
        for index, (name, value) in enumerate(HISTORICAL_MILESTONES, start=1)
    ]
    progress["chartHistory"] = checkpoints
    progress["chartHistoryDescription"] = "Marcos históricos fornecidos pelo usuário; separados das medições dinâmicas."
    if not progress.get("history"):
        progress["history"] = list(checkpoints)
    if progress.get("currentProgress") is None:
        progress["currentProgress"] = HISTORICAL_MILESTONES[-1][1]
    progress["highestRecorded"] = max(float(progress.get("highestRecorded") or 0), 91.3)
    progress["calculation"] = "Última pontuação registrada no ranking PortWatch; não é média."


def stable_id(source: str, external_id: str) -> str:
    return hashlib.sha256(f"{source}:{external_id}".encode("utf-8")).hexdigest()[:24]


def make_event(source: str, category: str, title: str, message: str, url: str, external_id: str, timestamp: str) -> dict:
    return {
        "id": stable_id(source, external_id),
        "timestamp": timestamp,
        "source": source,
        "category": category,
        "title": title,
        "message": message,
        "url": url,
        "externalId": external_id,
        "notify": True,
    }



def classify_repository_local(repo: str, releases: list[dict]) -> dict:
    """Classify using only repository names and release metadata already stored locally.

    This function performs no HTTP requests and does not call the GitHub API.
    """
    name = repo.casefold().replace("_", "-")
    related = [r for r in releases if str(r.get("repository", "")).casefold() == repo.casefold()]
    local_text = " ".join([repo] + [str(r.get("title", "")) + " " + str(r.get("summary", "")) for r in related]).casefold()

    # Xbox emulators / general-purpose Xbox compatibility runtimes. These are
    # intentionally separated from GTA VI ports and from GPU-vendor filters.
    xbox_emulator_evidence = {
        "zortos293/xsemu": "Release notes describe XSEmu Core as an emulator that runs Xbox Series games on Windows, with a game library and selectable runners.",
        "rpatty-dev/percyscarlett": "Release notes document a retail Xbox Series title (Minecraft) running in the emulator, beyond GTA VI.",
        "voidopcode/vilocity": "Release notes explicitly list compatibility for other Xbox Series X|S GDK titles.",
        "igvcc/luacias": "Release notes describe a compatibility research layer for executing Xbox Series X Scarlett binaries on PC hardware.",
        "opencommunityedition/openscarlett": "Project README describes a general-purpose Xbox Series X|S compatibility layer for Windows and Linux; it explicitly distinguishes itself from a traditional emulator.",
        "freminet/scarlettx": "Project README describes a general-purpose Xbox Series X|S high-level emulator and compatibility layer.",
        "omonkeyz/xbox-emulator": "Repository identity and public project description identify Xbox Series X|S emulation on PC; no locally cached release details were available, so this is a provisional name/description classification.",
        "anrq0/seriesx-emulator": "Repository name explicitly identifies a Series X emulator; no locally cached release details were available, so this is a provisional name-only classification.",
    }
    xbox_evidence = xbox_emulator_evidence.get(repo.casefold())
    if xbox_evidence:
        return {"repository": repo, "category": "xbox_emulator",
                "evidence": [{"type": "general-xbox-emulation", "description": xbox_evidence,
                              "source": "locally-cached-release-metadata"}],
                "checkedAt": utc_now(), "method": "local-metadata-reviewed"}
    nvidia_terms = ("nvidia", "geforce", "cuda", "nvapi", "nvngx", "dlss", "streamline", "reflex", "optix", "rtx")
    amd_terms = ("amd", "radeon", "rocm", "hip-sdk", "fidelityfx", "fsr", "afmf", "7900xtx", "7800xt", "6800xt")
    nv = sorted({term for term in nvidia_terms if re.search(r"(?<![a-z0-9])" + re.escape(term) + r"(?![a-z0-9])", local_text)})
    if re.search(r"(?<![a-z0-9])rtx\d{3,4}(?![a-z0-9])", local_text): nv.append("rtx-model")
    am = sorted({term for term in amd_terms if re.search(r"(?<![a-z0-9])" + re.escape(term) + r"(?![a-z0-9])", local_text)})
    # FSR alone is not treated as AMD-only; it can be used across vendors.
    strong_amd = [term for term in am if term != "fsr"]
    if nv and strong_amd:
        category = "both"
    elif nv:
        category = "nvidia"
    elif strong_amd:
        category = "amd"
    else:
        category = "unclassified"
    evidence = []
    if nv: evidence.append({"vendor": "nvidia", "signals": nv[:8], "source": "local-repository-and-release-metadata"})
    if strong_amd: evidence.append({"vendor": "amd", "signals": strong_amd[:8], "source": "local-repository-and-release-metadata"})
    return {"repository": repo, "category": category, "evidence": evidence,
            "checkedAt": utc_now(), "method": "local-metadata-only"}


def refresh_repository_categories(repositories: list[str], releases: list[dict]) -> dict:
    """Build vendor categories from locally cached repository/release data only."""
    rows = {repo: classify_repository_local(repo, releases) for repo in repositories}
    # Preserve manually reviewed project-purpose metadata across monitor runs.
    previous = load_json("repository-categories.json", {})
    previous_rows = previous.get("repositories", {}) if isinstance(previous, dict) else {}
    for repo, row in rows.items():
        old = previous_rows.get(repo, {}) if isinstance(previous_rows, dict) else {}
        for key in ("projectType", "projectTypeLabel", "projectSubType", "projectTypeEvidence"):
            if old.get(key) is not None:
                row[key] = old[key]
    # opti-vicity is a general Xbox compatibility runtime, not a GPU vendor project.
    if "FlaMeCr0Wn/opti-vicity" in rows:
        rows["FlaMeCr0Wn/opti-vicity"].update({
            "category": "unclassified",
            "projectType": "xbox_general",
            "projectTypeLabel": "XBOX GERAL",
            "projectTypeEvidence": "Portable Windows runtime / Xbox Series compatibility layer associated with VIctory."
        })
    payload = {"schemaVersion": 3, "lastUpdated": utc_now(),
               "categories": {"all": "Todos", "both": "Ambas", "nvidia": "NVIDIA", "amd": "AMD", "unclassified": "Não classificados", "xbox_general": "XBOX GERAL"},
               "classification": {"method": "local-metadata-only", "usesExternalApi": False,
                                  "note": "GPU vendor category and project purpose are separate dimensions. Manually reviewed project-purpose metadata is preserved by each monitor run."},
               "repositories": {r: rows[r] for r in sorted(repositories, key=str.casefold)}}
    save_json("repository-categories.json", payload)
    return payload

def main() -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    started_at = utc_now()
    now = started_at
    history = load_json("history.json", {"schemaVersion": 1, "lastUpdated": None, "events": []})
    gh = load_json("github-releases.json", {"schemaVersion": 1, "lastUpdated": None, "repositories": REPOS_DEFAULT, "releases": []})
    progress = load_json("portwatch-progress.json", {"schemaVersion": 1, "lastUpdated": None, "currentProgress": None, "highestRecorded": None, "history": []})
    leaderboard = load_json("portwatch-leaderboard.json", {"schemaVersion": 1, "lastUpdated": None, "entries": [], "history": []})

    history.setdefault("events", [])
    gh.setdefault("releases", [])
    gh.setdefault("repositories", REPOS_DEFAULT)
    progress.setdefault("history", [])
    leaderboard.setdefault("entries", [])
    leaderboard.setdefault("history", [])

    # Fetch PortWatch and the VILauncher library; only active rows with an explicit GitHub repo are imported.
    tracker = None
    vilibrary = None
    tracker_error = None
    try:
        tracker = json.loads(fetch(TRACKER_URL, "application/json", 20).decode("utf-8"))
    except Exception as exc:
        tracker_error = f"{type(exc).__name__}: {exc}"
        print(f"PortWatch tracker fetch error: {tracker_error}")

    vilibrary_error = None
    try:
        vilibrary = json.loads(fetch(VIPORTLIVE_URL, "application/json", 20).decode("utf-8"))
    except Exception as exc:
        vilibrary_error = f"{type(exc).__name__}: {exc}"
        print(f"VIPortLive library fetch error: {vilibrary_error}")

    # Discover from both community sources; nuked and repo-less entries are excluded.
    portwatch_repos = discover_repositories(tracker or {}, gh["repositories"])
    vilauncher_repos = discover_repositories(vilibrary or {}, gh["repositories"])
    search_repos, search_errors = discover_github_search_repositories(os.environ.get("GITHUB_TOKEN"))
    gh["repositories"] = sorted(set(portwatch_repos) | set(vilauncher_repos) | set(search_repos) | set(MANUAL_REPOS), key=str.casefold)
    categories = refresh_repository_categories(gh["repositories"], gh.get("releases", []))
    gh["discovery"] = {"lastUpdated": now, "portwatchRepositories": len(portwatch_repos),
                       "vilauncherLibraryRepositories": len(vilauncher_repos),
                       "vilauncherLibraryError": vilibrary_error,
                       "githubSearchRepositories": len(search_repos), "githubSearchErrors": search_errors}
    for message in search_errors:
        print(message)
    repo_status = gh.get("repositoryStatus") if isinstance(gh.get("repositoryStatus"), dict) else {}
    known_release_ids = {str(r.get("id")) for r in gh["releases"] if isinstance(r, dict) and r.get("id")}
    def canonical_release_url(value):
        value = str(value or "").strip().split("?", 1)[0].rstrip("/")
        value = value.replace("http://github.com/", "https://github.com/")
        return value.casefold()
    known_release_urls = {canonical_release_url(r.get("url")) for r in gh["releases"]
                          if isinstance(r, dict) and r.get("url")}
    baseline_repositories = set(gh.get("baselineRepositories", []))
    new_events: list[dict] = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        futures = [pool.submit(check_release_feed, repo) for repo in gh["repositories"]]
        for future in concurrent.futures.as_completed(futures):
            repo, entries, error = future.result()
            if error:
                previous = repo_status.get(repo, {})
                repo_status[repo] = {**previous, "ok": False, "error": error, "lastError": now}
                print(f"GitHub feed error [{repo}]: {error}")
                continue
            latest = entries[0] if entries else None
            repo_had_baseline = repo in baseline_repositories
            repo_status[repo] = {"ok": True, "error": None, "lastSuccess": now,
                                 "entries": len(entries),
                                 "lastRelease": ({"title": latest.get("title"), "published": latest.get("published"), "url": latest.get("url")} if latest else None)}
            # Compare every entry exposed by the Atom feed, not just its newest item.
            for release in entries:
                release_url = canonical_release_url(release.get("url"))
                already_known = release["id"] in known_release_ids or (release_url and release_url in known_release_urls)
                if already_known:
                    continue
                if repo_had_baseline:
                    event = make_event(
                        "github", "githubRelease", f"Novo Release: {repo}",
                        f"{release['title']} — {repo}", release["url"], release["id"],
                        release.get("published") or now
                    )
                    event["detectedAt"] = now
                    new_events.append(event)
                gh["releases"].append(release)
                known_release_ids.add(release["id"])
                if release_url:
                    known_release_urls.add(release_url)
            # First successful check for a newly discovered repo is a silent baseline.
            baseline_repositories.add(repo)

    gh["baselineRepositories"] = sorted(baseline_repositories, key=str.casefold)
    gh["repositoryStatus"] = repo_status
    gh["baselineComplete"] = True
    gh["lastUpdated"] = now

    # PortWatch: only tracked, non-nuked efforts. First read silently establishes baseline.
    try:
        if tracker is None:
            raise RuntimeError(tracker_error or "PortWatch tracker unavailable")
        current = get_ranking(tracker)
        previous = leaderboard["entries"]
        pw_baseline = bool(leaderboard.get("baselineComplete"))
        if pw_baseline:
            old_by_id = {str(x.get("id")): x for x in previous}
            new_by_id = {str(x.get("id")): x for x in current}
            changes = []
            for row in current:
                old = old_by_id.get(str(row["id"]))
                if old is None:
                    changes.append(f"Entrou no ranking: {row['name']} ({row['score']:.1f}%)")
                elif float(old.get("score", 0)) != row["score"]:
                    changes.append(f"{row['name']}: {float(old.get('score', 0)):.1f}% → {row['score']:.1f}%")
                old_pos = old.get("position") if old else None
                if old_pos and old_pos != row["position"]:
                    changes.append(f"{row['name']}: posição {old_pos} → {row['position']}")
            for old in previous:
                if str(old.get("id")) not in new_by_id:
                    changes.append(f"Saiu do ranking: {old.get('name', 'Projeto')}")
            old_leader = previous[0] if previous else None
            new_leader = current[0] if current else None
            if old_leader and new_leader and old_leader.get("id") != new_leader.get("id"):
                changes.insert(0, f"Novo líder: {new_leader['name']} (antes: {old_leader.get('name', '—')})")
            if changes:
                external = hashlib.sha256(json.dumps(current, sort_keys=True).encode()).hexdigest()
                new_events.append(make_event(
                    "portwatch", "portRanking", "Atualização do ranking PortWatch VI",
                    "\n".join(changes[:30]), PORTWATCH_HOME, external, now
                ))
        # Keep a useful historical series: record a snapshot only when the
        # ranking or one of its scores/positions actually changes.
        if current != previous:
            leaderboard["history"].append({"timestamp": now, "entries": current})
        leaderboard["entries"] = current
        leaderboard["baselineComplete"] = True
        leaderboard["lastUpdated"] = now

        # The current value follows the latest PortWatch ranking checkpoint,
        # not an arithmetic mean. Historical user-supplied milestones are seeded once.
        seed_progress_history(progress)
        new_value, latest_label = latest_progress(current)
        old_value = progress.get("currentProgress")
        if new_value is not None:
            if old_value is None or float(old_value) != new_value:
                progress["history"].append({
                    "timestamp": now, "label": latest_label, "value": new_value,
                    "method": "latest-portwatch-ranking-checkpoint"
                })
                if pw_baseline and old_value is not None:
                    external = f"latest-portwatch:{float(old_value):.1f}:{new_value:.1f}:{latest_label}"
                    new_events.append(make_event(
                        "portwatch", "portGeneral", "Novo progresso PortWatch VI",
                        f"Último registro ({latest_label}): {float(old_value):.1f}% → {new_value:.1f}%",
                        PORTWATCH_HOME, external, now
                    ))
            progress["currentProgress"] = new_value
            progress["latestCheckpoint"] = latest_label
            prior_high = progress.get("highestRecorded")
            progress["highestRecorded"] = new_value if prior_high is None else max(float(prior_high), new_value)
            progress["calculation"] = "Última pontuação registrada no ranking PortWatch; não é média."
        progress["lastUpdated"] = now
    except Exception as exc:
        print(f"PortWatch tracker error: {exc}")

    # Merge by stable event ID so retries and overlapping runs never duplicate history.
    existing_ids = {e.get("id") for e in history["events"] if isinstance(e, dict)}
    appended = []
    for event in new_events:
        if event["id"] not in existing_ids:
            history["events"].append(event)
            existing_ids.add(event["id"])
            appended.append(event)

    # Keep the central release catalogue deterministic and deduplicated.
    gh["releases"] = sorted(gh["releases"], key=lambda r: (str(r.get("published") or ""), str(r.get("repository") or "")), reverse=True)
    # Preserve the complete central history; no arbitrary 300-event truncation.
    history["lastUpdated"] = now
    # Publish a single freshness/version marker alongside the shared snapshots.
    # Clients use this marker to verify that Desktop, Extension and PWA consumed
    # the same central generation rather than relying on their local polling time.
    completed_at = utc_now()
    status = {
        "schemaVersion": 1,
        "dataVersion": completed_at,
        "monitorStartedAt": started_at,
        "monitorCompletedAt": completed_at,
        "repositories": len(gh.get("repositories", [])),
        "releases": len(gh.get("releases", [])),
        "historyEvents": len(history.get("events", [])),
        "githubLastUpdated": gh.get("lastUpdated"),
        "historyLastUpdated": history.get("lastUpdated"),
        "portwatchLastUpdated": leaderboard.get("lastUpdated"),
        "sources": {
            "github": {"ok": any(x.get("ok") for x in repo_status.values() if isinstance(x, dict)), "checked": len(repo_status)},
            "portwatch": {"ok": tracker is not None, "error": tracker_error},
            "vilauncherLibrary": {"ok": vilibrary is not None, "error": vilibrary_error}
        }
    }
    save_json("history.json", history)
    save_json("github-releases.json", gh)
    save_json("portwatch-progress.json", progress)
    save_json("portwatch-leaderboard.json", leaderboard)
    save_json("status.json", status)

    print(f"Completed at {now}: {len(appended)} new event(s), {len(gh['repositories'])} GitHub feeds configured; {sum(1 for x in repo_status.values() if x.get('ok'))} successful feed(s).")


if __name__ == "__main__":
    main()
