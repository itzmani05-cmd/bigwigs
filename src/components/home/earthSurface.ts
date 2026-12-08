// Photographic Earth for the Global Delivery globe: one full-canvas WebGL pass
// that wraps NASA imagery on a sphere, with the same orthographic view as the
// 2D overlay so arcs and markers line up with the continents.
//
// Images are public domain, NASA Earth Observatory (Blue Marble, Black Marble).
import dayUrl from "@/assests/globe/earth-day.webp";
import nightUrl from "@/assests/globe/earth-night.webp";

export interface GlobeView {
  /** Centre and radius of the globe in CSS pixels. */
  cx: number;
  cy: number;
  radius: number;
  lat: number;
  lon: number;
}

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform sampler2D dayMap;
uniform sampler2D nightMap;
uniform vec2 resolution;
uniform vec2 centre;
uniform float radius;
uniform vec2 view;   // latitude, longitude in radians
uniform float drift; // cloud movement

const float PI = 3.14159265;
const vec3 SKY = vec3(0.43, 0.65, 0.95);

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p *= 2.13;
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 p = (vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) - centre) / radius;
  p.y = -p.y;
  float r = length(p);
  // Sunlight grazes from the upper left, slightly behind the globe.
  vec3 sun = normalize(vec3(-0.84, 0.36, -0.42));

  if (r > 1.0) {
    float side = 0.35 + 0.65 * clamp(dot(p / r, normalize(sun.xy)) * 0.5 + 0.5, 0.0, 1.0);
    float glow = exp(-(r - 1.0) * 26.0) * side * 0.85;
    gl_FragColor = vec4(SKY * glow, glow);
    return;
  }

  float depth = sqrt(1.0 - r * r);
  vec3 normal = vec3(p, depth);

  // Undo the view rotation to find this pixel's latitude and longitude.
  float y = p.y * cos(view.x) + depth * sin(view.x);
  float rz = -p.y * sin(view.x) + depth * cos(view.x);
  float x = p.x * cos(view.y) + rz * sin(view.y);
  float z = -p.x * sin(view.y) + rz * cos(view.y);
  vec2 uv = vec2(atan(x, z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(y, -1.0, 1.0)) / PI);

  vec3 land = texture2D(dayMap, uv).rgb;
  vec3 lights = texture2D(nightMap, uv).rgb;

  vec3 q = vec3(x, y * 1.9, z) * 3.1 + vec3(drift, 0.0, 0.0);
  float cloud = smoothstep(0.5, 0.82, fbm(q + 1.6 * fbm(q * 1.7)));

  float day = smoothstep(-0.12, 0.7, dot(normal, sun));

  // Night side: continents barely visible under moonlight, cities glowing warm.
  vec3 night = land * vec3(0.17, 0.22, 0.3) + vec3(0.012, 0.018, 0.03);
  float city = smoothstep(0.13, 0.65, max(lights.r, lights.g));
  night += vec3(1.0, 0.66, 0.38) * city * (1.0 - cloud * 0.6) * 1.15;
  night = mix(night, vec3(0.13, 0.17, 0.24), cloud * 0.4);

  vec3 lit = mix(land * vec3(0.8, 0.9, 1.08), vec3(0.88, 0.92, 0.97), cloud * 0.85);

  vec3 colour = mix(night, lit, day);

  // Atmosphere thickens towards the edge.
  float rim = pow(1.0 - depth, 2.6);
  colour = mix(colour, SKY * (0.35 + 0.85 * day), clamp(rim * (0.35 + day), 0.0, 1.0));

  float edge = smoothstep(1.0, 1.0 - 1.5 / radius, r);
  gl_FragColor = vec4(mix(SKY * 0.7, colour, edge), 1.0);
}
`;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

/** Returns null when WebGL is unavailable; the section then keeps its plain background. */
export function createEarthSurface(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uResolution = uniform("resolution");
  const uCentre = uniform("centre");
  const uRadius = uniform("radius");
  const uView = uniform("view");
  const uDrift = uniform("drift");
  gl.uniform1i(uniform("dayMap"), 0);
  gl.uniform1i(uniform("nightMap"), 1);

  const upload = (unit: number, image: HTMLImageElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  let ready = false;

  return {
    async load() {
      const [day, night] = await Promise.all([loadImage(dayUrl), loadImage(nightUrl)]);
      upload(0, day);
      upload(1, night);
      ready = true;
    },

    draw({ cx, cy, radius, lat, lon }: GlobeView, cssWidth: number, time: number) {
      if (!ready) return;
      const scale = canvas.width / cssWidth;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uCentre, cx * scale, cy * scale);
      gl.uniform1f(uRadius, radius * scale);
      gl.uniform2f(uView, (lat * Math.PI) / 180, (lon * Math.PI) / 180);
      gl.uniform1f(uDrift, time * 0.006);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
