"""Deterministic single-file offline build; Python standard library only."""
from pathlib import Path
import hashlib
R=Path(__file__).resolve().parent
s=(R/'index.html').read_text();assert s.count('<!-- SCRIPTS -->')==1
s=s.replace('<!-- SCRIPTS -->','\n'.join('<script>\n'+(R/n).read_text()+'\n</script>' for n in ('world.js','game.js','render.js','ui.js')))
p=R/'skyline4-aurelia.html';p.write_text(s);print(p.name,len(p.read_bytes()),hashlib.sha256(p.read_bytes()).hexdigest())
