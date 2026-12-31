// A black hole whose light is code. Every ray is bent step by step, so the far side of the disc shows above and below.
(function (root) {
	const FS = `#version 300 es
precision highp float;precision highp int;
uniform vec2 res;uniform float t,D,F,el,az,roll,fade,wave,wa,body,open;uniform vec3 ink,vio;uniform sampler2D glyT;uniform highp usampler2D codT;out vec4 o;
const float PI=3.14159265,RI=2.55,dr=.30;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
/* one crossing of the disc: xy = where, dist = how far the eye is */
vec4 disc(vec2 X,float dist,vec3 right){float r=length(X),RO=3.+6.6*open;float q=(r-RI)/dr;float row=floor(q),v=q-row,rc=RI+(row+.5)*dr;
 float w=9.5*pow(rc,-1.5),ph=atan(X.y,X.x)+w*t+row*2.1,nc=floor(2.*PI*rc/(dr*.54)),u=fract(ph/(2.*PI))*nc,c=floor(u);u-=c;
 uint ch=texelFetch(codT,ivec2((int(c)+int(row)*37)&255,(int(row)*5+3)&63),0).r;float px=dr*F*res.y/dist,l=clamp(log2(64./(px*.62)),0.,4.5),g=0.,hal=0.;
 if(ch>0u){vec2 ce=vec2(mod(float(ch),16.),floor(float(ch)/16.)),p=(ce+clamp(vec2(u,1.-v),vec2(.03),vec2(.97)))/vec2(16.,6.);g=textureLod(glyT,p,l).r;hal=textureLod(glyT,p,5.).r;}
 float e=pow(RI/r,1.55)*smoothstep(RI,RI+.35,r)*smoothstep(RO,RO*.70,r),beam=pow(1.-.60*pow(rc,-.5)*dot(vec3(X.x,0.,X.y),right)/r,-3.);
 float hot=clamp(pow(RI/r,1.3)*beam,0.,3.),band=.45+.95*h1(row+5.),I=e*beam*band*(g*6.8+hal*.7)*(1.+wa*exp(-pow((r-RI-wave)/.8,2.)));
 float a=clamp(hot*.62,0.,1.);vec3 lo=vio*vec3(.45,.45,.9),k=a>.5?mix(vio*1.15,ink*1.1,(a-.5)*2.):mix(lo,vio*1.15,a*2.);return vec4(k*I,1.-.5*clamp(e*3.,0.,1.));}
void main(){vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;float cr=cos(roll),sr=sin(roll);uv=vec2(uv.x*cr-uv.y*sr,uv.x*sr+uv.y*cr);
 vec3 O=D*vec3(cos(el)*sin(az),sin(el),cos(el)*cos(az)),f=normalize(-O),R=normalize(cross(f,vec3(0.,1.,0.))),U=cross(R,f),d=normalize(f*F+R*uv.x+U*uv.y),p=O;
 float b=dot(p,d),q=b*b-dot(p,p)+121.;if(q<0.){o=vec4(0.);return;}p+=d*max(0.,-b-sqrt(q));vec3 L=cross(p,d);float h2=dot(L,L),tr=1.,n=0.;vec3 col=vec3(0.);bool in_=false;
 for(int i=0;i<110;i++){float r2=dot(p,p),r=sqrt(r2);if(r<1.03){in_=true;break;}if(r>11.2&&dot(p,d)>0.)break;float dt=clamp(.13*(r-.6),.045,1.2);d-=p*(1.5*h2/(r2*r2*r)*dt);vec3 m=p+d*dt;
  if(m.y*p.y<0.&&n<2.5){float k=p.y/(p.y-m.y);vec3 x=mix(p,m,k);float s=length(x);if(s>RI&&s<9.6){vec4 c=disc(x.xz,length(x-O)+n*3.,R);col+=tr*c.rgb;tr*=c.a;n+=1.;}}p=m;}
 float a=clamp(max(col.r,max(col.g,col.b)),0.,1.);vec3 k=col/max(max(col.r,max(col.g,col.b)),1e-4);a=pow(1.-exp(-a*1.7),1./1.7);
 float dark=in_?body*(1.-a):0.;o=vec4(k*a,a+dark)*fade;}`;
	root.DevlyHole = {
		create(canvas, { code, font }) {
			const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
			const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
			const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
			gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
			const U = {}, u = n => U[n] ??= gl.getUniformLocation(p, n), tex = (i, min, mag, wrap) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, mag], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
			const g = new OffscreenCanvas(512, 384).getContext('2d'); g.fillStyle = '#fff'; g.font = `46px ${font}, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i < 95; i++) g.fillText(String.fromCharCode(32 + i), (i % 16) * 32 + 16, (i >> 4) * 64 + 33);
			const px = g.getImageData(0, 0, 512, 384).data, a = new Uint8Array(512 * 384); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3]; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
			tex(0, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 512, 384, 0, gl.RED, gl.UNSIGNED_BYTE, a); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 5); gl.uniform1i(u('glyT'), 0);
			tex(1, gl.NEAREST, gl.NEAREST, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8UI, 256, 64, 0, gl.RG_INTEGER, gl.UNSIGNED_BYTE, code); gl.uniform1i(u('codT'), 1); gl.clearColor(0, 0, 0, 0);
			const S = { t: 0, D: 22, F: 2, el: .2, az: 0, roll: 0, fade: 1, wave: 0, wa: 0, body: 0, open: 1, ink: [.9, .92, 1], vio: [.36, .38, 1] };
			return { S, draw() { const w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h); gl.uniform2f(u('res'), w, h); for (const k in S) typeof S[k] === 'number' ? gl.uniform1f(u(k), S[k]) : gl.uniform3fv(u(k), S[k]); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
		},
	};
})(globalThis);
