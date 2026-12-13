#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec2 vUV;
uniform vec4 scene;
uniform vec4 move;
uniform vec4 info;
uniform vec2 look;
float sq(float x){return x*x;}
float line(float x,float w){return exp(-sq(x/w));}
float fuse(float a,float b,float k){
 float h=max(k-abs(a-b),0.)/k;
 return max(a,b)+h*h*h*k/6.;
}
float bulb(vec2 q,float r){return r*r-dot(q,q);}
float rivulet(vec2 q,float r,float w,float bend){
 float y=min(q.y,0.);
 float stem=w+(r-w)*exp(-sq(y/(r*1.65)));
 float x=q.x-bend*(1.-cos(2.55*y));
 return stem*stem-x*x-sq(max(q.y,0.));
}
float field(vec2 q){
 float t=scene.x,p=scene.y,sz=move.z,flow=move.w;
 float y=q.y;
 float pool=info.z;
 float phase=t*.78+p*1.94;
 float neck=exp(-sq((p-1.)*2.45));
 float split=exp(-sq((p-2.)*2.62));
 float pull=neck*.57+flow*.67+.57*pool;

 float behind=clamp(-y*.219,0.,1.);
 float shift=info.x*(cos(3.14159*(p-behind*flow))-cos(3.14159*p));
 q.x-=shift*(1.-smoothstep(-.94,-.08,y));
 q.x+=.16*neck*sin(3.2*y+.27*t);
 q.x-=.134*split;
 q.x-=look.x*.125+.077*sin(phase+y*2.1)+.047*cos(y*3.-.6*phase);
 float x=q.x;
 // Stretch of the neck and its leading drop
 float a=.34-.054*flow-.12*pool-.073*split+.034*sin(phase*1.7);
 float b=.104-.04*pull+.026*cos(phase-4.1*y)+.037*line(y+1.5,.4);
 float d=rivulet(q,a,b,.085);
 float yy=y+1.24+.085*sin(phase)+.61*pull;
 float shoulder=.432+.055*cos(phase*1.33)-.173*pull;
 float wave=y+1.91+.127*cos(t)+.54*pull;
 float body=shoulder*shoulder-sq((x+.05*sin(phase))*1.12)-sq(yy*.88);
 d=fuse(d,body,.277);
 d=fuse(d,sq(.43+.055*cos(phase+.4))-sq(x-.11)-sq(wave*.58),.21);
 // Split curtains of molten material
 float left=.632+.013*neck+.095*sin(t+p*2.)+.07*sin(2.6*y-phase);
 float right=.563+.115*cos(phase*1.31)+.071*cos(y*3.1+.73*phase);
 float ly=y+.52-.52*split+.94*neck+.21*pool+.147*sin(t*1.3+p*2.6)+.13*flow;
 float ry=y+.61+.71*pool+.4*split+.79*neck+.22*cos(t*.85+p*3.7)-.27*flow;
 float l=rivulet(vec2(x+left,ly),.156+.079*split+.035*sin(phase),.066+.038*sin(4.*ly-phase),-.062);
 float drip=rivulet(vec2(x-right,ry),.196+.04*sin(phase-.9),.082+.034*cos(ry*4.1-1.6*t),.048);
 d=fuse(d,l,.055);
 d=fuse(d,drip,.071);
 d=fuse(d,.086-sq(x+.409)-sq((yy-.023)*.83),.09);
 d=fuse(d,.11-sq(x-.432)-sq((yy+.22)*.95),.11);
 // Asymmetrical buildup at the source
 d=fuse(d,.163-sq(x+.32+.07*cos(t))-sq(.74*(y+2.13+pull*.5)),.135);
 d=fuse(d,.062-sq(x-.752)-sq(.57*(y+1.58+.64*pull+.14*sin(phase))),.045);
 d=fuse(d,.039-sq(x+.82)-sq(.65*(y+1.37+.52*pull+.17*cos(phase))),.04);
 // Surface tension and satellite droplets
 float fall=fract(.122*t+.32*p+.27);
 d=fuse(d,bulb(vec2(x+left,ly-1.05*fall*fall),.089*sin(3.14159*fall)),.005);
 float fall2=fract(.16*t+.35*p+.48);
 d=fuse(d,bulb(vec2(x-right,ry-1.34*fall2*fall2),.067*sin(3.14159*fall2)),.006);
 d=max(d,bulb(vec2(x+.88+.06*sin(phase),y+.32-.08*cos(t*1.54)),.042));
 d=max(d,bulb(vec2(x-.84,y+.22+.125*sin(t)),.071));
 d=max(d,bulb(vec2(x-.79,y+.04+.12*sin(t)),.022));
 // The last drop spreads out into a puddle
 vec2 pond=vec2(q.x*.26,y-.313+.014*sin(7.*x+phase));
 d=fuse(d,.052*pool*pool-dot(pond,pond)-.33*(1.-pool),.053);
 d=fuse(d,.019*pool-sq((x-.59)*.38)-sq(y-.37)-.32*(1.-pool),.023);
 return d;
}
void main(){
 float t=scene.x,p=scene.y,sz=move.z;
 vec2 q=((vec2(vUV.x,-vUV.y)*.5+.5)*scene.zw-move.xy)/sz;
 float x=q.x,y=q.y;
 float d=field(q);
 float z=sqrt(max(d,.0000001));
 float aa=max(fwidth(d),.00001);
 float coverage=smoothstep(-aa*.47,aa*.47,d);
 if(d<-.5*aa)discard;
 float h=info.y*.29;
 vec3 n=normalize(vec3(d-field(q+vec2(h,0.)),field(q+vec2(0.,h))-d,2.*z*h));
 vec3 P=vec3(x,-y-.72,z);
 n.xy+=.055*sin(vec2(6.*x+3.1*y-1.1*t,5.*y-1.5*t+1.7*x))+.022*sin(10.*P.xy-1.4*t);
 n=normalize(n);
 float oc=.87+.13*smoothstep(.03,.25,z);
 vec3 v=normalize(vec3(-.14*P.xy,1.));
 if(dot(n,v)<0.)n=-n;
 float f=clamp(dot(n,v),0.,1.);
 vec3 r=reflect(-v,n);
 float waveMix=sin(.7*t+P.y*3.+P.x*1.9);
 float k=.46*r.y-.21*r.x+.32*P.x+.19*P.y+.12*waveMix+.23*r.z;
 float m=.6+.42*sin(4.5*k+t+1.6*n.x);
 vec3 lavender=vec3(.61,.49,.99);
 vec3 c=mix(lavender,vec3(.12,.11,.93),m);
 c=mix(c,vec3(.18,.88,1.),smoothstep(.15,.83,sin(5.*k+2.*r.x+1.1+t))*.73);
 c=mix(c,vec3(1.,.47,.78),smoothstep(.12,.95,cos(4.*k-1.6*r.z+t))*.91);
 c=mix(c,vec3(1.,.79,.57),smoothstep(.62,1.,sin(3.5*k-2.2*r.x+t-.6))*.96);
 float light=r.y+.76*r.x+.32*sin(2.8*r.z+.54*t)+.18*P.x;
 float u=r.x-.41*r.y+.31*r.z+.14*cos(t);
 c=mix(c,vec3(.93,.88,1.),.29*line(light+.06,.57)+.16*f);
 c*=.76+.23*oc+.11*n.y;
 c*=1.-.49*line(light+.52,.16)-.29*line(u-.63,.135);
 c+=vec3(.18,.21,.23)*line(light+.31,.085);
 c+=vec3(.3,.18,.12)*line(u-.78,.055);
 // Reflections of the studio's curved softboxes
 float box=smoothstep(.0,.16,light-.44)*(1.-smoothstep(.63,.82,light));
 c=mix(c,vec3(1.,1.,1.),box*(.21+.53*smoothstep(-.4,.51,r.z)));
 c+=vec3(.94,.99,1.)*(line(light-.47,.023)*.48+line(light-.42,.009)*.19)*smoothstep(-.6,.55,r.z);
 c+=vec3(.72,.86,1.)*(.62*line(u+.54,.062)+.42*line(u+.63,.012))*smoothstep(-.4,.5,r.y);
 c+=vec3(1.,.85,.79)*.72*line(light+.76,.039)*smoothstep(-.7,.3,-r.x);
 c+=vec3(1.)*.56*line(u-.37,.024)*smoothstep(-.3,.73,-r.y);
 c*=1.-.48*line(f-.19,.092);
 c+=vec3(.69,.85,1.)*.74*line(f-.075,.047);
 c+=vec3(1.,.86,.99)*.38*line(f-.37,.047);
 c=mix(c,vec3(.27,.17,.58),.48*(1.-oc));
gl_FragColor=vec4(c*coverage,coverage);}
