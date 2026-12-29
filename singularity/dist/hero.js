(function () {
  var THEMES = {
    accretion: { cool: [0.42, 0.1, 0.03], warm: [1, 0.45, 0.1], hot: [1, 0.93, 0.8] },
    blue: { cool: [0.04, 0.18, 0.65], warm: [0.2, 0.55, 1], hot: [0.9, 0.95, 1] },
    aurora: { cool: [0.2, 0.08, 0.6], warm: [0.55, 0.3, 1], hot: [0.95, 0.9, 1] }
  };
  var HORIZON = 5.4, CORE = 7.6;
  var VS = "#version 300 es\nprecision highp float;in vec2 aCorner;in vec3 aSeed;uniform mat4 uProj,uView;uniform vec3 uCam,uCool,uWarm,uHot;uniform float uTime,uMorph,uCompression,uIntensity,uOrbit;out vec3 vColor;out float vAlpha;out vec2 vCorner;float turb(vec2 p,float t){return sin(p.x*.9+t)*.5+sin(p.y*1.1-t*.8)*.3+sin((p.x+p.y)*.7+t*1.3)*.2;}void main(){float r0=aSeed.x;float r=r0*uCompression;float a=aSeed.y+uTime*(1.5/sqrt(r0))*uOrbit;vec3 pos=vec3(cos(a)*r,aSeed.z,sin(a)*r);pos.y+=turb(pos.xz*.08,uTime*.3)*uMorph*4.;vec3 vd=normalize(uCam-pos);vec3 tg=vec3(-sin(a),0.,cos(a));float dop=dot(tg,vd);vec3 col=mix(uCool,uWarm,smoothstep(45.,12.,r));col=mix(col,uHot,smoothstep(14.,5.,r));vColor=col*(1.3+dop*.7)*uIntensity;vAlpha=smoothstep(5.2,7.6,r)*(1.-smoothstep(38.,50.,r))*.85;vCorner=aCorner;vec3 side=cross(tg,vd);side=length(side)>.001?normalize(side):vec3(0.,1.,0.);vec3 off=tg*aCorner.x*.62+side*aCorner.y*.085;gl_Position=uProj*uView*vec4(pos+off,1.);}";
  var FS = "#version 300 es\nprecision highp float;in vec3 vColor;in float vAlpha;in vec2 vCorner;out vec4 o;void main(){float ac=1.-vCorner.y*vCorner.y;float al=1.-vCorner.x*vCorner.x*.35;o=vec4(vColor,vAlpha*ac*al);}";
  var CVS = "#version 300 es\nprecision highp float;in vec2 aCorner;uniform mat4 uProj,uView;uniform vec3 uRight,uUp;uniform float uSize;out vec2 vCorner;void main(){vCorner=aCorner;vec3 p=uRight*aCorner.x*uSize+uUp*aCorner.y*uSize;gl_Position=uProj*uView*vec4(p,1.);}";
  var CFS = "#version 300 es\nprecision highp float;in vec2 vCorner;uniform mat4 uProj,uView;uniform vec3 uRight,uUp,uForward,uRim;uniform float uSize,uHorizon,uIntensity;uniform bool uGlow;out vec4 o;void main(){float d=length(vCorner)*uSize;if(uGlow){if(d<uHorizon)discard;float rim=pow(smoothstep(uSize,uHorizon,d),3.);gl_FragDepth=gl_FragCoord.z;o=vec4(uRim*rim*uIntensity*1.6,rim);}else{if(d>uHorizon)discard;float b=sqrt(max(uHorizon*uHorizon-d*d,0.));vec3 p=uRight*vCorner.x*uSize+uUp*vCorner.y*uSize+uForward*b;vec4 c=uProj*uView*vec4(p,1.);gl_FragDepth=(c.z/c.w)*.5+.5;o=vec4(0.,0.,0.,1.);}}";
  var BVS = "#version 300 es\nprecision highp float;in vec2 aCorner;out vec2 vUV;void main(){vUV=aCorner;gl_Position=vec4(aCorner,0.,1.);}";
  var BFS = "#version 300 es\nprecision highp float;in vec2 vUV;uniform float uAsp,uTime,uIntensity,uScale;uniform vec3 uCool,uWarm,uHot;out vec4 o;void main(){vec2 p=vec2(vUV.x*uAsp,vUV.y*1.35)/uScale;float d=length(p);float pulse=1.+.05*sin(uTime*.8);float halo=(exp(-d*d*1.3)*.5+exp(-d*2.4)*.32+exp(-d*7.)*.4)*pulse;vec3 col=mix(uCool,uWarm,smoothstep(1.5,.15,d));col=mix(col,uHot,smoothstep(.45,0.,d));o=vec4(col*halo*uIntensity*1.4,1.);}";

  function mount(hero, cv, opts) {
    opts = opts || {};
    var gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
    var fb = hero.querySelector("[data-hero-fallback]");
    function fail() { if (fb) fb.style.display = "block"; cv.style.display = "none"; return null; }
    if (!gl) return fail();
    function prog(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (a) {
        var s = gl.createShader(a[0]); gl.shaderSource(s, a[1]); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); p = null; return; }
        if (p) gl.attachShader(p, s);
      });
      if (!p) return null; gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    }
    var dp = prog(VS, FS), cp = prog(CVS, CFS), bp = prog(BVS, BFS);
    if (!dp || !cp || !bp) return fail();
    var small = matchMedia("(max-width:47.99rem)").matches;
    var N = small ? 4500 : 12000, q = 1, fN = 0, fT = 0;
    var seeds = new Float32Array(N * 3), i;
    for (i = 0; i < N; i++) { var r = 6.6 + Math.pow(Math.random(), 1.25) * 42; seeds[i * 3] = r; seeds[i * 3 + 1] = Math.random() * 6.2832; seeds[i * 3 + 2] = (Math.random() - 0.5) * (8 / r); }
    var cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    var dv = gl.createVertexArray(); gl.bindVertexArray(dv);
    var l = gl.getAttribLocation(dp, "aCorner"); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    l = gl.getAttribLocation(dp, "aSeed"); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(l, 1);
    var qv = gl.createVertexArray(); gl.bindVertexArray(qv);
    l = gl.getAttribLocation(cp, "aCorner"); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    var bv = gl.createVertexArray(); gl.bindVertexArray(bv);
    l = gl.getAttribLocation(bp, "aCorner"); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    var U = function (p, n) { return gl.getUniformLocation(p, n); };
    var du = { proj: U(dp, "uProj"), view: U(dp, "uView"), cam: U(dp, "uCam"), cool: U(dp, "uCool"), warm: U(dp, "uWarm"), hot: U(dp, "uHot"), time: U(dp, "uTime"), morph: U(dp, "uMorph"), comp: U(dp, "uCompression"), int: U(dp, "uIntensity"), orb: U(dp, "uOrbit") };
    var cu = { proj: U(cp, "uProj"), view: U(cp, "uView"), right: U(cp, "uRight"), up: U(cp, "uUp"), fwd: U(cp, "uForward"), rim: U(cp, "uRim"), size: U(cp, "uSize"), hor: U(cp, "uHorizon"), int: U(cp, "uIntensity"), glow: U(cp, "uGlow") };
    var bu = { asp: U(bp, "uAsp"), time: U(bp, "uTime"), int: U(bp, "uIntensity"), scale: U(bp, "uScale"), cool: U(bp, "uCool"), warm: U(bp, "uWarm"), hot: U(bp, "uHot") };
    var proj = new Float32Array(16), view = new Float32Array(16), R = [1, 0, 0], Up = [0, 1, 0], F = [0, 0, 1];
    function persp(o, fy, a, n, f) { var t = 1 / Math.tan(fy / 2); o.fill(0); o[0] = t / a; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); }
    function look(o, e) {
      var L = Math.hypot(e[0], e[1], e[2]) || 1, z = [e[0] / L, e[1] / L, e[2] / L], fl = Math.hypot(z[2], z[0]), x = fl > 1e-5 ? [z[2] / fl, 0, -z[0] / fl] : [1, 0, 0], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      o.set([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]);
      for (var k = 0; k < 3; k++) { R[k] = x[k]; Up[k] = y[k]; F[k] = z[k]; }
    }
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cur = { cool: THEMES.accretion.cool.slice(), warm: THEMES.accretion.warm.slice(), hot: THEMES.accretion.hot.slice() };
    var tgt = THEMES.accretion, theta = 0.8, hOff = 0, hTgt = 0, sim = reduced ? 9 : 0, last = 0, raf = 0, vis = true, dragging = false, holding = 0, holdT = 0;
    var st = { morph: 0.35, comp: 1, int: 1.1, orb: 1, spin: 0.06, dist: 74, h: 20, reveal: opts.startHidden ? 0 : 1 }, rv0 = 0, rvMs = 0;
    function resize() { var d = Math.min(devicePixelRatio || 1, 1.5) * q, w = Math.max(1, Math.round(cv.clientWidth * d)), h = Math.max(1, Math.round(cv.clientHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
    function frame(now) {
      raf = 0; var raw = last ? now - last : 16, dt = last ? Math.min(raw / 1000, 0.05) : 0.016; last = now;
      if (!reduced && raw < 200) { fT += raw; fN++; if (fN >= 40) { if (fT / fN > 26 && q > 0.55) q = Math.max(0.5, q - 0.17); fN = 0; fT = 0; } }
      if (rvMs) { var rp = Math.min(1, (now - rv0) / rvMs); st.reveal = 1 - Math.pow(1 - rp, 3); if (rp >= 1) rvMs = 0; }
      resize();
      var k = 1 - Math.exp(-dt / 0.5);
      ["cool", "warm", "hot"].forEach(function (key) { for (var j = 0; j < 3; j++) cur[key][j] += (tgt[key][j] - cur[key][j]) * k; });
      holdT += (holding - holdT) * (1 - Math.exp(-dt / (holding ? 0.9 : 1.4)));
      hOff += (hTgt - hOff) * (1 - Math.exp(-dt / 0.35));
      if (!reduced) { sim += dt * (1 + holdT * 3); theta += st.spin * dt * (1 + holdT * 6); }
      var comp = 1 - holdT * 0.2, inten = (st.int + holdT * 0.55) * st.reveal;
      var asp = cv.width / cv.height, fit = asp < 1 ? Math.min(1 / asp, 1.7) : 1, dist = st.dist * fit;
      var cy = Math.max(-dist * 0.9, Math.min(dist * 0.9, st.h * fit + hOff)), rad = Math.sqrt(Math.max(dist * dist - cy * cy, 16));
      var eye = [Math.cos(theta) * rad, cy, Math.sin(theta) * rad];
      persp(proj, 40 * Math.PI / 180, asp, 0.1, 1000); look(view, eye);
      gl.depthMask(true); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0.004, 0.004, 0.012, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(bp); gl.bindVertexArray(bv);
      gl.uniform1f(bu.asp, asp); gl.uniform1f(bu.time, sim); gl.uniform1f(bu.int, inten * (1 + holdT * 0.5)); gl.uniform1f(bu.scale, (asp < 1 ? 0.9 : 0.7) * fit);
      gl.uniform3fv(bu.cool, cur.cool); gl.uniform3fv(bu.warm, cur.warm); gl.uniform3fv(bu.hot, cur.hot);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.useProgram(cp); gl.bindVertexArray(qv);
      gl.uniformMatrix4fv(cu.proj, false, proj); gl.uniformMatrix4fv(cu.view, false, view); gl.uniform3fv(cu.right, R); gl.uniform3fv(cu.up, Up); gl.uniform3fv(cu.fwd, F); gl.uniform3fv(cu.rim, cur.warm);
      gl.uniform1f(cu.size, CORE); gl.uniform1f(cu.hor, HORIZON); gl.uniform1f(cu.int, inten); gl.uniform1i(cu.glow, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); gl.useProgram(dp); gl.bindVertexArray(dv);
      gl.uniformMatrix4fv(du.proj, false, proj); gl.uniformMatrix4fv(du.view, false, view); gl.uniform3fv(du.cam, eye);
      gl.uniform3fv(du.cool, cur.cool); gl.uniform3fv(du.warm, cur.warm); gl.uniform3fv(du.hot, cur.hot);
      gl.uniform1f(du.time, sim); gl.uniform1f(du.morph, st.morph); gl.uniform1f(du.comp, comp); gl.uniform1f(du.int, inten); gl.uniform1f(du.orb, st.orb);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(N * (0.5 + 0.5 * q)));
      gl.disable(gl.DEPTH_TEST); gl.useProgram(cp); gl.bindVertexArray(qv); gl.uniform1i(cu.glow, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
      if (!reduced && vis && !document.hidden) raf = requestAnimationFrame(frame);
      else if (st.reveal < 1 && reduced) { /* single frame */ }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) { last = 0; kick(); } }).observe(hero);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { last = 0; kick(); } });
    new ResizeObserver(kick).observe(cv);
    var lx = 0, ly = 0;
    cv.addEventListener("pointerdown", function (e) { dragging = true; holding = 1; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId); hero.setAttribute("data-held", "true"); kick(); });
    cv.addEventListener("pointermove", function (e) {
      if (dragging) { theta -= (e.clientX - lx) * 0.005; hTgt = Math.max(-26, Math.min(26, hTgt + (e.clientY - ly) * 0.12)); lx = e.clientX; ly = e.clientY; }
      else if (e.pointerType === "mouse") { var r = cv.getBoundingClientRect(); hTgt = ((e.clientY - r.top) / r.height - 0.5) * 14; }
      kick();
    });
    function up() { dragging = false; holding = 0; hero.removeAttribute("data-held"); }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") theta += 0.12; else if (e.key === "ArrowRight") theta -= 0.12;
      else if (e.key === "ArrowUp") hTgt = Math.max(-26, hTgt - 3); else if (e.key === "ArrowDown") hTgt = Math.min(26, hTgt + 3);
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); holding = holding ? 0 : 1; }
      else return; e.preventDefault(); kick();
    });
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
    kick();
    return {
      setTheme: function (n) { tgt = THEMES[n] || THEMES.accretion; kick(); },
      reveal: function (ms) { rv0 = performance.now(); rvMs = Math.max(1, ms); kick(); },
      bench: function (n) { n = n || 60; var t = performance.now(); for (var j = 0; j < n; j++) frame(t + j * 16); return { ms: (performance.now() - t) / n, particles: N, q: q, w: cv.width, h: cv.height }; }
    };
  }
  window.SingularityHero = { mount: mount };
})();
