const vertexShader = `
attribute vec3 aSphere;
attribute vec3 aScatter;
attribute float aSize;
uniform mat4 uProjection;
uniform mat4 uView;
uniform float uScatter;
uniform float uTime;
uniform float uPixelRatio;
varying float vFade;
void main(){
  vec3 p=mix(aSphere,aScatter,uScatter);
  float drift=sin(uTime*0.22+aSphere.y*3.0)*0.012*(1.0-uScatter);
  p.x+=drift; p.z+=cos(uTime*0.18+aSphere.x*3.0)*0.012*(1.0-uScatter);
  vec4 view=uView*vec4(p,1.0);
  gl_Position=uProjection*view;
  gl_PointSize=clamp(aSize*uPixelRatio*(1.0+uScatter*.18)*(2.5/max(1.0,-view.z)),1.0,4.2);
  vFade=1.0-uScatter*.34;
}`;
const fragmentShader = `
precision mediump float;
varying float vFade;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;float alpha=(1.0-smoothstep(.28,.5,d))*vFade;gl_FragColor=vec4(.165,.165,.165,alpha);}`;
function shader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null;}return s;}
function program(gl){const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,vertexShader));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,fragmentShader));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;return p;}
export function initParticles(canvas,stage,reducedMotion=false){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});if(!gl)return ()=>{};
 const prog=program(gl);if(!prog)return ()=>{};gl.useProgram(prog);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 const mobile=matchMedia('(max-width: 700px)').matches;const count=mobile?18000:60000;
 const sphere=new Float32Array(count*3),scatter=new Float32Array(count*3),sizes=new Float32Array(count);
 const golden=Math.PI*(3-Math.sqrt(5));
 for(let i=0;i<count;i++){
  const y=1-(i/(count-1))*2;const r=Math.sqrt(1-y*y);const theta=golden*i;
  const x=Math.cos(theta)*r,z=Math.sin(theta)*r;
  sphere.set([x*.83,y*.83,z*.83],i*3);
  // Deterministic outward dispersion keeps the scroll animation reversible and stable.
  const spread=1.8+(Math.sin(i*12.9898)*.5+.5)*2.5;
  const j=(Math.sin(i*78.233)*.5+.5-.5)*.25;
  scatter.set([x*(spread+j)+Math.sin(i*2.1)*.22,y*(spread+j)+Math.cos(i*.7)*.18,z*(spread+j)],i*3);
  sizes[i]=.65+(i%7)*.075;
 }
 function buffer(data,size,name){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const loc=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);}
 buffer(sphere,3,'aSphere');buffer(scatter,3,'aScatter');buffer(sizes,1,'aSize');
 const loc={projection:gl.getUniformLocation(prog,'uProjection'),view:gl.getUniformLocation(prog,'uView'),scatter:gl.getUniformLocation(prog,'uScatter'),time:gl.getUniformLocation(prog,'uTime'),pixel:gl.getUniformLocation(prog,'uPixelRatio')};
 let width=0,height=0,scroll=0,visible=true,raf=0,start=performance.now();
 const resize=()=>{const rect=stage.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,mobile?1.25:1.6);width=Math.max(1,Math.floor(rect.width*dpr));height=Math.max(1,Math.floor(rect.height*dpr));canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.uniform1f(loc.pixel,dpr);};
 const observer=new ResizeObserver(resize);observer.observe(stage);resize();
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!document.hidden)startLoop();},{threshold:0});io.observe(stage);
 const onScroll=()=>{const r=stage.getBoundingClientRect();const vh=innerHeight;scroll=Math.max(0,Math.min(1,(vh-r.top)/(vh+r.height*.62)));};
 if(!reducedMotion){addEventListener('scroll',onScroll,{passive:true});onScroll();}
 function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);}
 const view=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,-2.9,1]);
 function frame(now){raf=0;if(!visible||document.hidden)return;const t=reducedMotion?0:(now-start)/1000;const eased=scroll*scroll*(3-2*scroll);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniformMatrix4fv(loc.projection,false,perspective(.85,width/Math.max(1,height),.1,100));gl.uniformMatrix4fv(loc.view,false,view);gl.uniform1f(loc.scatter,eased);gl.uniform1f(loc.time,t);gl.drawArrays(gl.POINTS,0,count);if(!reducedMotion)raf=requestAnimationFrame(frame);}
 function startLoop(){if(!raf&&visible&&!document.hidden){if(reducedMotion)frame(start);else raf=requestAnimationFrame(frame);}}document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else startLoop();});startLoop();
 return ()=>{cancelAnimationFrame(raf);observer.disconnect();io.disconnect();removeEventListener('scroll',onScroll);};
}
