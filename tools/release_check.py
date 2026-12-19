"""Used by the release workflow: every file of the release must match .release-inventory.json, and the zip must be the
release named in the tag. Any problem stops the deploy before anything changes."""
import hashlib,json,sys
from pathlib import Path
s=Path(sys.argv[1]);tag=sys.argv[2];inv=json.loads((s/'.release-inventory.json').read_text());files=inv['files']
if inv.get('release') and 'deploy-'+inv['release']!=tag:raise SystemExit(f"STOP - the zip contains {inv.get('release')}, the tag says {tag}. Nothing changed.")
have={str(p.relative_to(s)) for p in s.rglob('*') if p.is_file()}-{'.release-inventory.json'}
missing=sorted(set(files)-have);extra=sorted(have-set(files))
bad=[k for k in files if k in have and hashlib.sha256((s/k).read_bytes()).hexdigest()!=files[k]]
big=[k for k in have if (s/k).stat().st_size>50*1024*1024]
need=[k for k in('index.html','sw.js','CNAME') if not (s/k).is_file() or (s/k).stat().st_size==0]
if missing or extra or bad or big or need:raise SystemExit(f'STOP - nothing changed. missing={missing[:5]} extra={extra[:5]} wrong={bad[:5]} over50MB={big[:5]} required={need}')
print('OK:',len(files),'files match the release inventory of',inv.get('release'))
