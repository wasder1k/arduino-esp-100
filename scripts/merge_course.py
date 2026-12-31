# Собирает новый course-data.js из старых заголовков фаз + scripts/new_course/phase-N.json
import io, json, os, re, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD = os.path.join(BASE, 'course-data.js')
NEWDIR = os.path.join(BASE, 'scripts', 'new_course')

SENSOR_IDS = set(re.findall(r"\{ id: '([a-z0-9_]+)', name:", io.open(OLD, encoding='utf-8').read()))

s = io.open(OLD, encoding='utf-8').read()
i_if = s.index('(function () {')
prefix = s[:i_if]

# заголовки и заметки фаз из старого файла
phases_meta = {}
for m in re.finditer(r"id: (\d+), title: '((?:[^'\\]|\\.)*)', note: '((?:[^'\\]|\\.)*)'", s):
    phases_meta[int(m.group(1))] = (m.group(2).replace("\\'", "'"), m.group(3).replace("\\'", "'"))

phases = []
errs = []
for n in range(1, 11):
    p = os.path.join(NEWDIR, 'phase-%d.json' % n)
    days = json.load(io.open(p, encoding='utf-8'))
    if len(days) != 10:
        errs.append('phase %d: %d days' % (n, len(days)))
    for k, d in enumerate(days):
        exp = (n - 1) * 10 + 1 + k
        if d.get('d') != exp:
            errs.append('phase %d: day %r != %d' % (n, d.get('d'), exp))
        for key in ('t', 'g', 'simple', 'th', 'st', 'task', 'pit', 'qz', 'diary'):
            if key not in d:
                errs.append('day %s: no %s' % (d.get('d'), key))
        for sid in d.get('s', []):
            if sid not in SENSOR_IDS:
                errs.append('day %s: unknown sensor %s' % (d.get('d'), sid))
        for q in d.get('qz', []):
            if not (0 <= q.get('a', -1) < len(q.get('opts', []))):
                errs.append('day %s: bad qz a' % d.get('d'))
    title, note = phases_meta.get(n, ('Фаза %d' % n, ''))
    phases.append({'id': n, 'title': title, 'note': note, 'days': days})

if errs:
    print('ERRORS:'); print('\n'.join(errs[:40])); sys.exit(1)

out = prefix + '(function () {\n  window.COURSE_DATA.phases = ' + json.dumps(phases, ensure_ascii=False) + ';\n})();\n'
io.open(OLD, 'w', encoding='utf-8', newline='\n').write(out)
print('ok: phases', len(phases), 'days', sum(len(p['days']) for p in phases), 'size', len(out) // 1024, 'KB')
print('th min/max:', min(len(d['th']) for p in phases for d in p['days']), max(len(d['th']) for p in phases for d in p['days']))
print('qz total:', sum(len(d['qz']) for p in phases for d in p['days']), 'code days:', sum(1 for p in phases for d in p['days'] if d.get('code')))
