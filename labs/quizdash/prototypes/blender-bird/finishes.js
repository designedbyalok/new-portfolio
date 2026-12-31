// All tailoring lives in the undeformed garment coordinates. It follows cloth and skinning.
// Smooth edges by the pixel footprint so fine thread disappears cleanly at icon size.
export const thread = `
float bandAt(float d, float halfWidth) {
  float a = max(.0004, .55*fwidth(d));
  return 1.-smoothstep(halfWidth-a,halfWidth+a,abs(d));
}
float stitchLine(float d,float along) {
  float fade = 1.-smoothstep(.006,.022,fwidth(along));
  return bandAt(d,.0032)*mix(.38,smoothstep(-.62,-.24,cos(along*248.)),fade);
}
float segment(vec2 p,vec2 a,vec2 b) {
  vec2 v=b-a;
  return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
}
vec3 wovenLabel(vec2 p, vec3 base) {
  vec2 q=abs(p)-vec2(.082,.06);
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.012;
  float aa=clamp(fwidth(d),.001,.018);
  float bolt=min(segment(p,vec2(.037,.05),vec2(-.038,0.)),min(segment(p,vec2(-.038,0.),vec2(.038,0.)),segment(p,vec2(.038,0.),vec2(-.037,-.05))));
  vec3 tag=mix(vec3(.009,.017,.048),vec3(1.,.58,.018),bandAt(bolt,.011));
  tag+=bandAt(d+.008,.002)*.082;
  return mix(base,tag,1.-smoothstep(-aa,aa,d));
}`
export const finish={
  pocket:`
    float drop=clamp((1.68-vO.y)/.43,0.,1.);
    float side=.335+.035*drop+.215*pow(smoothstep(.42,.92,drop),1.3)-abs(vO.x);
    float hem=.215-abs(vO.y-1.465);
    float threadMask=stitchLine(hem-.033,vO.x)+stitchLine(side-.042,vO.y+side*.24);
    diffuseColor.rgb*=1.-.25*bandAt(min(hem,side)-.044,.012);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.85,.69),.70*threadMask);
    diffuseColor.rgb=wovenLabel(vO.xy-vec2(0.,1.405),diffuseColor.rgb);`,
  rib:`
    float cuff=dot(vec2(abs(vO.x)-.64,vO.y-1.95),vec2(.3304,-.9439));
    diffuseColor.rgb*=1.-.36*bandAt(abs(cuff-1.055)-.044,.006);`,
  hoodie:`
    float waist=atan(vO.x,vO.z);
    diffuseColor.rgb*=1.-.32*bandAt(vO.y-1.225,.006)+.20*stitchLine(vO.y-1.208,waist*.75);`,
  shoe:`
    vec2 local=mat2(.9759,.2182,-.2182,.9759)*vec2(abs(vO.x)-.37,vO.z-.14);
    float toe=local.y-.30+1.30*local.x*local.x;
    float heel=-(local.y+.19)+.35*(vO.y-.20);
    float upper=smoothstep(.165,.205,vO.y);
    float seam=stitchLine(toe-.018,local.x)*upper+stitchLine(heel-.016,vO.y+local.x)*upper;
    float perforation=length(mod(local+vec2(.035,0.),.034)-.017);
    float holes=bandAt(perforation,.006)*step(.181,vO.y)*(1.-smoothstep(.068,.104,length(local-vec2(-.035,.336))));
    diffuseColor.rgb*=1.-.4*seam-.64*holes;
    if(vO.y>.414 && local.y>-.01)diffuseColor.rgb=wovenLabel(vec2(local.x+.01,vO.y-.469)*vec2(1.32,1.95),diffuseColor.rgb);`,
  sole:`
    float v=.9759*(vO.z-.14)+.2182*(abs(vO.x)-.37);
    float h=vO.y-.05*pow(smoothstep(.28,.55,v),2.);
    diffuseColor.rgb*=1.-.38*bandAt(h-.101,.006)-.25*bandAt(h-.142,.004);
    diffuseColor.rgb*=1.-.27*stitchLine(h-.122,v+abs(vO.x));`
}
