"""Independent local artifact checks; does not invoke the make.fun CLI or submit anything."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import time
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT.parent / 'space-exploration-kit/best-space-exploration-game-20261204-1200-kit'

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def manifest(path):
    return {str(p.relative_to(path)): sha(p) for p in sorted(path.rglob('*')) if p.is_file()}

kit_files = json.loads((KIT / 'kit.json').read_text())['files']
unchanged = {}
for name in ('vendor/makefun-game.ts', 'LICENSE'):
    expected = next(x['sha256'] for x in kit_files if x['path'] == 'starter/' + name)
    unchanged[name] = sha(ROOT / name) == expected
    assert unchanged[name], name + ' differs from kit'

shots = json.loads((ROOT / 'shots.json').read_text())
assert len(shots) == 4
images = []
for shot in shots:
    p = ROOT / 'screenshots' / shot['name']
    with Image.open(p) as image:
        width, height = image.size
        image.verify()
    assert (width, height) == (1280, 800)
    assert p.stat().st_size <= 262144
    images.append({**shot, 'width': width, 'height': height, 'bytes': p.stat().st_size, 'sha256': sha(p)})
assert sorted(p.name for p in (ROOT / 'screenshots').iterdir()) == sorted(x['name'] for x in shots)

game = ROOT / 'game'
entries = list(game.rglob('*'))
assert not any(p.is_symlink() for p in entries)
assert len(entries) <= 993
size = sum(p.stat().st_size for p in entries if p.is_file())
assert size <= 50331648
source_size = sum(p.stat().st_size for p in entries if p.is_file() and p.suffix in ('.js', '.css', '.html', '.json'))
assert source_size < 163840
for p in game.rglob('*.js'):
    subprocess.run(['node', '--check', str(p)], check=True, capture_output=True)
    text = p.read_text()
    assert not re.search(r'\beval\s*\(|new\s+Function\b|serviceWorker|document\.cookie', text)
    for ref in re.findall(r'\bfrom\s+[\'\"]([^\'\"]+)[\'\"]', text):
        target = (p.parent / ref).resolve()
        assert target.is_relative_to(game) and target.is_file(), (p, ref)
html = (game / 'index.html').read_text()
for ref in re.findall(r'(?:src|href)=[\'\"]([^\'\"]+)[\'\"]', html):
    if ref.startswith('data:'):
        continue
    target = (game / ref).resolve()
    assert target.is_relative_to(game) and target.is_file(), ref

timings = []
for label in ('a', 'b'):
    import os
    env = {**os.environ, 'MAKEFUN_OUTPUT_DIR': str(ROOT / 'tests' / ('output-' + label))}
    start = time.monotonic()
    subprocess.run(['node', 'main.ts'], cwd=ROOT, env=env, check=True, capture_output=True)
    timings.append(round(time.monotonic() - start, 4))
a, b = ROOT / 'tests/output-a', ROOT / 'tests/output-b'
assert manifest(a) == manifest(b), 'Non-deterministic output'
dossier = a / 'dossier.json'
assert dossier.is_file() and dossier.stat().st_size <= 1572864
json.loads(dossier.read_text())
report = {
    'kitCopiesByteIdentical': unchanged,
    'twoRunsByteIdentical': True,
    'outputFiles': len(manifest(a)),
    'dossierBytes': dossier.stat().st_size,
    'dossierSha256': sha(dossier),
    'runSeconds': timings,
    'gameFilesAndDirectories': len(entries),
    'gameBytes': size,
    'sourceBytes': source_size,
    'javascriptParses': True,
    'localReferencesOnly': True,
    'screenshots': images,
    'kitCheckRun': False,
    'submitted': False,
}
(ROOT / 'tests/verification.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
