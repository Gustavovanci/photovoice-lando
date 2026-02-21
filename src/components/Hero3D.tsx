import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { MeshDistortMaterial, useTexture } from "@react-three/drei";
import type { Texture } from "three";

function ImagePlane({ url }: { url: string }) {
  const texture = useTexture(url) as Texture;

  return (
    <mesh>
      <planeGeometry args={[5, 3, 64, 64]} />
      <MeshDistortMaterial map={texture} distort={0.2} speed={1.1} />
    </mesh>
  );
}

export default function Hero3D() {
  const image =
    "https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=1600&auto=format&fit=crop";

  return (
    <div className="h-[60vh] w-full cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 0, 5] }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.7} />
        <Suspense fallback={null}>
          <ImagePlane url={image} />
        </Suspense>
      </Canvas>
    </div>
  );
}