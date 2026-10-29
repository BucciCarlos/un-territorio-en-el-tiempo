#!/usr/bin/env python3
"""Inventario READ-ONLY del atlas. Solo escribe evidencia en el destino indicado.

No hace fetch, modifica refs, mueve carpetas ni lee contenidos de credenciales.
Los objetos de repositorios antiguos se consultan con alternates de solo lectura.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROJECTS = ROOT.parent
NAMES = [
    ROOT.name, 'un-territorio-en-el-tiempo',
    'un-territorio-en-el-tiempo-7fb-cierre', 'contarcondatos', 'contarcondatos/frontend',
    'contarcondatos2', 'contarcondatos2-6q',
    'atlas-ensayo-e11-20261028', 'atlas-privado-migracion-06-20261028',
    'archivo-territorio-7-i2-2026-10-24',
]
SKIP = {'.git', 'node_modules', '.venv', 'venv', '__pycache__',
        '.cache', '.vite', 'dist', 'dist-public', 'coverage', '.pytest_cache'}
SENSITIVE = re.compile(r'(^|/)(?:\.env(?:\..*)?|\.npmrc|\.netrc|id_rsa.*|id_ed25519.*|credentials.*|secrets.*)$|\.(?:pem|key|p12|pfx)$', re.I)


def git(path, *args, env=None):
    r = subprocess.run(['git', '--no-optional-locks', '-c', 'core.quotePath=false', '-C', str(path), *args],
                       capture_output=True, env=env)
    return r.returncode, r.stdout.decode(errors='replace').strip(), r.stderr.decode(errors='replace').strip()


def manifest(root):
    entries = {}
    for base, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in SKIP)
        for name in sorted(files):
            p = Path(base) / name
            rel = p.relative_to(root).as_posix()
            if p.is_symlink():
                entries[rel] = {'symlink': os.readlink(p)}
                continue
            if SENSITIVE.search(rel):
                entries[rel] = {'private': True, 'bytes': p.stat().st_size}
                continue
            try:
                data = p.read_bytes()
                entries[rel] = {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                                'blob': hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()}
            except OSError as e:
                entries[rel] = {'error': str(e)}
    return entries


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    baseline = git(ROOT, 'rev-parse', 'HEAD')[1]
    manifests = {}
    folders = []
    for name in NAMES:
        path = PROJECTS / name
        if not path.is_dir():
            continue
        entries = manifest(path)
        manifests[name] = entries
        (args.output / (name.replace('/', '--') + '.manifest.json')).write_text(json.dumps(entries, indent=2, ensure_ascii=False) + '\n')
    current = manifests[ROOT.name]
    for name, entries in manifests.items():
        path = PROJECTS / name
        is_repo = (path / '.git').exists()
        record = {'path': str(path), 'files_without_caches': len(entries),
                  'private_paths': [p for p, v in entries.items() if v.get('private')],
                  'exclusive_paths_vs_E18': [p for p in entries if p not in current],
                  'different_paths_vs_E18': [p for p, v in entries.items() if p in current and v != current[p]],
                  'identical_paths_vs_E18': [p for p, v in entries.items() if p in current and v == current[p]]}
        if is_repo:
            for label, commands in [('head', ['log', '-1', '--format=%H|%cI|%s']),
                                    ('status', ['status', '--short', '--branch', '--untracked-files=all']),
                                    ('worktrees', ['worktree', 'list', '--porcelain']),
                                    ('ignored', ['ls-files', '-o', '-i', '--exclude-standard'])]:
                record[label] = git(path, *commands)[1]
        folders.append(record)
    (args.output / 'carpetas.json').write_text(json.dumps(folders, indent=2, ensure_ascii=False) + '\n')

    objects = [git(PROJECTS / n, 'rev-parse', '--git-path', 'objects')[1]
               for n in NAMES if ((PROJECTS / n) / '.git').exists()]
    objects = [str((PROJECTS / n / o).resolve()) if not Path(o).is_absolute() else o
               for n, o in zip([n for n in NAMES if ((PROJECTS / n) / '.git').exists()], objects)]
    env = dict(os.environ, GIT_ALTERNATE_OBJECT_DIRECTORIES=os.pathsep.join(sorted(set(objects))))
    branches = []
    for name in NAMES:
        path = PROJECTS / name
        if not (path / '.git').exists():
            continue
        lines = git(path, 'for-each-ref', '--format=%(refname)|%(objectname)|%(committerdate:iso-strict)|%(subject)', 'refs/heads', 'refs/remotes')[1]
        for line in lines.splitlines():
            ref, sha, date, subject = line.split('|', 3)
            if ref.endswith('/HEAD'):
                continue
            base = git(path, 'merge-base', baseline, sha, env=env)[1]
            unique = git(path, 'log', '--format=%H|%cI|%s', baseline + '..' + sha, env=env)[1].splitlines()
            tree = git(path, 'ls-tree', '-r', sha, env=env)[1]
            different, exclusive = [], []
            for row in tree.splitlines():
                meta, file = row.split('\t', 1)
                blob = meta.split()[2]
                if file not in current:
                    exclusive.append(file)
                elif blob != current[file].get('blob'):
                    different.append(file)
            branches.append({'repo': str(path), 'ref': ref, 'head': sha, 'date': date,
                             'purpose_from_subject': subject, 'merge_base_E18': base or None,
                             'not_ancestors_of_E18': unique,
                             'patch_equivalence': git(path, 'cherry', baseline, sha, env=env)[1].splitlines() if unique else [],
                             'exclusive_paths': exclusive, 'different_paths': different,
                             'classification': 'Evaluar incorporación' if unique else 'Archivar'})
    (args.output / 'ramas.json').write_text(json.dumps(branches, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'baseline': baseline, 'folders': len(folders), 'refs': len(branches),
                      'unique_tips': len({b['head'] for b in branches}),
                      'tips_with_non_ancestor_commits': sorted({b['head'] for b in branches if b['not_ancestors_of_E18']})}, indent=2))


if __name__ == '__main__':
    main()
