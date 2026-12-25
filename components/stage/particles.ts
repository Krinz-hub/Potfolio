import * as T from "three";

// Capture the lit objects, including the type, in a small area around the
// podium. The GPU can then sample their silhouettes without pixel readbacks.
const width = 8,
  height = 6;
const breakup = `
  uniform float amount;
  float hash(vec2 p) {
    vec3 a = fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  // A rippling front travels from the top of the object to the floor.
  float phase(vec2 p) {
    float boundary = .63*(1.-p.y) + .055*sin(p.x*20.+p.y*7.)
                    + .032*cos(p.x*45.-p.y*17.) + .095;
    return (amount - boundary)*4.5;
  }
`;

export function particlePass(renderer: T.WebGLRenderer) {
  const target = new T.WebGLRenderTarget(1024, 768);
  // Store output in display space, like the final canvas.
  target.texture.colorSpace = T.SRGBColorSpace;
  const model = target.clone();
  const camera = new T.PerspectiveCamera(
    T.MathUtils.radToDeg(2 * Math.atan(3 / 16)),
    width / height,
    0.1,
    80,
  );
  camera.position.z = 16;
  const layer = new T.Scene();
  const uniforms = {
    art: { value: target.texture },
    amount: { value: 0 },
    night: { value: 1 },
    size: { value: 1 },
    bounds: { value: new T.Vector3() },
    spin: { value: 1 },
    media: { value: false },
    sculpture: { value: false },
    model: { value: model.texture },
    letters: { value: false },
    mask: { value: null as T.Texture | null },
  };
  const solid = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
      uniform vec3 bounds;
      varying vec2 origin;
      void main(){
        origin=uv;
        gl_Position=vec4(position.xy*bounds.xy+vec2(0.,bounds.z),0.,1.);
      }`,
      fragmentShader:
        breakup +
        `
      uniform sampler2D art;
      varying vec2 origin;
      void main(){
        vec4 c = texture2D(art,origin);
        if (c.a<.001) discard;
        float edge = phase(origin)+.36*(hash(floor(origin*vec2(480.,360.)))-.5);
        if (edge>0.) discard;
        c.rgb=mix(c.rgb,vec3(1.,.32,.055),.55*smoothstep(-.16,0.,edge));
        gl_FragColor=c;
        #include <colorspace_fragment>
      }`,
    }),
  );
  solid.frustumCulled = false;
  layer.add(solid);
  const geometry = new T.BufferGeometry();
  // A staggered grid gives even coverage with no visible stripes.
  const samples = [];
  for (let j = 0; j < 360; j++)
    for (let i = 0; i < 480; i++) {
      samples.push(
        (i + Math.random()) / 480,
        (j + Math.random()) / 360,
        Math.random(),
      );
    }
  geometry.setAttribute("position", new T.Float32BufferAttribute(samples, 3));
  const points = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader:
        breakup +
        `
      uniform sampler2D art;
      uniform vec3 bounds;
      uniform float size,night,spin;
      uniform bool media,sculpture,letters;
      uniform sampler2D model;
      float valueAt(vec2 p){
        vec4 sampleColor=texture2D(model,p);
        return sampleColor.a<.02 ? -1. : dot(sampleColor.rgb,vec3(.299,.587,.114));
      }
      uniform sampler2D mask;
      varying vec4 tint;
      void main(){
        vec2 uv0=position.xy;
        vec4 c=letters?texture2D(art,uv0):vec4(0.);
        bool objectPoint = sculpture && c.a<.03;
        if (objectPoint) c=texture2D(model,uv0);
        if (media && c.a<.03) c=texture2D(mask,uv0);
        float seed=position.z;
        float edge=phase(uv0)+.44*(seed-.5);
        if (c.a<.03 || (!objectPoint && edge<-.32)) {
          gl_Position=vec4(3.,3.,3.,1.);
          gl_PointSize=1.;
          tint=vec4(0.);
          return;
        }
        float r=hash(uv0);
        float a=hash(uv0.yx)*6.2831853;
        float t=smoothstep(0.,1.,edge*.68+amount*.36);
        float orbit=amount*spin*(1.25+r*.72);
        vec2 p=uv0*2.-1.;
        vec2 vortex=vec2(cos(a+orbit),sin(a+orbit));
        vec2 ring=vec2(.74,.21)*vortex*(.36+.72*seed);
        ring.y+=.18+.24*sin(2.*a+orbit)+.14*(r-.5);
        if(objectPoint) {
          // Keep the geometry readable during its own mechanical motion.
          // Shed a few points from its surface instead of replaying the vortex.
          t*=.44;
          ring=p+vortex*(.26+.4*r);
        }
        p=mix(p,ring,t);
        p+=sin(t*3.14159)*vec2(.18,.36)*vec2(sin(24.*r+orbit),cos(16.*seed+orbit));
        float depth=1.+.28*t*sin(a+orbit);
        gl_Position=vec4(p*bounds.xy*depth+vec2(0.,bounds.z),0.,1.);
        float spark=step(.94,seed);
        vec3 ink=mix(vec3(.009),vec3(.92),night);
        vec3 orange=vec3(1.,.17,.018);
        float opacity=smoothstep(.0,.09,amount)*smoothstep(-.32,.02,edge)*c.a;
        float radius=.70+.58*r;
        float accent=spark*.82;
        if(objectPoint) {
          // Trace edges in the lit model, including texture details like
          // the laptop terminal. Sparse points fill the flat surfaces.
          vec2 dx=vec2(.0026,0.),dy=vec2(0.,.0035);
          float lum=dot(c.rgb,vec3(.299,.587,.114));
          float contrast=max(max(abs(valueAt(uv0+dx)-lum),abs(valueAt(uv0-dx)-lum)),
                             max(abs(valueAt(uv0+dy)-lum),abs(valueAt(uv0-dy)-lum)));
          float outline=smoothstep(.045,.43,contrast);
          float density=.155+.51*sqrt(lum)+.8*outline;
          opacity=mix(.035,.96,smoothstep(seed-.08,seed+.08,density));
          radius=.65+.43*r+.45*outline;
          float highlighted=step(.19,c.r-c.g);
          accent=max(highlighted,spark*t);
          opacity=max(opacity,highlighted*.84);
        }
        vec3 color=mix(ink,orange,accent);
        tint=vec4(color,opacity*(1.-.86*t)*(.72+.28*r)*min(1.,size*size));
        gl_PointSize=max(1.,size*depth*radius);
      }`,
      fragmentShader: `
      varying vec4 tint;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.22,.5,d)));
        #include <colorspace_fragment>
      }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 1;
  layer.add(points);
  return {
    capture(scene: T.Scene, object = false) {
      renderer.setRenderTarget(object ? model : target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    },
    draw(
      amount: number,
      unit: number,
      viewY: number,
      night: boolean,
      spin: number,
      mask: T.Texture | null,
      sculpture: boolean,
      letters: boolean,
    ) {
      const w = renderer.domElement.clientWidth,
        h = renderer.domElement.clientHeight;
      uniforms.amount.value = amount;
      uniforms.sculpture.value = sculpture;
      uniforms.letters.value = solid.visible = letters;
      uniforms.media.value = !!mask;
      uniforms.mask.value = mask;
      uniforms.size.value =
        Math.max(0.84, unit * 0.0155 + 0.24) * renderer.getPixelRatio();
      uniforms.night.value = +night;
      uniforms.spin.value = spin;
      uniforms.bounds.value.set(
        (width * unit) / w,
        (height * unit) / h,
        1 - (2 * viewY) / h,
      );
      renderer.autoClear = false;
      renderer.render(layer, camera);
      renderer.autoClear = true;
    },
    dispose() {
      solid.geometry.dispose();
      solid.material.dispose();
      points.geometry.dispose();
      points.material.dispose();
      model.dispose();
      target.dispose();
    },
  };
}
