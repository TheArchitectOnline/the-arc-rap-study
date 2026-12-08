import tempfile,subprocess,hashlib,os,sys,json
from pathlib import Path
script=Path(__file__).resolve().parent/'INSTALL_ARC_TXN.py'
with tempfile.TemporaryDirectory() as d:
 r=Path(d);src=r/'branch';dest=r/'installed_arc';b=r/'backups'/'first';src.mkdir();dest.mkdir()
 for p in ('index.html','sw.js','update-notice.js','owner-handoff.js','core-street/owner-refinement.css','core-street/studio-depth.css','manifest.webmanifest'):
  (src/p).parent.mkdir(parents=True,exist_ok=True);(src/p).write_text('NEW '+p)
  if p in ('index.html','sw.js','manifest.webmanifest'):(dest/p).write_text('OLD '+p if p!='manifest.webmanifest' else 'NEW '+p)
 baseline=hashlib.sha256((dest/'index.html').read_bytes()).hexdigest()
 args=[sys.executable,str(script),'--source',str(src),'--target',str(dest),'--backup',str(b),'--approved-index-sha256',baseline]
 def run(cmd,expect=0):
  p=subprocess.run(cmd,capture_output=True,text=True);assert p.returncode==expect,(p.returncode,p.stdout,p.stderr);return p
 run(args);assert not b.exists()
 run(args+['--apply']);assert (dest/'core-street/studio-depth.css').is_file()
 run([sys.executable,str(script),'--rollback','--backup',str(b),'--target',str(dest)])
 (dest/'sw.js').write_text('unexpected developer edit')
 run([sys.executable,str(script),'--rollback','--rollback-apply','--backup',str(b),'--target',str(dest)],2)
 assert (dest/'index.html').read_text()=='NEW index.html'
 (dest/'sw.js').write_text('NEW sw.js')
 run([sys.executable,str(script),'--rollback','--rollback-apply','--backup',str(b),'--target',str(dest)])
 assert (dest/'index.html').read_text()=='OLD index.html'
 assert not (dest/'core-street/studio-depth.css').exists()
 assert (dest/'manifest.webmanifest').read_text()=='NEW manifest.webmanifest'
 print('PASS transactional install: dry run, apply, drift HOLD, atomic rollback, manifest continuity')
