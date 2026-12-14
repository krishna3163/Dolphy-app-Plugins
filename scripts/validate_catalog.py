#!/usr/bin/env python3
import json
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'index.json').read_text(encoding='utf-8'))
errors=[]
plugins=data.get('plugins', [])
if data.get('format')!='dolphy-plugins-v1': errors.append('unsupported catalog format')
if data.get('count')!=len(plugins): errors.append('count does not match plugins array')
ids=set(); paths=set()
for i,p in enumerate(plugins):
 label=f'plugins[{i}]'; pid=str(p.get('id',''))
 if not pid or pid in ids: errors.append(f'{label}: missing or duplicate id {pid}')
 ids.add(pid)
 for key in ('name','version','author','file','download_url','updated_at'):
  if not str(p.get(key,'')).strip(): errors.append(f'{label}: missing {key}')
 rel=str(p.get('file',''))
 if not rel.startswith('plugins/') or not rel.endswith('.dolphyplugin') or '..' in Path(rel).parts: errors.append(f'{label}: invalid package path {rel}')
 else:
  if rel in paths: errors.append(f'{label}: duplicate package path {rel}')
  paths.add(rel)
  if not (root/rel).is_file(): errors.append(f'{label}: package missing: {rel}')
  if not (root/Path(rel).parent/'README.md').is_file(): errors.append(f'{label}: plugin README missing: {rel}')
 u=urlparse(str(p.get('download_url','')))
 if u.scheme!='https' or u.netloc!='raw.githubusercontent.com': errors.append(f'{label}: download URL must be HTTPS raw.githubusercontent.com')
 if p.get('description') and not isinstance(p['description'],(str,dict)): errors.append(f'{label}: invalid description type')
if errors:
 print('Catalog validation failed:')
 for e in errors: print(' - '+e)
 raise SystemExit(1)
print(f'Catalog valid: {len(plugins)} unique records; all package files and plugin READMEs exist.')
