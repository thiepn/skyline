"""Phase 04 art production from the pinned Phase 03 archive. Native renderer unchanged."""
from pathlib import Path
import hashlib, json, shutil, tempfile, subprocess, sys
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'skyline3-marina-r3.html')=='86087b5b1d21ebcef514fc85d8cd3f95f42d1cf836f51cdfa1c5e9e25d2cc57a'
assert sha(R/'Marina_di_Aurelia.glb')=='9e5af47f1a53024d6a84fdf5b5d5da31d27cec7ae52c9e02737b8dc788644525'
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
def once(s,a,b):
    if s.count(a)!=1:raise ValueError('Anchor: '+a[:120])
    return s.replace(a,b,1)
def run(*args):subprocess.run(args,check=True)
with tempfile.TemporaryDirectory() as tmp:
    D=Path(tmp)
    for name in ['rc1.html','renderer.js','renderer31.js','collision-baseline.json','build.py','pack.py','refine.py','build_scene.py']:
        shutil.copyfile(R/name,D/name)
    # Record real legacy footprints from the frozen world before any GL initialization.
    capture=(R/'capture.cjs').read_text()
    capture=once(capture,"s=s.replace('const isGL2='","s=s.replace('function tiledHouse(x,z,w,d,h,style){','const houses04=[];function tiledHouse(x,z,w,d,h,style){houses04.push([x,z,w,d,h,style]);');s=s.replace('const isGL2='")
    capture=once(capture,'window.capture={solids,','window.capture={houses:houses04,solids,')
    (D/'capture-houses.cjs').write_text(capture)
    subprocess.run(['node','capture-houses.cjs','rc1.html'],cwd=D,check=True)
    houses=json.loads((D/'collision.json').read_text())['houses']
    # Preserve the frozen course data separately; use only the outer quay footprints.
    shutil.copyfile(R/'collision-baseline.json',D/'collision.json')
    selected=[(i,x,z,w,d,h,style) for i,(x,z,w,d,h,style) in enumerate(houses) if abs(x)>=48 and z>=-50]
    art=(D/'build_scene.py').read_text()
    art=once(art,"# Periodic, low-amplitude original material maps.","# Phase 04 original high-detail material maps.")
    a=art.index('def periodic_noise(');b=art.index('def sstep(',a)
    art=art[:a]+'''def periodic_noise(sigma,seed):
    # Truly periodic multiscale noise; scipy wraps at the tile boundaries.
    g=np.random.default_rng(seed).standard_normal((N,N));z=gaussian_filter(g,sigma,mode='wrap')
    return z/(z.std()+1e-10)

'''+art[b:]
    art=once(art,'l=0.90+.028*broad+.018*med+.010*fine; height=.025*med+.012*fine; ao=np.ones_like(u)*.99','l=0.87+.045*broad+.033*med+.018*fine; height=.030*med+.022*fine; ao=np.ones_like(u)*.99')
    art=once(art,'rows,cols=(4,3) if kind==\'stone\' else (5,5)',"rows,cols=(6,4) if kind=='stone' else (5,5)")
    art=once(art,'l+=var-.19*(1-joint);height=.17*joint+.016*med+.009*fine;ao=.89+.11*joint','l+=var-.23*(1-joint)+.025*med;height=.22*joint+.025*med+.018*fine;ao=.83+.17*joint')
    art=once(art,'l-=.018*np.maximum(broad,0);height=.018*med+.011*fine','l-=.06*np.maximum(broad,0);l+=.035*med;height=.045*med+.024*fine')
    art=once(art,'l=.91+.045*broad+.025*med; height=.005*med','l=.85+.07*broad+.048*med+.035*fine; height=.035*med+.025*fine')
    art=once(art,'dx=(np.roll(height,-1,1)-np.roll(height,1,1))*.7;dy=(np.roll(height,-1,0)-np.roll(height,1,0))*.7','dx=(np.roll(height,-1,1)-np.roll(height,1,1))*2.2;dy=(np.roll(height,-1,0)-np.roll(height,1,0))*2.2')
    # Refine roof silhouettes: physical curved cap tiles along eaves and hip/ridge lines;
    # restrained step courses, deep eaves and rooftop chimneys; no added gameplay obstacles.
    art=once(art,'    # Rounded ridge and eave profile.', '''    # Layered tile courses. The roof underlay remains continuous, and each cap is a small curved strip.
    for side in [-1,1]:
        xx=x+side*(w/2+.20)
        for k in range(max(4,int(d/.48))):
            yy=c+(e-c)*(k+.5)/max(4,int(d/.48))
            rod((xx,yy-.20,z+.045),(xx-side*.58,yy-.20,z+.045+h*.58/(w/2+.20)),.085,mat,6)
        for j in range(1,5):
            q=j/5;xx=x+side*(w/2+.20)*(1-q);zz=z+h*q+.025
            rod((xx,c+hip*q,zz),(xx,e-hip*q,zz),.027,'Terracotta dark',6)
    # Rounded ridge and eave profile.''')
    # Less repetitive facades: projecting cornice, recessed entrance surrounds, colored shutters and varied bands.
    art=once(art,'    if not flat:roof(x,y,top,w,d,1.25+w*.16,hip)', '''    if not flat:
        box(x,y,top-.43,w+.20,d+.20,.13,STONE);box(x,y,top-.25,w+.40,d+.40,.14,STONE)
        roof(x,y,top,w,d,1.1+w*(.11+.045*(style%3)),hip)
        if style%3==0:
            # Decorative attic belvedere, below the main ridge where possible.
            bx=x-w*.19;by=y+d*.18;zz=top+(.65 if hip else .85)
            box(bx,by,zz,1.15,1.25,1.08,wall);box(bx,by,zz+1.08,1.30,1.40,.12,STONE)
            roof(bx,by,zz+1.20,1.15,1.25,.42,.3)
''')
    # New detailed outer buildings replace coarse distant shells; footprint is inherited.
    insert='''
# Phase 04 curated outer waterfront row, exact legacy footprints, reduced repetitive height.
legacy_outer04 = '''+repr(selected)+'''
for j,x,z,w,d,h,style in legacy_outer04:
    y=-z; top=-23+h-(1.4 if j%3==0 else .0)
    col=['Cream limewash','Rose limewash','Golden limewash','Sage limewash'][style]
    name=f'24_Legacy_{j:03d}'
    building(name,x,y,w,d,-23,top,col,style,False,True,min(d*.23,1.7) if j%2 else 0,False,True)
    # Lower arcaded plinth and wall courses anchor the town into the promenade.
    box(x,y,-23,w+.24,d+.24,.45,'Weathered seawall')
    for k in range(1,max(1,int((top+23)/5))):box(x,y,-23+k*5,w+.08,d+.08,.08,STONE)
'''
    art=once(art,'# Small chapel / bell tower',insert+'\n# Small chapel / bell tower')
    # A more finely divided umbrella silhouette, rather than a few inflated ellipsoids.
    art=once(art,"rod(fork,b,.075,WOOD,9,.04);ellipse(*b,h*.30,h*.23,h*.145,'Pine leaf' if i%2 else 'Pine light',i,n=16,rows=8)","""rod(fork,b,.075,WOOD,9,.04)
        for k in range(4):
            a=k*2.399+i;tip=b+np.array([math.cos(a)*h*.105,math.sin(a)*h*.10,h*(.018+.016*(k%2))]);rod(b,tip,.027,WOOD,6,.014)
            ellipse(*tip,h*.16,h*.145,h*.095,'Pine leaf' if (i+k)%3 else 'Pine light',i+k,n=12,rows=7)""")
    art=once(art,"rod(fork,b,.05,WOOD,8,.028);ellipse(*b,h*.23,h*.21,h*.21,'Olive leaf',i,n=14,rows=8)","""rod(fork,b,.05,WOOD,8,.028)
        for k in range(3):
            t=k*2.399+i;tip=b+np.array([math.cos(t)*h*.09,math.sin(t)*h*.09,h*.04]);rod(b,tip,.022,WOOD,6,.011);ellipse(*tip,h*.13,h*.11,h*.13,'Olive leaf',i+k,n=12,rows=7)""")
    # Existing boats receive fittings and taut rigging, keeping their actual placements.
    art=once(art,'    rod(P(0,0,.42),P(0,0,4.8),.048,WOOD,10)', '''    rod(P(0,0,.42),P(0,0,4.8),.048,WOOD,10)
    for side in [-1,1]:
        rod(P(0,0,4.72),P(side*.76,1.5,.42),.012,IRON,6)
        for a in [-1.4,.4,1.6]:rod(P(side*.78,a,.4),P(side*.78,a,.61),.022,IRON,6)
        rod(P(side*.78,-1.4,.61),P(side*.78,1.6,.61),.014,IRON,6)
    rod(P(0,0,4.72),P(0,-2.62,.42),.013,IRON,6)
    face([P(-.46,.65,.41),P(.46,.65,.41),P(.46,1.48,.41),P(-.46,1.48,.41)],'White enamel')''')
    art=once(art,"'status':'R2 geometry repair and DCC handoff; Blender not executed'","'status':'Phase 04 original authored reconstruction; no Blender or third-party assets'")
    (D/'build_scene.py').write_text(art);run(sys.executable,str(D/'build_scene.py'))
    pack=(D/'pack.py').read_text();pack=once(pack,'9e5af47f1a53024d6a84fdf5b5d5da31d27cec7ae52c9e02737b8dc788644525',sha(D/'Marina_di_Aurelia.glb'))
    # 512 base / 256 normal+ORM throughout the imported asset library.
    pack=once(pack,"size=256 if kind=='base' else 128", "size=512 if kind=='base' else 256")
    (D/'pack.py').write_text(pack);run(sys.executable,str(D/'pack.py'))
    report=json.loads((D/'pack-report.json').read_text()); accepted=[int(n.split('_')[-1]) for n in report['objects'] if n.startswith('24_Legacy_')]
    assert accepted, 'No outer replacements accepted'
    # Extend the original art-only span filter: record exact legacy calls without changing RNG or physics.
    # A replacement is removed only if its imported asset survived the protected-envelope filter.
    build=(D/'build.py').read_text()
    build=once(build,'const scenicFootings30=[];function tiledHouse(x,z,w,d,h,style){','const scenicFootings30=[],outerSpans04=[];let houseIndex04=0;function tiledHouse(x,z,w,d,h,style){const i=houseIndex04++,a=vertices.length;try{return tiledHouse04(x,z,w,d,h,style);}finally{outerSpans04.push([i,a,vertices.length]);}}function tiledHouse04(x,z,w,d,h,style){')
    build=once(build,'mark(marinaStart,marinaEnd);','mark(marinaStart,marinaEnd);\nconst accepted04=new Set('+json.dumps(accepted)+');for(const [i,a,b] of outerSpans04)if(accepted04.has(i))mark(a,b);')
    (D/'build.py').write_text(build);run(sys.executable,str(D/'build.py'))
    refine=(D/'refine.py').read_text()
    refine=once(refine,'52ecdbade36bf2faa963fc8d61898c9fa18c6d7a4867d66f82fc3bb3faac9c8a',sha(D/'skyline3-marina.html'))
    refine=once(refine,'15dcf3a4a14974572f85554511a6c8e3f245cedf00af209c7af4188321de0893',sha(D/'bundle.json'))
    refine=once(refine,'MARINA · COASTAL REFINEMENT','MARINA · AURELIA WATERFRONT')
    (D/'refine.py').write_text(refine);run(sys.executable,str(D/'refine.py'))
    for old,new in [('Marina_di_Aurelia.glb','Marina_di_Aurelia_R4.glb'),('scene_manifest.json','scene-manifest-r4.json'),('bundle.json','bundle-unbaked-r4.json'),('bundle-r3.json','bundle-r4.json'),('refine-report.json','refine-report-r4.json'),('skyline3-marina-r3.html','skyline3-marina-r4.html'),('build_scene.py','art-r4.py'),('pack.py','pack-r4.py'),('build.py','build-r4.py'),('refine.py','bake-r4.py')]:shutil.copyfile(D/old,R/new)
    (R/'replacement-report-r4.json').write_text(json.dumps({'selected':selected,'accepted':accepted,'omitted':report['omitted'],'source_parent_sha256':sha(R/'skyline3-marina-r3.html')},indent=2))
    print('Accepted replacement IDs:',accepted,flush=True)
