import { useEffect, useRef } from "react";
import * as THREE from "three";

function desktopDial(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 5.3;
  // Lighting Setup
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);

  const pointLightBlue = new THREE.PointLight(0x78adff, 65, 20);
  pointLightBlue.position.set(-3, 3, 4);
  scene.add(pointLightBlue);

  const pointLightGold = new THREE.PointLight(0xffcd66, 80, 20);
  pointLightGold.position.set(3, -2, 3);
  scene.add(pointLightGold);

  // Vault Main Group
  const vaultGroup = new THREE.Group();
  scene.add(vaultGroup);

  // 1. Vault Outer Ring
  const outerRingGeo = new THREE.TorusGeometry(1.9, 0.08, 16, 100);
  const outerRingMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.75,
    roughness: 0.2
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  vaultGroup.add(outerRing);

  // 2. Gold Rim Dial
  const goldRimGeo = new THREE.CylinderGeometry(1.65, 1.65, 0.25, 64);
  const goldRimMat = new THREE.MeshStandardMaterial({
    color: 0xdfa01e,
    metalness: 0.72,
    roughness: 0.25,
    emissive: 0x5a3e05,
    emissiveIntensity: 0.2
  });
  const goldRim = new THREE.Mesh(goldRimGeo, goldRimMat);
  goldRim.rotation.x = Math.PI / 2;
  vaultGroup.add(goldRim);

  // 3. Inner Dark Dial Core
  const coreGeo = new THREE.CylinderGeometry(1.35, 1.35, 0.3, 64);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x090e17,
    metalness: 0.8,
    roughness: 0.3
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.rotation.x = Math.PI / 2;
  vaultGroup.add(coreMesh);

  // 4. Center Gold Rupee / Cyber Medallion Coin
  const centerCoinGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.34, 48);
  const centerCoinMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.75,
    roughness: 0.2
  });
  const centerCoin = new THREE.Mesh(centerCoinGeo, centerCoinMat);
  centerCoin.rotation.x = Math.PI / 2;
  vaultGroup.add(centerCoin);

  // 5. Dial Notches
  const notchGroup = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const notchGeo = new THREE.BoxGeometry(0.04, 0.16, 0.33);
    const notchMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5
    });
    const notch = new THREE.Mesh(notchGeo, notchMat);
    notch.position.x = Math.cos(angle) * 1.5;
    notch.position.y = Math.sin(angle) * 1.5;
    notch.rotation.z = angle;
    notchGroup.add(notch);
  }
  vaultGroup.add(notchGroup);

  // 6. Floating Particle Dust Aura
  const particleGeo = new THREE.BufferGeometry();
  const particleCount = 80;
  const positions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 6;
    positions[i + 1] = (Math.random() - 0.5) * 6;
    positions[i + 2] = (Math.random() - 0.5) * 4;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x60a5fa,
    size: 0.045,
    transparent: true,
    opacity: 0.8
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);


  let tiltX = 0;
  let tiltY = 0;
  function drag(event) {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    tiltY += event.movementX * 0.008;
    tiltX = Math.max(-0.8, Math.min(0.8, tiltX + event.movementY * 0.008));
    draw();
  }
  function start(event) { canvas.setPointerCapture(event.pointerId); }
  function draw(time = 0) {
    vaultGroup.rotation.set(tiltX, tiltY - 0.12, 0);
    notchGroup.rotation.z = time * 0.00015;
    particles.rotation.y = time * 0.00004;
    renderer.render(scene, camera);
  }
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", drag);
  return {
    draw,
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    dispose() {
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", drag);
      scene.traverse(object => { object.geometry?.dispose(); object.material?.dispose(); });
      renderer.dispose();
    },
  };
}

