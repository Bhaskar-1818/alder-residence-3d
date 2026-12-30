"""Print every finding of one SkillSpector JSON report: python detail_skillspector.py <name> [severity-filter]"""
import json, sys, os

sys.stdout.reconfigure(errors="replace")
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "skillspector")
name = sys.argv[1]
flt = sys.argv[2].upper() if len(sys.argv) > 2 else None
raw = open(os.path.join(root, name + ".json"), encoding="utf-8").read()
d = json.loads(raw[raw.find("{"):])
print("score", d["risk_assessment"].get("score"), d["risk_assessment"].get("severity"), d["risk_assessment"].get("recommendation"))
print("rationale:", str(d["risk_assessment"].get("rationale") or d["risk_assessment"].get("justification") or "")[:1200])
ac = d.get("analysis_completeness") or {}
print("completeness:", {k: ac.get(k) for k in ("is_complete", "coverage_percent", "analyzers_degraded") if k in ac})
for n, i in enumerate(d.get("issues") or [], 1):
    if flt and i.get("severity") != flt:
        continue
    loc = i.get("location")
    if isinstance(loc, dict):
        loc = "%s:%s" % (loc.get("file"), loc.get("start_line"))
    print("\n#%d [%s|%s] %s :: %s :: %s" % (n, i.get("severity"), i.get("confidence"), i.get("category"), i.get("pattern"), loc))
    print("  finding:", str(i.get("finding"))[:420].replace("\n", " "))
    print("  snippet:", str(i.get("code_snippet"))[:300].replace("\n", " "))
    if i.get("explanation"):
        print("  explanation:", str(i.get("explanation"))[:380].replace("\n", " "))
