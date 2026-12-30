# Agent-skills quarantine and SkillSpector audit

**Date:** 2026-12-29
**Scanner:** NVIDIA SkillSpector v2.14.0 (`C:\Users\dwada\.local\bin\skillspector.exe`, installed with `uv tool install` from https://github.com/NVIDIA/SkillSpector)
**Command per repo:** `skillspector scan <quarantine-dir> --no-llm --format json`
**Reports:** `audit/skillspector/<owner>__<repo>.json` (scanner output, with the original `.meta.txt` exit/time/size stamps). Six of the sixteen JSON files begin with one `WARNING ... OSV.dev API request failed` log line before the JSON document; the two `audit/*.py` readers skip to the first `{`. Fourteen scans exited with code 1 (findings present) even though the JSON records `execution_successful: true`; `CloudAI-X`, `drkhaled` and `joris-db` exited 0.

## Ground rules used

1. Every candidate skill repository was cloned with `git clone --depth 1` into `alder-residence-3d/skills-quarantine/<owner>__<repo>/`.
2. Nothing in `skills-quarantine/` was installed, imported, sourced, executed, or copied into `src/`, `tools/`, `package.json` or any config. The scanner is only given the folder path; it reads files.
3. A repo is only allowed to influence the build after its SkillSpector report exists and has been reviewed. **No quarantined repo was used for implementation.** They were read as reference material at most, after scanning.
4. SkillSpector's `--no-llm` mode is static pattern matching. It is deliberately noisy about documentation, vendored libraries and CI scripts. The semantic notes below are a manual read of the findings and files, not an automatic "safe" label.

## Requested repositories (6)

| Repository | Stars | Quarantined? | Score / severity / recommendation | Issues | Coverage | Semantic read | Verdict |
|---|---|---|---|---|---|---|---|
| `paulodinis/floorplan-to-3d-house` | — | yes | 100 / CRITICAL / DO_NOT_INSTALL | 54 | 82.7% | 4 HIGH YARA hits are base64-like data inside vendored web/model JSON (e.g. `.../scripts/web/models/throw_pillows_01.glb.json`), not a payload. All 17 Memory Poisoning findings are false positives too: 10 HIGH "delete context" matches are ordinary JavaScript in vendored `scripts/web/three/build/three.webgpu.js`, and 7 MEDIUM "context window stuffing" matches are in model `.glb.json` files. The doc phrases ("without asking", "no approval") are filed under Excessive Agency (4). It expects Blender and an LLM-driven pipeline. | Not used. Not installed. Blender-based approach conflicts with the brief. |
| `drkhaledalrefay-coder/floorplan-to-3d-home` | — | yes | 49 / MEDIUM / CAUTION | 6 | 100% | Full scan complete. The six findings: 1 HIGH Excessive Agency (`codex exec -s workspace-write --skip-git-repo-check` in `SKILL.md:71`), 2 MEDIUM Privilege Escalation (`sudo` install commands in `references/01-setup.md`), 1 MEDIUM MCP Rug Pull (unpinned `uvx blender-mcp`), 1 MEDIUM Dangerous Code Execution (`subprocess.run` in `scripts/detect_system.py:7`), 1 LOW Supply Chain (`curl ... install.sh | sh`). No obfuscated payload or credential stealer found. | Reference only. Not used. |
| `Mhrnqaruni/ai-agent-skill-architectural-concept-design` | — | yes | 100 / CRITICAL / DO_NOT_INSTALL | 18 | 97.4% | 3 HIGH Tool Misuse findings are `&& sudo` in GitHub workflow files (`.github/workflows/ci.yml:39,60`, `release.yml:21`); the HIGH Memory Poisoning finding is `reset state` in vendored `skills/architectural-concept-design/assets/viewer/three-r147/OrbitControls.js:744`; 6 MEDIUM hits are `sudo`. The skill itself is a concept-design prompt pack, not a renderer. | Not used. |
| `KunalMGupta/interioragent` | — | yes | 100 / CRITICAL / DO_NOT_INSTALL | 262 | 18.8% | Large Python/Docker project (`IDSDL/`). All 210 HIGH Supply Chain findings are low-signal for a direct install: 28 are "excluded artifact inspection incomplete" for `.git/*`, 182 are "concealed executable artifact" on ordinary repo files (70 `scenes/`, 61 `skills/`, 30 `tools/`, 5 `IDSDL/`, 5 root, 4 `planner_core/`, 4 `retriever_core/`, 3 `generator_core/`). The 9 HIGH Credential Access findings are literal `.env` reads/mentions (e.g. `open(env_file)` in `IDSDL/service/core.py:96-98`, `IDSDL/shop/sources.py:208-212`, `IDSDL/shop/meshy.py:50-52`). Real Docker + MCP server + Blender job runner, scan coverage only 18.8%. | Not used. Unreviewed attack surface is too large to justify. |
| `ecy88214/FloorPlan-3D-OpenSource` | — | yes | 100 / CRITICAL / DO_NOT_INSTALL | 23 | 92.2% | YARA "MCP tool poisoning" hits are repeated `"tools": ... "description": ...` keys in i18n locale JSON; prompt-injection and analysis-evasion patterns in docs. No executable payload was found, but signal-to-noise is poor. | Not used. |
| `grebtsew/FloorplanToBlender3d` | — | yes | 100 / CRITICAL / DO_NOT_INSTALL | 61 | 61.5% | Older Blender Python project. None of its 50 Supply Chain findings are under `.git/`: 42 HIGH "concealed executable artifact" across `Server/`, `Testing/`, `main.py` and pptx media; 4 HIGH "obfuscated code" (base64 in `Docs/FloorplanToBlenderLibrary.ipynb`); 3 LOW unpinned dependencies; 1 LOW fallback. Its server / stacking code was also flagged in the earlier static audit in `../floorplan-3d/audit/`. | Not used. Blender not allowed and code is legacy. |

## Additional 3D / agent-skill candidates found and quarantined (10)

| Repository | Stars | Score / severity / recommendation | Issues | Coverage | Semantic read | Verdict |
|---|---|---|---|---|---|---|
| `CloudAI-X/threejs-skills` | 5,833 | **18 / LOW / CAUTION** | 12 | 95.2% | Lowest risk of the set. Every finding is either unpinned `npx` commands in docs (`npx skills`, `npx @gltf-transform/cli`, `npx gltfjsx`) or the README's `mkdir -p ~/.claude/skills` install snippet. The skills themselves are plain Three.js Markdown guides (scene setup, materials, lighting, GLTF pipeline). | Cleanest candidate. Read as reference only; not installed. |
| `joris-db/ha-3d-floorplan` | 28 | **25 / MEDIUM / CAUTION** | 1 | 88.9% | Only finding: the scanner did not fully inspect `assets/template.html` (analysis-evasion, not a malicious pattern). Small three.js floor-plan skill with a Home Assistant bridge. | Reading only. Not installed. |
| `arjun988/blender-skills` | 10,209 | 51 / HIGH / DO_NOT_INSTALL | 28 | 0.0% | All 28 findings are "excluded artifact inspection incomplete" for `.git/` files. Coverage is reported as 0.0%, so SkillSpector effectively did not judge the content. | Not used (unscanned content + Blender). |
| `MrPawelCz/planwalk` | 4 | 51 / HIGH / DO_NOT_INSTALL | 27 | 0.0% | Same `.git/` exclusion pattern; 0.0% coverage. Repo itself is a JSON-plan validator + one-file three.js viewer. | Not used. |
| `FreekHeijting/Three.js-Claude-Skill-Package` | 59 | 71 / HIGH / DO_NOT_INSTALL | 89 | 94.6% | 78 unpinned-`npx` findings, 8 prompt-injection text patterns, 1 MEDIUM Rogue Agent. The 2 HIGH hits are `CLAUDE.md:62` (a "show PROMPTS" / `git push` guard, flagged as system prompt leakage) and `methods.md:61` ("reset state" in a Three.js controls reference, flagged as memory poisoning). Likely benign docs, but 24 skills is a lot of unvetted text. | Not used. |
| `Moh4696/open-3d-skills` | 938 | 84 / CRITICAL / DO_NOT_INSTALL | 24 | 89.4% | Popular 8-skill pack (scroll films, exploded views, transparent video, three.js scenes). Findings: 9 unpinned `npx skills` invocations in docs, 9 MEDIUM Dangerous Code Execution (`subprocess.run/Popen` calling ffmpeg/ffprobe in `skills/{alpha-cutout,cursor-rig,frame-capture,scroll-film,motion-assets,render-reel}/scripts/*.py`), 3 LOW Supply Chain (`curl | bash` x2 and a fallback), 2 HIGH Tool Misuse (`| bash` in `README.md:107` and `install.sh:5`) and 1 Anti-Refusal phrase. No obfuscated payload seen in the report. | Not used. Would need a per-file manual review before installation. |
| `codepawl/creator-generalist` | 466 | 100 / CRITICAL / DO_NOT_INSTALL | 157 | 94.0% | Broad creator skill pack. 84 dangerous-code-execution, 20 agent-snooping, 12 unpinned-MCP and 10 data-flow findings; too broad and not relevant to architectural visualisation. | Not used. |
| `gamedev-skills/awesome-gamedev-agent-skills` | 19,154 | 100 / CRITICAL / DO_NOT_INSTALL | 181 | 95.7% | Huge curated list of game-dev skills. Findings are spread across many unrelated skills. Not relevant to real-estate visualisation. | Not used. |
| `Rumeasiyan/roomsmith` | 58 | 100 / CRITICAL / DO_NOT_INSTALL | 14 | 94.5% | 6 HIGH privilege-escalation findings, 2 HIGH tool-misuse, 1 CRITICAL data-flow finding. Small enough to be worth a manual read, but not needed for this build. | Not used. |
| `saad-git-007/claude-skills` | 1 | 100 / CRITICAL / DO_NOT_INSTALL | 28 | 91.7% | Mixed general skill collection; privilege escalation, tool misuse, system-prompt leakage patterns. Low relevance. | Not used. |

Not cloned: `Nyxera0x/blueprint` (594 stars, Blender-as-code skill). It was noted during the search but excluded because the brief forbids Blender and it was never downloaded.

## What was actually taken from the scan

- **No code, prompt, template or asset** from any quarantined repository is part of this project. `grep` for their distinctive names in `src/`, `tools/`, `index.html`, `package.json` returns nothing.
- The three.js skill descriptions in `CloudAI-X/threejs-skills` were skimmed as a checklist (physical materials, `PMREMGenerator`, `RectAreaLightUniformsLib`, `three-mesh-bvh` + path tracer pairing); the same techniques are documented in the official three.js docs/examples and were implemented directly from those.
- `audit/run-skillspector.ps1` is our own script. It is the only thing in `audit/` that runs, and it only launches the scanner with `--no-llm` against folder paths.

## Reproducing the audit

```powershell
# from alder-residence-3d\
powershell -NoProfile -ExecutionPolicy Bypass -File audit\run-skillspector.ps1
python audit\summarize_skillspector.py
python audit\detail_skillspector.py CloudAI-X__threejs-skills
```

`run-skillspector.ps1` skips repos that already have a report; delete the matching `audit/skillspector/<name>.json` to rescan one.
