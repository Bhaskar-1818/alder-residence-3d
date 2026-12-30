"""Summarise SkillSpector JSON reports (read-only, no code from scanned repos is executed)."""
import json, sys, os, collections

sys.stdout.reconfigure(errors="replace")
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "skillspector")
names = sys.argv[1:]
if not names:
    names = [f[:-5] for f in sorted(os.listdir(root)) if f.endswith(".json")]
for n in names:
    p = os.path.join(root, n + ".json")
    if not os.path.exists(p):
        print("MISSING", n); continue
    raw = open(p, encoding="utf-8").read()
    try:
        d = json.loads(raw)
    except Exception:
        # SkillSpector may print log/WARNING lines before the JSON document; skip to the first '{'
        i = raw.find("{")
        try:
            d = json.loads(raw[i:])
        except Exception as e:
            print("BAD JSON", n, e); continue
    ra = d.get("risk_assessment") or {}
    ac = d.get("analysis_completeness") or {}
    issues = d.get("issues") or []
    print("=====", n)
    print("  score=%s severity=%s recommendation=%s issues=%d | complete=%s coverage=%s%% files=%s" % (
        ra.get("score"), ra.get("severity"), ra.get("recommendation"), len(issues),
        ac.get("is_complete"), ac.get("coverage_percent"), ac.get("files_scanned")))
    if ac.get("notes") or ac.get("gaps"):
        print("  completeness-notes:", str(ac.get("notes") or ac.get("gaps"))[:300])
    sev = collections.Counter(i.get("severity") for i in issues)
    cat = collections.Counter(i.get("category") for i in issues)
    print("  by severity:", dict(sev))
    print("  by category:", dict(cat))
    def locstr(i):
        l = i.get("location")
        if isinstance(l, dict):
            return "%s:%s" % (l.get("file"), l.get("start_line"))
        return str(l)
    files = collections.Counter(locstr(i).split(":")[0] for i in issues)
    print("  top files:", files.most_common(6))
    for i in issues:
        if i.get("severity") in ("CRITICAL", "HIGH", "MEDIUM") or (i.get("confidence") in ("high", 0.9, 1.0)):
            print("  [%s|%s] %s :: %s :: %s" % (i.get("severity"), i.get("confidence"), i.get("category"), i.get("pattern"), locstr(i)[:120]))
            print("       ", str(i.get("finding"))[:220].replace("\n", " "))
