"""교육 웹앱10 단일 파일 빌드: 웹앱 10개를 base64로 셸에 내장한다.
사용법: python build.py            (src/apps/01.html ~ 10.html 사용)
        python build.py <폴더>     (다른 폴더의 NN.html 또는 'NN 이름.html' 사용)
통합판에서만 공통 AI 설정을 받도록 embed_bootstrap.js를 각 웹앱 끝에 붙인다(원본 파일은 그대로)."""
import base64, pathlib, re, sys

HERE = pathlib.Path(__file__).parent
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "apps"
OUT = HERE.parent / "교육 웹앱10.html"
BOOT = (HERE / "embed_bootstrap.js").read_text(encoding="utf-8")

files = sorted(SRC.glob("[0-9][0-9]*.html"))
assert len(files) == 10, [f.name for f in files]

blocks = []
for f in files:
    app_id = f.name[:2]
    html = f.read_text(encoding="utf-8")
    i = html.rfind("</body>")
    assert i >= 0, f.name
    html = html[:i] + "<script>\n" + BOOT + "\n</script>\n" + html[i:]
    b64 = base64.b64encode(html.encode("utf-8")).decode("ascii")
    blocks.append(f'<script type="application/octet-stream" id="app-{app_id}">{b64}</script>')
    print(app_id, f.name, len(html))

tpl = (HERE / "shell_template.html").read_text(encoding="utf-8")
OUT.write_text(tpl.replace("/*__APPS__*/", "\n".join(blocks)), encoding="utf-8")
print("->", OUT, OUT.stat().st_size)
