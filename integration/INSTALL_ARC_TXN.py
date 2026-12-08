#!/usr/bin/env python3
"""Reversible staging overlay for an EXISTING private ARC route. Dry run by default.
Requires exact target's current SHA approval. Never clears browser/user data or installs APKs.
"""
import argparse,hashlib,json,os,shutil,tempfile,sys
from pathlib import Path
FILES=['index.html','sw.js','update-notice.js','owner-handoff.js',
       'core-street/owner-refinement.css','core-street/studio-depth.css']
def digest(b):return hashlib.sha256(b).hexdigest()
def read(p):return p.read_bytes() if p.exists() else None
def safe(root,rel):
    p=root/rel
    if p.is_symlink() or any(q.is_symlink() for q in p.parents if q!=root.parent):
        raise RuntimeError('Refusing symlink path: '+str(p))
    return p

def apply(a):
    src,dest,backup=map(lambda p:Path(p).resolve(),(a.source,a.target,a.backup))
    if not dest.is_dir() or not (dest/'index.html').is_file():raise RuntimeError('Existing ARC route not found; will not create another app')
    if backup.exists():raise RuntimeError('Backup destination already exists; do not overwrite an existing receipt')
    if str(backup).startswith(str(dest)+os.sep):raise RuntimeError('Backup must be outside served web root')
    current=digest((dest/'index.html').read_bytes())
    if current!=a.approved_index_sha256:raise RuntimeError('Current ARC index SHA differs from approved baseline; installation held')
    if read(src/'manifest.webmanifest')!=read(dest/'manifest.webmanifest'):
        raise RuntimeError('Installed ARC PWA identity differs from staged manifest; installation held')
    entries=[]
    for rel in FILES:
        sp=safe(src,rel);tp=safe(dest,rel)
        if not sp.is_file():raise RuntimeError('Source candidate incomplete: '+rel)
        entries.append({'path':rel,'old_sha256':digest(tp.read_bytes()) if tp.exists() else None,
                        'new_sha256':digest(sp.read_bytes()),'old_exists':tp.exists()})
    receipt={'schema':1,'status':'prepared','source':str(src),'target':str(dest),'entries':entries,
             'approved_index_sha256':a.approved_index_sha256,'manifest_sha256':digest(read(src/'manifest.webmanifest'))}
    if not a.apply:
        print(json.dumps({'dry_run':True,'approved_baseline':current,'changes':entries},indent=2));return
    backup.mkdir(parents=True,exist_ok=False)
    (backup/'original').mkdir()
    for item in entries:
        if item['old_exists']:
            target=backup/'original'/item['path'];target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(read(dest/item['path']))
    receipt_path=backup/'receipt.json';receipt_path.write_text(json.dumps(receipt,indent=2))
    # Backup is durable before any mutation; every write is atomic per-file.
    for item in entries:
        rel=item['path'];target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
        payload=read(src/rel)
        fd,tmp=tempfile.mkstemp(prefix='.arc-stage-',dir=target.parent)
        try:
            with os.fdopen(fd,'wb') as h:h.write(payload);h.flush();os.fsync(h.fileno())
            os.replace(tmp,target)
        finally:
            if os.path.exists(tmp):os.unlink(tmp)
    receipt['status']='installed';receipt_path.write_text(json.dumps(receipt,indent=2))
    print(json.dumps({'installed':True,'count':len(entries),'backup':str(receipt_path)}))

def rollback(a):
    backup=Path(a.backup).resolve();rpath=backup/'receipt.json'
    if not rpath.is_file():raise RuntimeError('Rollback receipt missing')
    r=json.loads(rpath.read_text());dest=Path(r['target']).resolve()
    if a.target and Path(a.target).resolve()!=dest:raise RuntimeError('Wrong destination for receipt')
    # All-or-nothing drift preflight. Permits original or installed hash in case of interrupted apply.
    for item in r['entries']:
        target=safe(dest,item['path']);data=read(target);actual=digest(data) if data is not None else None
        if actual not in (item['new_sha256'],item['old_sha256']):
            raise RuntimeError('HOLD: developer edited '+item['path']+' after installation; no rollback was attempted')
    if not a.rollback_apply:
        print(json.dumps({'rollback_dry_run':True,'count':len(r['entries']),'destination':str(dest)}));return
    for item in r['entries']:
        target=safe(dest,item['path']);original=backup/'original'/item['path']
        if item['old_exists']:
            payload=read(original)
            if payload is None or digest(payload)!=item['old_sha256']:raise RuntimeError('Backup integrity mismatch')
            target.parent.mkdir(parents=True,exist_ok=True)
            fd,tmp=tempfile.mkstemp(prefix='.arc-rollback-',dir=target.parent)
            try:
                with os.fdopen(fd,'wb') as h:h.write(payload);h.flush();os.fsync(h.fileno())
                os.replace(tmp,target)
            finally:
                if os.path.exists(tmp):os.unlink(tmp)
        elif target.exists() and digest(target.read_bytes())==item['new_sha256']:
            target.unlink()
    r['status']='rolled_back';rpath.write_text(json.dumps(r,indent=2))
    print(json.dumps({'rolled_back':True,'preserved_browser_data':True,'count':len(r['entries'])}))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source',help='Checked-out exact PR branch root');p.add_argument('--target',help='Existing ARC route directory');
    p.add_argument('--backup',required=True,help='New private backup folder outside served root')
    p.add_argument('--approved-index-sha256',help='Explicit digest of existing deployed index.html')
    p.add_argument('--apply',action='store_true',help='Apply checked overlay; not authorised by this package')
    p.add_argument('--rollback',action='store_true');p.add_argument('--rollback-apply',action='store_true',help='Perform checked rollback')
    a=p.parse_args()
    try:
        if a.rollback:rollback(a)
        else:
            if not (a.source and a.target and a.approved_index_sha256):p.error('Source, existing target and approved SHA-256 required')
            apply(a)
    except Exception as e:
        print('HOLD:',e,file=sys.stderr);sys.exit(2)
