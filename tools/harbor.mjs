import {readFileSync} from 'node:fs';
export function harborPreview(html,kit=readFileSync('assets/harbor-kit-05.js','utf8')){
 if(html.includes('function harborHouse05('))throw Error('Harbor preview already applied');
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Harbor anchor invalid: '+a.slice(0,100));html=html.replace(a,()=>b)};
 once('function tiledHouse(x,z,w,d,h,style){',kit+'\nfunction tiledHouse(x,z,w,d,h,style){if(Math.abs(x)<48&&z>=-30){harborHouse05(x,z,w,d,h,style);return;}');
 once('if(clear)foliage(x+side*6,-23,z+5,treeH)','if(clear){if(Math.abs(x)<48&&z>=-30)harborTree05(x+side*6,-23,z+5,treeH);else foliage(x+side*6,-23,z+5,treeH)}');
 const old='quad([xx-1.1,-25.86,zz-2],[xx+1.1,-25.86,zz-2],[xx+.7,-25.86,zz+2.8],[xx-.7,-25.86,zz+2.8],ivory);column(xx,-25.8,zz,.06,4.6,P.dark,6);tri([xx,-21.2,zz],[xx,-25.5,zz],[xx,-25.5,zz+2.5],i%2?P.cream:ivory);tri([xx+.03,-22.0,zz],[xx+.03,-25.5,zz],[xx+.03,-25.5,zz-1.8],P.white)';
 once(old,'harborBoat05(xx,zz,i)');
 return html;
}
