'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Gera um mapa de ruído em escala de cinza (usado como bumpMap para dar
// microrrelevo em superfícies foscas — cerâmica, café — sem custar geometria extra).
function makeNoiseBump(size: number, opts: { base?: number; strength?: number; cell?: number } = {}) {
  const { base = 128, strength = 18, cell = 4 } = opts;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const v = base + (Math.random() - 0.5) * strength;
      for (let dy = 0; dy < cell; dy++) {
        for (let dx = 0; dx < cell; dx++) {
          const px = x + dx, py = y + dy;
          if (px >= size || py >= size) continue;
          const idx = (py * size + px) * 4;
          img.data[idx] = img.data[idx + 1] = img.data[idx + 2] = v;
          img.data[idx + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ============ LATTE ART (Rosetta) ============
function LatteArt() {
  const [texture, bumpTexture] = useMemo(() => {
    const size = 1024;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    // Canvas paralelo, em cinza, que vira o bumpMap (relevo físico da espuma)
    const bc = document.createElement('canvas');
    bc.width = size;
    bc.height = size;
    const bctx = bc.getContext('2d')!;
    bctx.fillStyle = '#5a5a5a';
    bctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.48;

    // Crema base (café com espuma, tom dourado/caramelo — mais claro que antes)
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    grad.addColorStop(0, '#C9A06B');
    grad.addColorStop(0.35, '#BC8F5C');
    grad.addColorStop(0.75, '#A97A48');
    grad.addColorStop(1, '#8F6438');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Anel de crema mais claro na borda (bem visível na foto de referência)
    ctx.save();
    ctx.lineWidth = size * 0.045;
    ctx.strokeStyle = '#E4C99A';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx, cy, R - size * 0.03, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sheen suave (reflexo de luz)
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.beginPath();
    ctx.arc(cx - 70, cy - 90, size * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.restore();

    // === ROSETTA ===
    // A rosetta = uma linha central + pares de "folhas" em V empilhadas,
    // ficando mais largas no meio e fechando numa ponta embaixo.
    ctx.save();
    ctx.translate(cx, cy - size * 0.02);

    const milk = '#F7F1E4';
    const milkEdge = 'rgba(247,241,228,0.9)';

    const topY = -size * 0.34;
    const bottomY = size * 0.32;
    const stemLen = bottomY - topY;

    // Linha central (stem)
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(0, bottomY);
    ctx.lineWidth = size * 0.012;
    ctx.strokeStyle = milk;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Mesma linha no canvas de bump, em branco (= relevo elevado)
    bctx.save();
    bctx.translate(cx, cy - size * 0.02);
    bctx.beginPath();
    bctx.moveTo(0, topY);
    bctx.lineTo(0, bottomY);
    bctx.lineWidth = size * 0.012;
    bctx.strokeStyle = '#ffffff';
    bctx.lineCap = 'round';
    bctx.stroke();

    // Folhas empilhadas em pares, alternando esquerda/direita como numa rosetta real
    const leafCount = 9;
    for (let i = 0; i < leafCount; i++) {
      const t = i / (leafCount - 1); // 0 no topo, 1 embaixo
      const y = topY + stemLen * t;
      // largura maior no meio, menor nas pontas (topo e base)
      const widthFactor = Math.sin(t * Math.PI) * 0.85 + 0.15;
      const leafWidth = size * 0.15 * widthFactor;
      const leafHeight = size * 0.05 * widthFactor + size * 0.015;

      [1, -1].forEach((side) => {
        ctx.save();
        ctx.translate(0, y);
        ctx.beginPath();
        ctx.moveTo(0, -leafHeight * 0.3);
        ctx.quadraticCurveTo(
          side * leafWidth * 0.6, -leafHeight * 0.15,
          side * leafWidth, leafHeight * 0.35
        );
        ctx.quadraticCurveTo(
          side * leafWidth * 0.5, leafHeight * 0.55,
          0, leafHeight * 0.15
        );
        ctx.closePath();
        ctx.fillStyle = milk;
        ctx.fill();

        // borda levemente definida pra dar profundidade
        ctx.lineWidth = size * 0.003;
        ctx.strokeStyle = milkEdge;
        ctx.stroke();
        ctx.restore();

        // A mesma folha, desenhada em branco no canvas de bump
        bctx.save();
        bctx.translate(0, y);
        bctx.beginPath();
        bctx.moveTo(0, -leafHeight * 0.3);
        bctx.quadraticCurveTo(
          side * leafWidth * 0.6, -leafHeight * 0.15,
          side * leafWidth, leafHeight * 0.35
        );
        bctx.quadraticCurveTo(
          side * leafWidth * 0.5, leafHeight * 0.55,
          0, leafHeight * 0.15
        );
        bctx.closePath();
        bctx.fillStyle = '#ffffff';
        bctx.fill();
        bctx.restore();
      });
    }

    // Ponta final da rosetta (goteja um pouco além do stem)
    ctx.beginPath();
    ctx.arc(0, bottomY + size * 0.01, size * 0.012, 0, Math.PI * 2);
    ctx.fillStyle = milk;
    ctx.fill();

    ctx.restore();
    bctx.restore();

    // Ruído fino de microbolhas por cima de tudo no bump map — sem isso
    // a espuma fica com relevo "de plástico", liso demais.
    const bImg = bctx.getImageData(0, 0, size, size);
    for (let i = 0; i < bImg.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 14;
      bImg.data[i] = Math.min(255, Math.max(0, bImg.data[i] + n));
      bImg.data[i + 1] = bImg.data[i];
      bImg.data[i + 2] = bImg.data[i];
    }
    bctx.putImageData(bImg, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.colorSpace = THREE.SRGBColorSpace;

    const bumpTex = new THREE.CanvasTexture(bc);
    bumpTex.anisotropy = 4;

    return [tex, bumpTex] as const;
  }, []);

  return (
    <mesh position={[0, 0.53, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.42, 64]} />
      <meshPhysicalMaterial
        map={texture}
        bumpMap={bumpTexture}
        bumpScale={0.006}
        roughness={0.75}
        metalness={0}
        clearcoat={0.15}
      />
    </mesh>
  );
}

// ============ XÍCARA ============
// Cor bege/terracota fosca (não branco-porcelana) igual à referência
const CUP_COLOR = '#D9C4A3';
const CUP_ROUGHNESS = 0.35;

// Bump map de cerâmica compartilhado (evita gerar o mesmo ruído 3x)
function useCeramicBump() {
  return useMemo(() => {
    const tex = makeNoiseBump(512, { base: 128, strength: 10, cell: 2 });
    tex.repeat.set(3, 3);
    return tex;
  }, []);
}

function CupProfile() {
  const ceramicBump = useCeramicBump();
  const geom = useMemo(() => {
    const pts = [];
    pts.push(new THREE.Vector2(0.56, -0.55));
    pts.push(new THREE.Vector2(0.56, -0.48));
    pts.push(new THREE.Vector2(0.58, -0.4));
    pts.push(new THREE.Vector2(0.65, -0.2));
    pts.push(new THREE.Vector2(0.68, 0));
    pts.push(new THREE.Vector2(0.69, 0.2));
    pts.push(new THREE.Vector2(0.68, 0.35));
    pts.push(new THREE.Vector2(0.70, 0.45));
    pts.push(new THREE.Vector2(0.71, 0.5));
    pts.push(new THREE.Vector2(0.70, 0.52));
    pts.push(new THREE.Vector2(0.66, 0.55));
    pts.push(new THREE.Vector2(0.60, 0.56));
    pts.push(new THREE.Vector2(0.10, 0.56));
    pts.push(new THREE.Vector2(0, 0.56));

    return new THREE.LatheGeometry(pts, 64);
  }, []);

  return (
    <mesh geometry={geom} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={CUP_COLOR}
        bumpMap={ceramicBump}
        bumpScale={0.0025}
        roughness={CUP_ROUGHNESS}
        metalness={0.02}
        clearcoat={0.15}
        clearcoatRoughness={0.3}
      />
    </mesh>
  );
}

// Alça FECHADA em loop (não mais um arco aberto)
function Handle() {
  const ceramicBump = useCeramicBump();
  const tubeGeom = useMemo(() => {
    // Curva fechada em forma de "D" / alça de xícara real,
    // presa no corpo em dois pontos (topo e base do encaixe).
    const attachTop = new THREE.Vector3(0.66, 0.28, 0);
    const attachBottom = new THREE.Vector3(0.66, -0.12, 0);

    const pts = [
      attachTop,
      new THREE.Vector3(0.92, 0.30, 0),
      new THREE.Vector3(1.08, 0.18, 0),
      new THREE.Vector3(1.12, 0.06, 0),
      new THREE.Vector3(1.08, -0.06, 0),
      new THREE.Vector3(0.95, -0.13, 0),
      attachBottom,
    ];

    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
    return new THREE.TubeGeometry(curve, 40, 0.055, 16, false);
  }, []);

  return (
    <mesh geometry={tubeGeom} castShadow receiveShadow>
      <meshPhysicalMaterial
        color={CUP_COLOR}
        bumpMap={ceramicBump}
        bumpScale={0.0025}
        roughness={CUP_ROUGHNESS}
        metalness={0.02}
        clearcoat={0.15}
      />
    </mesh>
  );
}

// ============ PIRES ============
// Mesma cor da xícara, como na foto
function Saucer() {
  const ceramicBump = useCeramicBump();
  const geom = useMemo(() => {
    const pts = [];
    pts.push(new THREE.Vector2(0, -0.55));
    pts.push(new THREE.Vector2(0.5, -0.55));
    pts.push(new THREE.Vector2(1.0, -0.55));
    pts.push(new THREE.Vector2(1.3, -0.55));
    pts.push(new THREE.Vector2(1.52, -0.54));
    pts.push(new THREE.Vector2(1.55, -0.50));
    pts.push(new THREE.Vector2(1.52, -0.47));
    pts.push(new THREE.Vector2(1.4, -0.44));
    pts.push(new THREE.Vector2(0, -0.44));
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  return (
    <mesh geometry={geom} receiveShadow>
      <meshPhysicalMaterial
        color={CUP_COLOR}
        bumpMap={ceramicBump}
        bumpScale={0.0025}
        roughness={CUP_ROUGHNESS + 0.05}
        metalness={0.02}
        clearcoat={0.1}
      />
    </mesh>
  );
}

// ============ CAFÉ (líquido visível na borda) ============
function CoffeeLiquid() {
  const liquidBump = useMemo(() => makeNoiseBump(256, { base: 128, strength: 26, cell: 3 }), []);
  const geom = useMemo(() => {
    const pts = [];
    pts.push(new THREE.Vector2(0, 0.5));
    pts.push(new THREE.Vector2(0.10, 0.52));
    pts.push(new THREE.Vector2(0.30, 0.53));
    pts.push(new THREE.Vector2(0.40, 0.53));
    pts.push(new THREE.Vector2(0.52, 0.52));
    pts.push(new THREE.Vector2(0.58, 0.50));
    pts.push(new THREE.Vector2(0.60, 0.48));
    pts.push(new THREE.Vector2(0.60, 0.28));
    pts.push(new THREE.Vector2(0.59, 0.10));
    pts.push(new THREE.Vector2(0.56, 0));
    pts.push(new THREE.Vector2(0.50, -0.05));
    pts.push(new THREE.Vector2(0.35, -0.08));
    pts.push(new THREE.Vector2(0, -0.08));

    return new THREE.LatheGeometry(pts, 64);
  }, []);

  return (
    <mesh geometry={geom} position={[0, 0.05, 0]} castShadow>
      <meshPhysicalMaterial
        color="#8A5A34"
        bumpMap={liquidBump}
        bumpScale={0.003}
        roughness={0.08}
        metalness={0}
        clearcoat={0.7}
        clearcoatRoughness={0.08}
        envMapIntensity={1.4}
      />
    </mesh>
  );
}

function SteamParticles() {
  const count = 25;
  const meshRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 0.4,
        z: (Math.random() - 0.5) * 0.4,
        speed: 0.2 + Math.random() * 0.4,
        offset: Math.random() * Math.PI * 2,
        size: 0.04 + Math.random() * 0.06,
      });
    }
    return data;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    const children = meshRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const m = children[i] as THREE.Mesh;
      const d = particles[i];
      const y = ((t * d.speed + d.offset) % 2.5) - 0.3;
      m.position.y = y + 0.5;
      m.position.x = d.x + Math.sin(t * 1.5 + d.offset) * 0.08;
      m.position.z = d.z + Math.cos(t * 1.5 + d.offset) * 0.08;
      const life = y / 2.2;
      (m.material as THREE.Material).opacity = Math.max(0, 0.22 * (1 - life) * Math.sin(life * Math.PI + 0.1));
      m.scale.setScalar(1 + life * 1.5);
    }
  });

  return (
    <group ref={meshRef}>
      {particles.map((p, i) => (
        <mesh key={i} position={[p.x, 0.5, p.z]}>
          <sphereGeometry args={[p.size, 8, 8]} />
          <meshBasicMaterial color="#F5EFE6" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Scene() {
  return (
    <>
      <group position={[0, 0.15, 0]}>
        <Saucer />
        <CupProfile />
        <Handle />
        <CoffeeLiquid />
        <LatteArt />
        <SteamParticles />
      </group>

      {/* Sombra projetada no chão (transparente, só recebe sombra) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} receiveShadow>
        <circleGeometry args={[2.2, 64]} />
        <shadowMaterial opacity={0.25} />
      </mesh>
    </>
  );
}

export function Coffee3D() {
  return (
    <div style={{ width: '100%', height: '100%', minHeight: 400, background: 'transparent' }}>
      <Canvas
        camera={{ position: [2.5, 1.8, 3.2], fov: 28 }}
        shadows
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        style={{ outline: 'none', touchAction: 'auto', background: 'transparent' }}
      >
        {/* Luz principal (key light), quente como na foto */}
        <directionalLight
          position={[6, 8, 6]}
          intensity={2.3}
          color="#FFF3DD"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.1}
          shadow-camera-far={20}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
        />

        {/* Luz de preenchimento quente (tom madeira) */}
        <directionalLight position={[-5, 3, -4]} intensity={0.7} color="#C98A4B" />

        {/* Luz de borda (rim light) */}
        <directionalLight position={[-2, 5, 5]} intensity={0.35} color="#FFF0DC" />

        {/* Luz ambiente suave */}
        <ambientLight intensity={0.35} color="#FFF4E4" />

        {/* Luz de fundo quente, simulando reflexo da mesa de madeira */}
        <hemisphereLight args={['#FFEBCB', '#4A2E18', 0.45]} />

        <Scene />

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minZoom={0.6}
          maxZoom={3}
          target={[0, 0.15, 0]}
          autoRotate={true}
          autoRotateSpeed={0.5}
          enableDamping={true}
          dampingFactor={0.08}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2 - 0.1}
        />
      </Canvas>
    </div>
  );
}