function mobileDial(canvas) {
  const ctx = canvas.getContext("2d");
  let width, height, angle = 0;
  const particles = [];
  // Initialize Ambient Cyber Particles
  for (let i = 0; i < 28; i++) {
    particles.push({
      x: (Math.random() - 0.5) * 260,
      y: (Math.random() - 0.5) * 160,
      z: Math.random() * 200 + 40,
      speed: Math.random() * 0.4 + 0.2,
      radius: Math.random() * 1.5 + 0.5,
      color: Math.random() > 0.4 ? 'rgba(59, 130, 246,' : 'rgba(245, 158, 11,'
    });
  }

  function drawFloatingCard(cx, cy, tiltX, tiltY, w, h, isFront) {
    ctx.save();
    ctx.translate(cx + tiltX, cy + tiltY);
    ctx.rotate((tiltX * 0.005));

    // Glass holographic card
    const grad = ctx.createLinearGradient(-w/2, -h/2, w/2, h/2);
    grad.addColorStop(0, 'rgba(30, 58, 138, 0.45)');
    grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.6)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0.15)');

    ctx.fillStyle = grad;
    ctx.strokeStyle = isFront ? 'rgba(96, 165, 250, 0.7)' : 'rgba(245, 158, 11, 0.5)';
    ctx.lineWidth = 1;

    // Rounded card
    ctx.beginPath();
    const r = 8;
    ctx.roundRect(-w/2, -h/2, w, h, r);
    ctx.fill();
    ctx.stroke();

    // Card chip details
    ctx.fillStyle = 'rgba(245, 158, 11, 0.7)';
    ctx.fillRect(-w/2 + 8, -h/2 + 10, 12, 9);

    // Chip lines
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(-w/2 + 8, -h/2 + 10, 12, 9);

    // Security code dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    for(let d = 0; d < 4; d++) {
      ctx.beginPath();
      ctx.arc(w/2 - 14 - (d * 5), h/2 - 10, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    const centerX = width / 2;
    const centerY = height / 2;

    angle += 0.015;

    // Render ambient floating particles
    particles.forEach(p => {
      p.y -= p.speed;
      if (p.y < -100) p.y = 100;
      const alpha = 0.3 + (Math.sin(angle * 2 + p.x) * 0.2);
      ctx.fillStyle = p.color + alpha + ')';
      ctx.beginPath();
      ctx.arc(centerX + p.x, centerY + p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // 1. Back Floating Key Card (Perspective Depth)
    const backCardX = Math.sin(angle * 0.8) * 35 - 55;
    const backCardY = Math.cos(angle * 0.8) * 12 - 25;
    drawFloatingCard(centerX, centerY, backCardX, backCardY, 82, 52, false);

    // 2. Vault Outer Housing Outer Ring
    ctx.save();
    ctx.translate(centerX, centerY);

    // Outer Dark Titanium Bezel
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.fillStyle = '#0c1527';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Cyber Cyan/Blue Ring with Notch marks
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Central Rotating Golden Dial
    ctx.rotate(angle);

    // Dial Body gradient
    const dialGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 52);
    dialGrad.addColorStop(0, '#fef3c7');
    dialGrad.addColorStop(0.3, '#f59e0b');
    dialGrad.addColorStop(0.8, '#b45309');
    dialGrad.addColorStop(1, '#78350f');

    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fillStyle = dialGrad;
    ctx.shadowColor = 'rgba(245, 158, 11, 0.5)';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Dial spokes and notches (Cyber Security Lock pins)
    const totalSpokes = 8;
    for (let i = 0; i < totalSpokes; i++) {
      const spokeAngle = (i * Math.PI * 2) / totalSpokes;
      ctx.save();
      ctx.rotate(spokeAngle);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(36, -2, 10, 4);

      // Inner metallic rivets
      ctx.beginPath();
      ctx.arc(28, 0, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#fde68a';
      ctx.fill();
      ctx.restore();
    }

    // Inner Core Wheel
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#0b111e';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    // Central Lock Keyhole Icon Glow
    ctx.rotate(-angle); // Keep keyhole aligned
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -3, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(3, 0);
    ctx.lineTo(4, 9);
    ctx.lineTo(-4, 9);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // 4. Front Floating Holographic Token Card
    const frontCardX = Math.cos(angle * 0.7) * 45 + 50;
    const frontCardY = Math.sin(angle * 0.7) * 15 + 28;
    drawFloatingCard(centerX, centerY, frontCardX, frontCardY, 86, 54, true);

  }
  return {
    draw: render,
    resize(w, h) {
      width = w;
      height = h;
      const scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    },
  };
}

export default function LockerScene() {
  const hostRef = useRef(null);
  useEffect(() => {
    const host = hostRef.current;
    const compact = matchMedia("(max-width: 760px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let release;
    function mount() {
      release?.();
      const canvas = document.createElement("canvas");
      let scene;
      try { scene = compact.matches ? mobileDial(canvas) : desktopDial(canvas); }
      catch { return; }
      host.appendChild(canvas);
      let frame;
      function draw(time) {
        scene.draw(time);
        if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(draw);
      }
      function refresh() {
        cancelAnimationFrame(frame);
        scene.resize(host.clientWidth, host.clientHeight);
        draw(0);
      }
      const resize = new ResizeObserver(refresh);
      resize.observe(host);
      reduced.addEventListener("change", refresh);
      document.addEventListener("visibilitychange", refresh);
      release = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        reduced.removeEventListener("change", refresh);
        document.removeEventListener("visibilitychange", refresh);
        scene.dispose?.();
        canvas.remove();
      };
    }
    mount();
    compact.addEventListener("change", mount);
    return () => { compact.removeEventListener("change", mount); release?.(); };
  }, []);
  return <div className="locker-scene" aria-hidden="true" ref={hostRef} />;
}
