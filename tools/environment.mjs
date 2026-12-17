// Phase 04: one coherent, deterministic afternoon lighting profile. Only renderer source is edited.
export function environmentPreview(html) {
 const start=html.indexOf('const worldVS='), end=html.indexOf('const shadowTex=',start);
 if(start<0||end<=start||html.includes('SKYLINE_ENVIRONMENT_04'))throw Error('Environment source boundary invalid');
 let shader=html.slice(start,end);
 function once(a,b){if(shader.split(a).length!==2)throw Error('Environment anchor invalid: '+a.slice(0,100));shader=shader.replace(a,()=>b);}
 // One sun direction for surface illumination, sky and shadow map.
 once('sun=normalize(vec3(-.48,.78,.40))','sun=normalize(vec3(-.69,.55,.47))');
 once('dot(dir,normalize(vec3(-.48,.78,.40)))','dot(dir,normalize(vec3(-.69,.55,.47)))');
 once('let light=[-.48,.78,.40]','let light=[-.69,.55,.47]');
 // More directional sunlight, cooler shadows, gentle reflected warmth, preserve course colors.
 once('vec3 hemi=mix(vec3(.21,.17,.13),vec3(.28,.39,.51),n.y*.5+.5)','vec3 hemi=mix(vec3(.20,.17,.15),vec3(.25,.36,.53),n.y*.5+.5)');
 once('vec3 lightCol=vec3(1.37,1.15,.88)','vec3 lightCol=vec3(1.38,1.11,.77)');
 once('(.20+.80*nl)*sh','(.09+.91*nl)*sh');
 once('vec3(.14,.08,.04)*(1.-sh)*max(0.,-n.y)','vec3(.20,.12,.07)*(1.-sh)*(.32+.68*max(0.,-n.y))');
 // Sea shares the sky palette, using broader waves and less conspicuous synthetic foam.
 once('vec3 skyColor=mix(vec3(.13,.33,.52),vec3(.66,.62,.43),horizon)','vec3 skyColor=mix(vec3(.035,.19,.40),vec3(.43,.57,.67),horizon)');
 once('vec3 sea=mix(vec3(.012,.13,.19),vec3(.024,.40,.34),coast)','vec3 sea=mix(vec3(.009,.065,.13),vec3(.018,.28,.24),coast)');
 once('sea*(1.+wave*.16)','sea*(1.+wave*.09)');
 once('vec3(2.8,2.05,1.13)*glint+vec3(.38,.57,.53)*foam*.52','vec3(2.6,1.85,.99)*glint+vec3(.29,.46,.43)*foam*.23');
 // Distance haze tends toward the same sky horizon instead of a disconnected beige band.
 once('vec3 haze=mix(vec3(.46,.48,.45),vec3(.25,.43,.62),smoothstep(-24.,16.,world.y));float fog=1.-exp(-pow(max(0.,d-12.)/145.,1.40));','vec3 haze=mix(vec3(.43,.57,.67),vec3(.25,.42,.60),smoothstep(-15.,35.,world.y));float fog=1.-exp(-pow(max(0.,length(cameraPos-world)-18.)/160.,1.55));');
 // Open Mediterranean sky with sparse, softer cirrus instead of repeated dense cloud patches.
 once('vec3 c=mix(vec3(.62,.54,.39),vec3(.025,.19,.52),smoothstep(-.13,.53,v))','vec3 c=mix(vec3(.43,.57,.67),vec3(.025,.145,.38),smoothstep(-.10,.55,v))');
 once('vec3(.35,.20,.07)*pow(sun,9.)+vec3(3.5,2.65,1.5)*smoothstep(.9994,.9998,sun)','vec3(.46,.22,.07)*pow(sun,12.)+vec3(4.0,2.8,1.4)*smoothstep(.9994,.9998,sun)');
 once('float veil=smoothstep(.53,.73,cloud)*smoothstep(.035,.18,v)*(1.-smoothstep(.65,.96,v));c=mix(c,vec3(1.16,1.03,.86),veil*.83)','float veil=smoothstep(.61,.80,cloud)*smoothstep(.045,.22,v)*(1.-smoothstep(.60,.95,v));c=mix(c,vec3(1.05,.94,.82),veil*.56)');
 return html.slice(0,start)+'// SKYLINE_ENVIRONMENT_04\n'+shader+html.slice(end);
}
