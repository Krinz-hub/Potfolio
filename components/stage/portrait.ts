import * as T from "three";

// Coordinates follow the outline of Dev's existing 800px portrait.
const outline =
  "M0 800Q4 682 47 653L120 611 179 589 201 564 244 548 254 516Q210 526 193 490Q230 506 232 468Q210 456 211 409Q224 352 220 321L230 326Q213 294 224 251Q229 214 266 205Q289 174 377 170Q425 148 510 189Q584 229 557 347L548 397Q595 379 566 450Q550 471 531 458L532 491 556 518 578 539 626 552 705 580Q783 603 800 782L800 800Z";

export function portrait(photo: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = c.height = 800;
  const ctx = c.getContext("2d")!;
  ctx.clip(new Path2D(outline));
  ctx.drawImage(photo, 0, 0, 800, 800);
  const pixels = ctx.getImageData(0, 0, 800, 800).data;
  const positions: number[] = [],
    params: number[] = [];
  const light = (i: number) =>
    (pixels[i] * 0.3 + pixels[i + 1] * 0.56 + pixels[i + 2] * 0.14) / 255;
  const bump = (x: number, y: number, w: number, h: number) =>
    Math.exp((-x * x) / (w * w) - (y * y) / (h * h));
  for (let y = 152; y < 800; y++)
    for (let x = 0; x < 800; x++) {
      const i = 4 * (y * 800 + x);
      if (!pixels[i + 3] || Math.random() > 0.59) continue;
      const v = light(i);
      const rim =
        x > 5 &&
        x < 794 &&
        y < 790 &&
        (!pixels[i - 17] || !pixels[i + 23] || !pixels[i - 16000 + 3]);
      const edge =
        x > 5 && x < 794 && y < 794
          ? Math.abs(v - light(i - 20)) + Math.abs(v - light(i - 16000))
          : 0;
      const u = x - 396;
      const depth =
        0.68 * bump(u, y - 390, 176, 268) +
        0.21 * bump(u, y - 460, 35, 60) +
        0.15 * bump(u, y - 544, 110, 62) -
        0.05 * bump(Math.abs(u) - 69, y - 393, 39, 24) +
        0.39 * bump(u, y - 790, 347, 196);
      const scatter = Math.random() ** 7;
      positions.push(
        (x - 398) * 0.00515 + (Math.random() - 0.5) * (0.01 + scatter * 0.125),
        (800 - y) * 0.00515 -
          0.9 +
          (Math.random() - 0.5) * (0.01 + scatter * 0.12),
        depth + (Math.random() - 0.5) * (0.07 + scatter * 0.3),
      );
      params.push(
        Math.min(1, Math.max(0, (v - 0.1) * 1.66)),
        Math.random(),
        rim ? 1 : Math.min(0.42, edge * 0.54),
      );
    }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geom.setAttribute("tone", new T.Float32BufferAttribute(params, 3));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      fade: { value: 0 },
      night: { value: 1 },
      size: { value: 1 },
      cursor: { value: new T.Vector2(-5, -5) },
    },
    vertexShader: `
      attribute vec3 tone;
      uniform float time,fade,night,size;
      uniform vec2 cursor;
      varying float alpha;
      void main(){
        vec3 p=position;
        float s=tone.y;
        float a=360.*s+time*.3;
        float f=clamp(fade*(.58+s*1.25),0.,1.);
        vec2 outwards=vec2(cos(a),sin(a));
        p.xy += outwards * (.004+f*f*2.8);
        p.y+=.015*sin(time*1.6+p.y*1.5)+f*(s-.45)*1.6;
        p.z+=f*5.*sin(s*100.);
        float influence=1.-smoothstep(.0,.49,length(p.xy-cursor));
        p.xy+=influence*influence*outwards*.23;
        p.z+=influence*s*.52;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        float lum=mix(1.-tone.x,tone.x,night);
        float coverage=clamp(.023+pow(lum,1.43)*.95+tone.z*.48,.04,1.);
        alpha=min(1.,size*size)*smoothstep(s-.07,s+.07,coverage)*(.64+.32*sin(132.4*s+time*1.7))*(1.-f);
        gl_PointSize=max(1.,size*(.65+.7*fract(56.31*s)+.28*tone.z));
      }`,
    fragmentShader: `
      uniform float night;
      varying float alpha;
      void main(){
        float d=length(gl_PointCoord-vec2(.5));
        gl_FragColor=vec4(mix(vec3(.035),vec3(.94),night),alpha*(1.-smoothstep(.33,.5,d)));
      }`,
  });
  return new T.Points(geom, material);
}
