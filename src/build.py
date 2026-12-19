"""교육 웹앱10 단일 파일 빌드: 원본 10개 HTML을 base64로 셸에 내장."""
import base64, pathlib, sys

SRC = pathlib.Path(sys.argv[1])
HERE = pathlib.Path(__file__).parent
OUT = HERE / "교육 웹앱10.html"

files = sorted(SRC.glob("[0-9][0-9] *.html"))
assert len(files) == 10, [f.name for f in files]

# 추가 인자: 교체할 웹앱 파일 (파일명 앞 두 자리 번호로 대체)
for o in map(pathlib.Path, sys.argv[2:]):
    files = [o if f.name[:2] == o.name[:2] else f for f in files]

blocks = []
for f in files:
    app_id = f.name[:2]
    b64 = base64.b64encode(f.read_bytes()).decode("ascii")
    blocks.append(f'<script type="application/octet-stream" id="app-{app_id}">{b64}</script>')
    print(app_id, f.name, f.stat().st_size)

tpl = (HERE / "shell_template.html").read_text(encoding="utf-8")
OUT.write_text(tpl.replace("/*__APPS__*/", "\n".join(blocks)), encoding="utf-8")
print("->", OUT, OUT.stat().st_size)
