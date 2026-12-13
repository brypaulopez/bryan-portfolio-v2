// Analytic ray tracing of a triangular optical solid. Edge planes cut a small bevel
// between adjacent faces. The environment is a set of long photographic strip lights.
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float travel;
uniform float variant;
uniform float phase;

const float PI = 3.14159265;
const vec3 SKY = vec3(.011, .019, .039);
mat2 spin(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

vec3 toLocal(vec3 p) {
    p.xy = spin((variant < .5 ? -.12 : variant < 1.5 ? .27 : 2.97) + .055*pointer.y + travel*.13) * p.xy;
    p.yz = spin(.15 - .08*pointer.y + .14*travel) * p.yz;
    p.xz = spin((variant < .5 ? -.45 : variant < 1.5 ? .61 : -.37) + pointer.x*.21 + travel*(variant>1.5?.88:.39) + phase*.04) * p.xz;
    return p;
}
vec3 toWorld(vec3 p) {
    p.xz = spin(-((variant < .5 ? -.45 : variant < 1.5 ? .61 : -.37) + pointer.x*.21 + travel*(variant>1.5?.88:.39) + phase*.04)) * p.xz;
    p.yz = spin(-(.15 - .08*pointer.y + .14*travel)) * p.yz;
    p.xy = spin(-((variant < .5 ? -.12 : variant < 1.5 ? .27 : 2.97) + .055*pointer.y + travel*.13)) * p.xy;
    return p;
}
// Unit outward normals, symmetric optical wedge and two polished end faces.
vec4 plane(int i) {
    if (i==0) return vec4(0.,-1.,0.,.75);
    if (i==1) return vec4(.8660254,.5,0.,.75);
    if (i==2) return vec4(-.8660254,.5,0.,.75);
    if (variant>1.5) {
        // The immersion study uses a pointed cut. Its opposing faces taper
        // toward the same apex, unlike the parallel ends of the first two.
        vec3 n=vec3(i==3?.35:-.35,.39,i==3?1.:-1.);
        return vec4(n,.585)/length(n);
    }
    if (i==3) return vec4(0.,0.,1.,.40);
    return vec4(0.,0.,-1.,.40);
}
void cut(vec4 pl,vec3 ro,vec3 rd,inout float nearT,inout float farT,inout vec3 enterN,inout vec3 exitN) {
    float denom=dot(pl.xyz,rd), dist=pl.w-dot(pl.xyz,ro);
    if(abs(denom)<.00001){ if(dist<0.) farT=-10000.; return; }
    float t=dist/denom;
    if(denom<0. && t>nearT){nearT=t;enterN=pl.xyz;}
    if(denom>0. && t<farT){farT=t;exitN=pl.xyz;}
}
bool solid(vec3 ro,vec3 rd,out float nearT,out float farT,out vec3 enterN,out vec3 exitN) {
    nearT=-1000.;farT=1000.;enterN=vec3(0.);exitN=vec3(0.);
    for(int i=0;i<5;i++) {
        vec4 a=plane(i);
        cut(a,ro,rd,nearT,farT,enterN,exitN);
        for(int j=0;j<5;j++){
            if(j<=i || (i==3 && j==4))continue;
            vec4 b=plane(j);
            float len=length(a.xyz+b.xyz);
            cut(vec4((a.xyz+b.xyz)/len,(a.w+b.w-.027)/len),ro,rd,nearT,farT,enterN,exitN);
        }
    }
    return farT>max(nearT,0.);
}
float bar(float x,float w){return exp(-min(70.,x*x/(w*w)));}
vec3 environment(vec3 d){
    // Reflected vertical film lights and two horizontal ribbons. As the object
    // rotates their straight edges fold differently at every polished surface.
    float a=atan(d.z,d.x), y=d.y;
    float stripe=bar(sin(a+.95+.22*y),.11);
    vec3 col=SKY*.24+vec3(.005,.009,.022)*(.5+.5*y);
    col+=stripe*(.20+.80*bar(y-.24,.67))*vec3(.65,1.65,2.65);
    col+=bar(sin(a-.83-.32*y),.062)*vec3(2.6,2.75,3.)*(.24+.76*bar(y+.02,.62));
    col+=bar(y+.16+.16*sin(a*2.),.076)*vec3(.10,.26,.81);
    col+=bar(y-.47+.22*cos(a*2.),.031)*vec3(1.45,1.72,2.10);
    col+=bar(sin(a+.68+.28*y),.043)*vec3(1.25,.32,.20);
    col+=bar(sin(a-1.85+.35*y),.18)*vec3(.24,.09,.54);
    return col;
}
// Refracted rays see luminous slits at finite distances. A tilted beam
// crosses each rear face at a different angle, revealing the thickness.
vec3 studio(vec3 hit, vec3 dir) {
    vec3 c=environment(dir)*(variant>1.5?.34:.60);
    float t=(-2.65-hit.z)/min(-.001,dir.z);
    vec2 wall=(hit+dir*min(t,18.)).xy;
    if(dir.z<-.12) {
        float slope=wall.y+.13+wall.x*.42;
        float slit=bar(slope,.045);
        c+=mix(vec3(.46,.94,1.7),vec3(.14,.83,1.23),step(1.5,variant))*slit;
        c+=vec3(.07,.20,.52)*bar(slope,.20);
        c+=vec3(.33,.10,.55)*bar(slope+.16,.043);
        float broad=bar(wall.y-.73-wall.x*.26,.29);
        c+=vec3(.11,.22,.31)*broad;
        c+=vec3(.56,.76,1.1)*bar(wall.y-.46-wall.x*.26,.021);
    }
    return c;
}
float component(vec3 v,int ch){return ch==0?v.r:(ch==1?v.g:v.b);}
float traceChannel(vec3 p,vec3 dir,vec3 n,float index,int ch){
    float fres=.045+.955*pow(1.-max(0.,dot(-dir,n)),5.);
    float sum=fres*component(environment(toWorld(reflect(dir,n))),ch);
    float weight=1.-fres;
    vec3 ray=refract(dir,n,1./index);
    for(int bounce=0;bounce<5;bounce++){
        float lo,hi;vec3 front,back;
        if(!solid(p+ray*.001,ray,lo,hi,front,back))break;
        p+=ray*(hi+.001);
        weight*=exp(-hi*(ch==0?.26:ch==1?.13:.035));
        vec3 exitRay=refract(ray,-back,index);
        if(dot(exitRay,exitRay)>.1){
            float r=.047+.953*pow(1.-abs(dot(ray,back)),5.);
            sum+=weight*(1.-r)*component(studio(toWorld(p),toWorld(exitRay)),ch);
            weight*=r;
        }
        ray=reflect(ray,back);
        if(weight<.007)break;
    }
    return sum+weight*.05;
}
vec3 spectrum(float t){
    return mix(mix(vec3(.33,.12,1.),vec3(.13,.82,1.),smoothstep(0.,.42,t)),mix(vec3(.95,.83,.42),vec3(1.,.20,.19),smoothstep(.64,1.,t)),smoothstep(.42,.73,t));
}
void main() {
    vec2 uv=(2.*gl_FragCoord.xy-resolution)/resolution.y;
    float zoom = variant>1.5 ? 1.+travel*.61 : 1.+travel*.16;
    vec3 ro=vec3(.04,.19,variant>1.5?5.75:5.0)/zoom;
    vec3 rd=normalize(vec3(uv.x,uv.y-.017,-3.04));
    float lo,hi;vec3 front,back;
    vec3 o=toLocal(ro),d=toLocal(rd);
    vec3 color=vec3(.0004,.0011,.0035);
    // A horizontal incident slit, refracted spectral fan and faint ground caustic.
    float x=uv.x, y=uv.y, tilt=.025*pointer.y+travel*.04;
    float leftRay=y-.10+x*.105-tilt;
    float rightRay=y+.12+x*(.075-tilt);
    float source=bar(leftRay,.008+.015*abs(x))*smoothstep(.04,1.5,-x);
    color+=vec3(.20,.36,.50)*source+vec3(.016,.035,.065)*bar(leftRay,.12)*smoothstep(.05,1.4,-x);
    float spread=max(.012,.115*(x+.35));float band=rightRay/spread;
    float scatter=exp(-band*band*2.5)*smoothstep(-.26,.65,x)*exp(-.75*abs(x));
    color+=spectrum(clamp(band*.48+.5,0.,1.))*scatter*(variant<.5?.77:variant<1.5?.28:.78);
    // Light pools at the base, with a narrow core and several reflected streaks.
    float floorY=variant>1.5 ? -.78 : -.62;
    float foot=variant>1.5 ? -.13 : .24;
    if(variant>1.5){
        vec3 tip=toWorld(vec3(0.,1.48,0.));
        vec2 proj=(tip.xy-ro.xy)*3.04/(ro.z-tip.z);
        foot=proj.x;floorY=proj.y+.017;
    }
    float fx=x-foot, fy=y-floorY;
    float light=exp(-3.2*abs(fx));
    color+=vec3(.18,.57,1.)*bar(fy+fx*.15,.012+.045*abs(fx))*light;
    color+=vec3(.38,.21,.75)*bar(fy-fx*.11,.009+.03*abs(fx))*light;
    color+=vec3(.05,.21,.37)*bar(fy,.082)*exp(-3.*fx*fx);
    color+=vec3(.75,.94,1.)*bar(fy,.013)*bar(fx,.16);
    if(variant>1.5) {
        float flare=exp(-2.8*abs(fx)-3.6*abs(fy));
        color+=vec3(.09,.69,.86)*bar(fy+.28*fx,.012+.16*abs(fx))*flare;
        color+=vec3(.20,.56,.83)*bar(fy-.22*fx,.009+.10*abs(fx))*flare;
        color+=vec3(.12,.56,.71)*bar(fx+.44*fy,.009+.17*abs(fy))*flare*(1.-smoothstep(-.14,.08,fy));
        color+=vec3(.30,.24,.60)*bar(fy-.14*fx,.009+.02*abs(fx))*flare;
        color+=vec3(1.2,1.9,2.)*bar(fy,.021)*bar(fx,.042);
    }
    color+=vec3(.017,.035,.072)*exp(-2.*(x*x+(y+.42)*(y+.42)*3.));
    if(solid(o,d,lo,hi,front,back)){
        vec3 hit=o+d*lo;
        color=vec3(traceChannel(hit,d,front,1.48,0),traceChannel(hit,d,front,1.505,1),traceChannel(hit,d,front,1.54,2));
        color+=vec3(.002,.007,.020);
        if(variant>1.5)color*=vec3(.68,.92,.97);
    }
    color=pow(1.-exp(-1.4*color),vec3(.4545));
    float grain=fract(sin(dot(mod(gl_FragCoord.xy,251.),vec2(27.1,59.7)))*3512.43)-.5;
    gl_FragColor=vec4(clamp(color+grain*.012,0.,1.),1.);
}
