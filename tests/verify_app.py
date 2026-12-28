import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "public" / "data.js"
INDEX_HTML = ROOT / "public" / "index.html"
WRANGLER = ROOT / "wrangler.jsonc"

errors = []
warnings = []

def check(cond, msg):
    if not cond:
        errors.append(msg)

# 1. File presence
for p in (DATA_JS, INDEX_HTML, WRANGLER):
    check(p.exists(), f"Missing file: {p}")

if errors:
    print("FAIL:", errors)
    sys.exit(1)

# 2. JS syntax check with Node
res = subprocess.run(["node", "--check", str(DATA_JS)], capture_output=True, text=True)
check(res.returncode == 0, f"data.js syntax error: {res.stderr.strip()}")

# 3. Extract and validate inline JS in index.html
html = INDEX_HTML.read_text(encoding="utf-8")
m_script = re.search(r"<script>\s*([\s\S]*?)\s*</script>\s*</body>", html)
check(m_script is not None, "Could not find inline <script> in index.html")
if m_script:
    tmp_js = ROOT / "tests" / "_tmp_inline.js"
    tmp_js.write_text(m_script.group(1), encoding="utf-8")
    res_in = subprocess.run(["node", "--check", str(tmp_js)], capture_output=True, text=True)
    check(res_in.returncode == 0, f"index.html inline JS syntax error: {res_in.stderr.strip()}")
    tmp_js.unlink(missing_ok=True)

# 4. Data integrity oracle via Node
node_eval = r"""
const fs = require('fs');
const vm = require('vm');
const code = fs.readFileSync(process.argv[1], 'utf8');
const ctx = { window: {} };
vm.runInNewContext(code, ctx);
console.log(JSON.stringify(ctx.window.CB415_DATA));
"""
res_data = subprocess.run(["node", "-e", node_eval, str(DATA_JS)], capture_output=True, text=True)
check(res_data.returncode == 0, f"Failed to evaluate data.js: {res_data.stderr.strip()}")

if res_data.returncode == 0:
    data = json.loads(res_data.stdout)

    # Rubric must sum to exactly 20 pts
    rubric_sum = sum(r["pts"] for r in data.get("rubric", []))
    check(rubric_sum == 20, f"Rubric sums to {rubric_sum}, expected 20")

    # Topics coverage
    topics = {t["id"] for t in data.get("topics", [])}
    check(len(topics) == 6, f"Expected 6 topics, got {len(topics)}")

    # Past exams
    exams = data.get("pastExams", [])
    check(len(exams) == 2, f"Expected 2 past exams, got {len(exams)}")
    for ex in exams:
        check("int main()" in ex.get("code", ""), f"Exam {ex.get('id')} missing int main()")

    # Simulacros
    check(len(data.get("generatedSimulacros", [])) == 3, "Expected 3 predictive simulacros")

    # Fundamentals / Recipe / Fill-in-the-blank
    funds = data.get("fundamentals", [])
    check(len(funds) == 6, f"Expected 6 fundamental lessons, got {len(funds)}")
    for l in funds:
        check(bool(l.get("analogy")) and bool(l.get("annotatedCode")) and bool(l.get("goldenRule")),
              f"Lesson {l.get('id')} missing analogy/annotatedCode/goldenRule")
    recipe = data.get("recipeSteps", [])
    check(len(recipe) == 5, f"Expected 5 recipeSteps, got {len(recipe)}")
    fbs = data.get("fillBlanks", [])
    check(len(fbs) >= 6, f"Expected >= 6 fillBlanks, got {len(fbs)}")
    for fb in fbs:
        check(bool(fb.get("answers")) and bool(fb.get("hint")) and bool(fb.get("exp")),
              f"FillBlank {fb.get('id')} missing answers/hint/exp")

    # Questions validation (BVA + equivalence)
    qs = data.get("questions", [])
    check(len(qs) >= 30, f"Expected >= 30 questions, got {len(qs)}")
    seen_ids = set()
    topic_counts = {t: 0 for t in topics}
    for q in qs:
        qid = q.get("id")
        check(bool(qid) and qid not in seen_ids, f"Duplicate or empty question id: {qid}")
        seen_ids.add(qid)
        check(q.get("topic") in topics, f"Question {qid} has unknown topic {q.get('topic')}")
        if q.get("topic") in topic_counts:
            topic_counts[q["topic"]] += 1
        opts = q.get("opts", [])
        check(len(opts) == 4, f"Question {qid} must have 4 options, got {len(opts)}")
        check(len(set(opts)) == 4, f"Question {qid} has duplicate option text")
        ans = q.get("ans")
        check(isinstance(ans, int) and 0 <= ans <= 3, f"Question {qid} invalid ans index: {ans}")
        check(bool(q.get("exp", "").strip()), f"Question {qid} missing explanation")
        check(q.get("diff") in {"Fácil", "Media", "Difícil"}, f"Question {qid} invalid diff: {q.get('diff')}")

    for t, c in topic_counts.items():
        check(c >= 5, f"Topic '{t}' has only {c} questions (expected >= 5)")

# 5. HTML accessibility & anti-slop checks
check("./data.js" in html, "index.html missing ./data.js script tag")
check("prefers-reduced-motion" in html, "index.html missing prefers-reduced-motion support")
check("white-space: nowrap" in html, "index.html missing nowrap chip protection")
check('data-theme="dark"' in html, "index.html missing dark theme rules")
check("viewport" in html, "index.html missing viewport meta")

print("=== CB415 V&V Verification Report ===")
print(f"Questions: {len(data.get('questions', [])) if res_data.returncode == 0 else 'N/A'}")
if res_data.returncode == 0:
    print(f"Topic distribution: {topic_counts}")
    print(f"Rubric sum: {rubric_sum}/20")
print(f"Errors: {len(errors)} | Warnings: {len(warnings)}")
for e in errors:
    print("  [ERROR]", e)
for w in warnings:
    print("  [WARN]", w)

sys.exit(1 if errors else 0)
