"""js/ 소스를 index.html 하나로 묶는다.

    python scripts_rebuild_index.py              미리 변환해서 넣는다 (평소 배포용, Node.js 필요)
    python scripts_rebuild_index.py --no-build   변환하지 않고 예전처럼 브라우저가 변환하게 넣는다 (비상용, Node.js 불필요)

실패하면 index.html 은 건드리지 않는다.
"""
import hashlib
import io
import os
import subprocess
import sys
import tarfile
import tempfile
import urllib.request

FILES = [
    "js/core/constants.js",
    "js/core/utils.js",
    "js/core/replay.js",
    "js/core/examSource.js",
    "js/core/logMetrics.js",
    "js/core/db.js",
    "js/math/primitives.js",
    "js/math/expr.js",
    "js/math/examTex.js",
    "js/math/explain.js",
    "js/math/graphPreview.js",
    "js/math/graphSvg.js",
    "js/generators/shared.js",
    "js/generators/elementary.js",
    "js/generators/middle.js",
    "js/generators/high/explore.js",
    "js/generators/high/polynomial.js",
    "js/generators/high/equation.js",
    "js/generators/high/geometry.js",
    "js/generators/high/logicPool.js",
    "js/generators/high/setFunction.js",
    "js/generators/high/probStat.js",
    "js/worksheet/gedPager.js",
    "js/worksheet/gedCore.js",
    "js/worksheet/gedConcepts.js",
    "js/worksheet/gedUnits.js",
    "js/ui/auth.js",
    "js/ui/splash.js",
    "js/ui/sessionPrint.js",
    "js/ui/voiceMsg.js",
    "js/ui/stamp.js",
    "js/ui/examFig.js",
    "js/ui/examFigShapes.js",
    "js/ui/examPaper.js",
    "js/ui/push.js",
    "js/ui/recentSessions.js",
    "js/ui/questionBookmark.js",
    "js/student/exploreModules.js",
    "js/student/explore.js",
    "js/student/home.js",
    "js/student/practice.js",
    "js/student/wrongNotePractice.js",
    "js/student/coordDaily.js",
    "js/student/report.js",
    "js/student/history.js",
    "js/student/mockExam.js",
    "js/student/homework.js",
    "js/student/dashboard.js",
    "js/teacher/analysisEngine.js",
    "js/teacher/wrongNote.js",
    "js/teacher/logQView.js",
    "js/teacher/wrongNotePanel.js",
    "js/teacher/difficultyBookmarks.js",
    "js/teacher/notice.js",
    "js/teacher/learningData.js",
    "js/teacher/classOverview.js",
    "js/teacher/analysisTab.js",
    "js/teacher/studentDetail.js",
    "js/teacher/worksheet.js",
    "js/teacher/gedWorksheet.js",
    "js/teacher/handwritingLab.js",
    "js/teacher/dashboard.js",
    "js/app.js",
]

BABEL_VERSION = "7.23.10"
BABEL_SHA256 = "85ba0c7207cf1b1850e40372f26a7e69a481457a29649b7ca19bbfce8604f30c"
BABEL_TARBALL = f"https://registry.npmjs.org/@babel/standalone/-/standalone-{BABEL_VERSION}.tgz"

# index.html 안에서 앱 코드가 시작되는 줄. 두 방식 중 어느 쪽으로 만들어진 파일이든 다시 묶을 수 있다.
OPEN_BUILT = '<script id="app-bundle">'
OPEN_BABEL = '<script type="text/babel">'
# 브라우저 변환 방식에서만 필요한 줄 (약 2.8MB). React 바로 다음에 둔다.
BABEL_TAG = f'<script src="https://unpkg.com/@babel/standalone@{BABEL_VERSION}/babel.min.js"></script>'
REACT_DOM_KEY = "react-dom.production.min.js"


def is_babel(data):
    return hashlib.sha256(data).hexdigest() == BABEL_SHA256


def babel_path():
    """변환기(Babel) 파일 경로. 처음 한 번만 내려받아 임시 폴더에 둔다 (tests/ 와 같은 자리)."""
    path = os.environ.get("BABEL_STANDALONE_PATH") or os.path.join(
        tempfile.gettempdir(), f"taechung-babel-standalone-{BABEL_VERSION}.js")
    if os.path.exists(path):
        with open(path, "rb") as f:
            if is_babel(f.read()):
                return path
        if os.environ.get("BABEL_STANDALONE_PATH"):
            sys.exit(f"BABEL_STANDALONE_PATH 파일이 Babel {BABEL_VERSION} 이 아닙니다: {path}")
    print(f"Babel {BABEL_VERSION} 내려받는 중 (처음 한 번만)...")
    try:
        with urllib.request.urlopen(BABEL_TARBALL, timeout=60) as r:
            tgz = r.read()
    except OSError as e:
        sys.exit(f"Babel 을 내려받지 못했습니다. 인터넷 연결을 확인하세요. index.html 은 그대로입니다.\n{e}")
    with tarfile.open(fileobj=io.BytesIO(tgz)) as t:
        data = t.extractfile("package/babel.min.js").read()
    if not is_babel(data):
        sys.exit("내려받은 Babel 파일이 예상과 다릅니다. index.html 은 그대로입니다.")
    with open(path, "wb") as f:
        f.write(data)
    return path


def compile_app(source):
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "scripts_compile_app.cjs")
    try:
        r = subprocess.run(["node", script, babel_path()], input=source.encode("utf-8"), capture_output=True)
    except FileNotFoundError:
        sys.exit("Node.js 가 없습니다. https://nodejs.org 에서 LTS 판을 설치한 뒤 새 창에서 다시 실행하세요. "
                 "index.html 은 그대로입니다.")
    if r.returncode:
        sys.exit("js/ 변환 실패. index.html 은 그대로입니다.\n" + r.stderr.decode("utf-8", "replace"))
    return r.stdout.decode("utf-8")


def main():
    args = sys.argv[1:]
    if args not in ([], ["--no-build"]):
        sys.exit(__doc__)
    build = not args

    with io.open("index.html", "r", encoding="utf-8") as f:
        lines = f.readlines()

    # HEAD: 앱 코드가 시작되는 줄 바로 앞까지
    # (줄 번호를 고정하지 않고 마커를 찾는다 — head의 CSS/링크가 늘어나도 안전)
    marker = next(i for i, l in enumerate(lines) if l.strip() in (OPEN_BUILT, OPEN_BABEL))
    head = [l for l in lines[:marker] if l.strip() != BABEL_TAG]
    if not build:
        at = next(i for i, l in enumerate(head) if REACT_DOM_KEY in l)
        head.insert(at + 1, BABEL_TAG + "\n")

    body_parts = []
    for rel in FILES:
        marker_path = rel.replace("/", "\\")
        with io.open(rel, "r", encoding="utf-8") as f:
            content = f.read()
        if not content.endswith("\n"):
            content += "\n"
        body_parts.append(f"// ========== {marker_path} ==========\n{content}\n\n")
    body = "".join(body_parts)
    if build:
        body = compile_app(body)

    with io.open("index.html", "w", encoding="utf-8", newline="\n") as f:
        f.writelines(head)
        f.write((OPEN_BUILT if build else OPEN_BABEL) + "\n\n")
        f.write(body)
        f.write("\n</script>\n\n</body>\n</html>\n")

    print("rebuilt index.html" + ("" if build else " (브라우저 변환 방식)"))


if __name__ == "__main__":
    main()
