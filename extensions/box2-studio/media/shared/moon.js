// A moon written in code. One WebGL2 pass, shared by the launch screen (in a worker) and by the Home page.
(function (root) {
	const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
	const FS = `#version 300 es
precision highp float;precision highp int;
uniform vec2 res;uniform float t,F,R,N,roll,tilt,wave,wa,night,day,flare,hole,edge,fade,stars,plain,logoK,name,hot,rnd;uniform vec3 C,sun,ink,vio,blu;uniform vec4 bars[15];uniform float col[15],row[7];uniform vec4 lg;uniform vec4 txr;
uniform sampler2D mapT,glyT,txtT;uniform highp usampler2D codT;out vec4 o;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 pal(uint k){return k==1u?vec3(.24,.62,1.):k==2u?vec3(.22,.92,.62):k==3u?vec3(.36,.28,1.):k==4u?vec3(.46,.46,.62):k==5u?vec3(.20,.19,.30):k==6u?vec3(1.,.52,.20):vec3(.86,.88,1.);}
vec3 toQ(vec3 p){float c=cos(tilt),s=sin(tilt);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);return vec3(p.y,p.x,p.z);}/* poles left and right: the lines run across */
float lit(vec3 q,vec2 uv,vec3 sq,float bump){vec3 m=textureLod(mapT,uv,0.).rgb;vec2 g=(m.rg-.5)/.9;float cl=max(length(q.xz),1e-4);vec3 e=vec3(q.z,0.,-q.x)/cl,n=vec3(-q.y*q.x,cl*cl,-q.y*q.z)/cl;vec3 k=normalize(q-e*g.x*bump-n*g.y*bump);return max(0.,dot(k,sq))*smoothstep(-.06,.05,dot(q,sq))*m.b*1.6;}
vec4 moon(vec3 d,float tt){vec3 w=(d*tt-C)/R,q=toQ(w),sq=toQ(sun);float cosv=max(0.,-dot(w,d));float la=asin(clamp(q.y,-1.,1.)),lo=atan(q.x,q.z)+roll;
 vec2 uv=vec2(lo/6.2831853+.5,la/3.14159265+.5);float L=lit(q,uv,sq,2.0);vec3 c=vec3(L*.42*day);
 float r=floor(lo/6.2831853*N);float dl=6.2831853/N,cw=dl*.5;/* rows wrap around, letters go along the axis */
 r=floor(lo/dl);float v=1.-(lo/dl-r),u=la/cw;float k=floor(u);u-=k;ivec2 id=ivec2(int(k+4096.)&255,int(r+4096.)*7&63);id.x=(id.x+int(mod(r,64.))*37)&255;uvec2 g=texelFetch(codT,id,0).rg;float cosl=max(cos(la),.05);
 if(g.r>0u&&cosl>.12){float px=R*dl*F*res.y/tt*cosl;float ch=float(g.r);vec2 cell=vec2(mod(ch,16.),floor(ch/16.));float lod=clamp(log2(64./(px*(.35+.65*cosv))),0.,4.);vec2 p=vec2(u,clamp((v-.5)*1.1+.5,0.,1.));p=clamp(p,vec2(.03),vec2(.97));float a=textureLod(glyT,(cell+p)/vec2(16.,6.),lod).r;a+=.30*textureLod(glyT,(cell+p)/vec2(16.,6.),min(lod+3.,5.)).r;
  float la2=(k+.5)*cw,lo2=(r+.5)*dl;vec3 qc=vec3(cos(la2)*sin(lo2-roll),sin(la2),cos(la2)*cos(lo2-roll));float Lc=lit(qc,vec2(lo2/6.2831853+.5,la2/3.14159265+.5),sq,2.6);
  float hh=h2(vec2(floor(k/9.),r));float ni=night*(hh>.42?.9:.16)*(.35+1.3*hh*hh)*smoothstep(.14,-.10,dot(qc,sq));float ang=acos(clamp(dot(w,normalize(vec3(0.,1.,-.15))),-1.,1.));float wv=exp(-pow((ang-wave)/.05,2.))*wa*5.+exp(-max(0.,wave-ang)*6.)*step(ang,wave)*wa;
  c+=a*(Lc*4.4*day*mix(ink,pal(g.g),plain)+ni*mix(vio,pal(g.g),.3)+wv*mix(ink,vio,.5));}
 float rim=pow(1.-cosv,4.);c+=rim*(.06+smoothstep(-.35,.6,dot(w,sun)))*vec3(.06,.10,.55);return vec4(c,1.);}
float cap(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;vec3 d=normalize(vec3(uv,-F));vec3 c=vec3(0.);float al=1.;
 float b=dot(C,d),q=dot(C,C)-R*R,D=b*b-q;float near=length(C-d*b),h=(near-R)/R;bool hit=D>0.&&b>0.;
 if(hit)c=moon(d,b-sqrt(D)).rgb;else{vec2 sp=d.xy/-d.z*62.;vec2 ip=floor(sp);float s=h2(ip);if(s>.90){vec2 f=fract(sp)-.2-.6*vec2(h2(ip+7.),h2(ip+13.));float br=pow(h2(ip+3.),7.)*5.+.10;c+=stars*br*exp(-dot(f,f)*420.)*vec3(.85,.9,1.1);}
  vec3 pn=normalize(d*b-C);float s2=.10+.9*smoothstep(-.6,.9,dot(pn,sun));c+=(exp(-h*26.)*.42+exp(-h*5.)*.06)*s2*vec3(.20,.30,1.25)*(plain<.5?1.:1.);}
 if(plain>.5&&flare>0.){vec2 fp=uv-lg.xy;/* the sun behind the edge */float y0=txr.x;vec2 g=vec2(uv.x,uv.y-y0);float r2=dot(g,g);c+=flare*(vec3(.9,.95,1.2)*.0011/(r2+.00016)+vec3(.12,.17,.95)*.030/(r2+.055)+vec3(.35,.45,1.3)*exp(-abs(g.y)*190.)*exp(-abs(g.x)*2.6)*.75);}
 if(logoK>0.){vec2 p=(uv-lg.xy)/lg.z;if(abs(p.x)<2.2&&abs(p.y)<2.2){float gl=0.;for(int i=0;i<15;i++){vec4 m=bars[i];int ri=int(floor((m.y+1.)*3.5));float k=row[ri];float on=clamp(k,0.,1.);if(on<=0.&&col[i]<2.5)continue;float x0=m.x,x1=mix(m.x+m.w,m.z,col[i]>2.5?1.:on);vec2 ce=vec2((x0+x1)*.5,-m.y),hf=vec2((x1-x0)*.5,m.w*.5);float dd=cap(p-ce,hf,col[i]>1.5&&col[i]<2.5?.035:min(m.w*.5,hf.x));float aa=1.5/(res.y*lg.z);float a=smoothstep(aa,-aa,dd);float fr=exp(-max(0.,k-1.)*5.)*step(.001,k);
    vec3 cc=col[i]<.5?ink*1.5:col[i]<1.5?vec3(.42,.45,1.1)*1.5:col[i]<2.5?blu*(mod(t,1.)<.62||hot>.01?3.:.5):vec3(.030,.030,.085)*(1.+on);if(col[i]<2.5)cc+=fr*vec3(1.1,1.2,2.6)+hot*vec3(1.2,1.25,2.);a*=logoK;c=mix(c,cc,a);gl+=(col[i]<2.5?1.:.0)*exp(-max(dd,0.)*9.)*(.05+fr*.35+hot*.5);}c+=gl*logoK*vec3(.16,.20,.95);}
  vec2 tp=(uv-txr.xy*vec2(0.,1.)-vec2(-txr.z*.5,0.))/vec2(txr.z,txr.w);tp=vec2((uv.x+txr.z*.5)/txr.z,(uv.y-txr.y+txr.w*.5)/txr.w);if(tp.x>0.&&tp.x<1.&&tp.y>0.&&tp.y<1.){vec4 s=texture(txtT,vec2(tp.x,1.-tp.y));float gw=textureLod(txtT,vec2(tp.x,1.-tp.y),4.5).a;float m=s.a;c=mix(c,s.rgb/max(s.a,.01)*(1.35+hot*2.5),m*logoK);c+=gw*logoK*vec3(.06,.08,.34)*(.5+hot*5.);}}
 vec2 e=uv*vec2(res.y/res.x,1.)*2.;c*=1.-.22*dot(e,e);
 if(hole>0.){float r=length(uv-mix(lg.xy,vec2(0.),smoothstep(.0,.55,hole)))-hole;float w=.004+hole*.05;c+=exp(-pow(max(r,0.)/w,1.))*vec3(.6,.7,2.6)*edge+exp(-abs(r)*26.)*vec3(.08,.12,.8)*edge;al=smoothstep(-.002,.004,r);}
 if(plain>.5){c=aces(c*.86);c=pow(c,vec3(1./2.2));c+=(h2(gl_FragCoord.xy+rnd*61.)-.5)*.016;o=vec4(c*al,al)*fade;}
 else{/* on the Home page: only light, so that it sits on any theme */float a=clamp(max(c.r,max(c.g,c.b)),0.,1.);a=pow(aces(vec3(a*1.1)).r,1./1.9);vec3 k=mix(ink,vio*1.3,clamp((c.b-c.r)*2.2/max(c.b,.02),0.,1.));o=vec4(k*a,a)*fade;}
}`;
	const MARK = [[-0.5541,-0.8571,0.35,0.2057,0],[-0.8373,-0.5714,-0.4769,0.2057,0],[-0.3919,-0.5714,-0.1427,0.2057,1],[-0.0577,-0.5714,0.8373,0.2057,3],[-0.9653,-0.2857,-0.4312,0.2057,0],[-0.3462,-0.2857,0.9653,0.2057,3],[-1.0,0.0,-0.38,0.2057,0],[-0.295,0.0,-0.145,0.2057,2],[-0.06,0.0,1.0,0.2057,3],[-0.9653,0.2857,-0.7751,0.2057,1],[-0.6901,0.2857,-0.4112,0.2057,0],[-0.3262,0.2857,0.9653,0.2057,3],[-0.8373,0.5714,-0.1227,0.2057,0],[-0.0377,0.5714,0.8373,0.2057,3],[-0.5541,0.8571,0.37,0.2057,0]];
	root.DevlyMoon = {
		MARK,
		/** opts: { map: ImageBitmap, code: Uint8Array, font: css family } */
		create(canvas, { map, code, font }) {
			const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
			const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
			const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
			gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
			const U = {}, u = n => U[n] ??= gl.getUniformLocation(p, n), tex = (i, f, wrap) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f === gl.NEAREST ? f : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; };
			tex(0, gl.LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map); gl.uniform1i(u('mapT'), 0);
			const gc = new OffscreenCanvas(16 * 32, 6 * 64), g = gc.getContext('2d'); g.fillStyle = '#fff'; g.font = `46px ${font}, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i < 95; i++) g.fillText(String.fromCharCode(32 + i), (i % 16) * 32 + 16, (i >> 4) * 64 + 33);
			tex(1, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); const px = g.getImageData(0, 0, 512, 384).data, a = new Uint8Array(512 * 384); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3]; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 512, 384, 0, gl.RED, gl.UNSIGNED_BYTE, a); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 5); gl.uniform1i(u('glyT'), 1);
			tex(2, gl.NEAREST, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8UI, 256, 64, 0, gl.RG_INTEGER, gl.UNSIGNED_BYTE, code); gl.uniform1i(u('codT'), 2);
			tex(3, gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.uniform1i(u('txtT'), 3);
			gl.uniform4fv(u('bars'), new Float32Array(MARK.flatMap(m => m.slice(0, 4)))); gl.uniform1fv(u('col'), new Float32Array(MARK.map(m => m[4]))); gl.clearColor(0, 0, 0, 0);
			const S = { F: 1.2, R: 1, N: 150, C: [0, 0, -3], sun: [0, 1, 0], ink: [.90, .92, 1], vio: [.36, .38, 1], blu: [.05, .075, 1], row: [0, 0, 0, 0, 0, 0, 0], lg: [0, 0, .1, 0], txr: [0, 0, 1, 1], roll: 0, tilt: 0, wave: -9, wa: 0, night: .5, day: 1, flare: 0, hole: 0, edge: 0, fade: 1, stars: 1, plain: 1, logoK: 0, name: 1, hot: 0, rnd: 0, t: 0 };
			return {
				gl, S,
				text(c) { gl.activeTexture(gl.TEXTURE3); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); },
				draw() { const w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h); gl.uniform2f(u('res'), w, h); for (const k in S) { const v = S[k], l = u(k); if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (k === 'row') gl.uniform1fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else gl.uniform4fv(l, v); } gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); },
			};
		},
	};
})(typeof self !== 'undefined' ? self : globalThis);
