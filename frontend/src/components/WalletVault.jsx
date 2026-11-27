import { useEffect, useRef } from "react";
import * as THREE from "three";
import still from "../assets/wallet-vault.png";

export default function WalletVault() {
  const mount = useRef(null);
  useEffect(() => {
    const host = mount.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 8.2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    host.classList.add("has-canvas");
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x60a5fa, 1.8);
    directionalLight.position.set(5, 6, 7);
    scene.add(directionalLight);

    const accentLight = new THREE.PointLight(0x3b82f6, 3, 20);
    accentLight.position.set(-4, -2, 4);
    scene.add(accentLight);

    const goldLight = new THREE.PointLight(0xf59e0b, 2.5, 15);
    goldLight.position.set(3, -3, 3);
    scene.add(goldLight);

    // Root Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // --- 1. Cyber Vault / Locker Outer Chassis ---
    const vaultChassisGeo = new THREE.BoxGeometry(3.6, 2.4, 0.55);
    const vaultMat = new THREE.MeshPhongMaterial({
      color: 0x0f172a,
      specular: 0x38bdf8,
      shininess: 60,
      flatShading: false
    });
    const vaultChassis = new THREE.Mesh(vaultChassisGeo, vaultMat);
    rootGroup.add(vaultChassis);

    // Outer Chamfer / Bezel Border
    const bevelGeo = new THREE.BoxGeometry(3.7, 2.5, 0.3);
    const bevelMat = new THREE.MeshPhongMaterial({
      color: 0x1e293b,
      specular: 0x60a5fa,
      shininess: 40
    });
    const bevelBorder = new THREE.Mesh(bevelGeo, bevelMat);
    bevelBorder.position.z = -0.15;
    rootGroup.add(bevelBorder);

    // --- 2. Locker Door & Biometric Lock Dial ---
    const dialRimGeo = new THREE.CylinderGeometry(0.7, 0.75, 0.25, 32);
    const dialRimMat = new THREE.MeshPhongMaterial({
      color: 0xd97706,
      specular: 0xfef08a,
      shininess: 90
    });
    const dialRim = new THREE.Mesh(dialRimGeo, dialRimMat);
    dialRim.rotation.x = Math.PI / 2;
    dialRim.position.set(0.9, 0, 0.35);
    rootGroup.add(dialRim);

    const dialCoreGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.28, 32);
    const dialCoreMat = new THREE.MeshPhongMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      specular: 0xbae6fd,
      shininess: 100
    });
    const dialCore = new THREE.Mesh(dialCoreGeo, dialCoreMat);
    dialCore.rotation.x = Math.PI / 2;
    dialCore.position.set(0.9, 0, 0.38);
    rootGroup.add(dialCore);

    // Safe Locker Handle Bar
    const handleBarGeo = new THREE.BoxGeometry(0.85, 0.12, 0.12);
    const handleBarMat = new THREE.MeshPhongMaterial({ color: 0xf8fafc, specular: 0xffffff, shininess: 100 });
    const handleBar1 = new THREE.Mesh(handleBarGeo, handleBarMat);
    handleBar1.position.set(0.9, 0, 0.54);
    rootGroup.add(handleBar1);

    const handleBar2 = new THREE.Mesh(handleBarGeo, handleBarMat);
    handleBar2.rotation.z = Math.PI / 2;
    handleBar2.position.set(0.9, 0, 0.54);
    rootGroup.add(handleBar2);

    // --- 3. Digital Glass Wallet Cards Emerging ---
    // Card 1: Platinum Navy
    const card1Geo = new THREE.BoxGeometry(2.0, 1.25, 0.05);
    const card1Mat = new THREE.MeshPhongMaterial({
      color: 0x1d4ed8,
      specular: 0x93c5fd,
      shininess: 80,
      transparent: true,
      opacity: 0.95
    });
    const card1 = new THREE.Mesh(card1Geo, card1Mat);
    card1.position.set(-0.7, 0.25, 0.5);
    card1.rotation.set(-0.1, 0.15, -0.08);
    rootGroup.add(card1);

    // Chip on Card
    const chipGeo = new THREE.BoxGeometry(0.35, 0.26, 0.06);
    const chipMat = new THREE.MeshPhongMaterial({ color: 0xf59e0b, specular: 0xffffff, shininess: 90 });
    const chip = new THREE.Mesh(chipGeo, chipMat);
    chip.position.set(-1.25, 0.45, 0.55);
    chip.rotation.set(-0.1, 0.15, -0.08);
    rootGroup.add(chip);

    // Card 2: Emerald Security Shield Card (tucked behind)
    const card2Geo = new THREE.BoxGeometry(1.9, 1.2, 0.04);
    const card2Mat = new THREE.MeshPhongMaterial({
      color: 0x059669,
      specular: 0x6ee7b7,
      shininess: 70,
      transparent: true,
      opacity: 0.88
    });
    const card2 = new THREE.Mesh(card2Geo, card2Mat);
    card2.position.set(-0.55, -0.3, 0.4);
    card2.rotation.set(-0.05, 0.22, 0.06);
    rootGroup.add(card2);

    // --- 4. Floating Holographic Golden Token / Rupee Coin ---
    const coinGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.08, 36);
    const coinMat = new THREE.MeshPhongMaterial({
      color: 0xd97706,
      specular: 0xfef08a,
      shininess: 100
    });
    const coin = new THREE.Mesh(coinGeo, coinMat);
    coin.rotation.x = Math.PI / 2.5;
    coin.position.set(1.9, 0.8, 0.8);
    rootGroup.add(coin);

    // --- 5. Holographic Orbit Rings ---
    const ring1Geo = new THREE.RingGeometry(2.3, 2.34, 64);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    rootGroup.add(ring1);

    const ring2Geo = new THREE.RingGeometry(2.8, 2.83, 64);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x6366f1, side: THREE.DoubleSide, transparent: true, opacity: 0.25 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 4;
    rootGroup.add(ring2);

    // Floating particles around locker
    const particlesCount = 35;
    const partGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(particlesCount * 3);
    for(let i=0; i<particlesCount*3; i+=3) {
      posArray[i] = (Math.random() - 0.5) * 6;
      posArray[i+1] = (Math.random() - 0.5) * 4.5;
      posArray[i+2] = (Math.random() - 0.5) * 3;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const partMat = new THREE.PointsMaterial({ size: 0.045, color: 0x60a5fa, transparent: true, opacity: 0.8 });
    const particles = new THREE.Points(partGeo, partMat);
    rootGroup.add(particles);


    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function draw(time = 0) {
      rootGroup.rotation.set(.12, -.35 + .15 * Math.sin(time / 2600), -.08);
      coin.position.y = .8 + .1 * Math.sin(time / 800);
      renderer.render(scene, camera);
    }
    function update() {
      renderer.setAnimationLoop(visible && !motion.matches ? draw : null);
      draw();
    }
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    });
    resize.observe(host);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(host);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", update);
      renderer.setAnimationLoop(null);
      scene.traverse(object => { object.geometry?.dispose(); object.material?.dispose(); });
      renderer.dispose();
      renderer.domElement.remove();
      host.classList.remove("has-canvas");
    };
  }, []);
  return <div className="wallet-vault" ref={mount} aria-hidden="true"><img alt="" src={still} /></div>;
}
