import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";
import { setProgress } from "../Loading";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef(new THREE.Scene());
  const { setLoading } = useLoading();

  const [character, setChar] = useState<THREE.Object3D | null>(null);
  useEffect(() => {
    if (canvasDiv.current) {
      let rect = canvasDiv.current.getBoundingClientRect();
      let container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = sceneRef.current;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
      });
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvasDiv.current.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      let headBone: THREE.Object3D | null = null;
      let screenLight: any | null = null;
      let mixer: THREE.AnimationMixer;

      const clock = new THREE.Clock();

      const light = setLighting(scene);
      let progress = setProgress((value) => setLoading(value));
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      const applyShirtLogo = (root: THREE.Object3D) => {
        const SHIRT_LOGO_NAME = "shirtLogo";

        const removeExistingShirtLogos = () => {
          const toRemove: THREE.Object3D[] = [];
          scene.traverse((obj: any) => {
            if (!obj) return;
            if (obj.name === SHIRT_LOGO_NAME || obj.userData?.isShirtLogo) {
              toRemove.push(obj);
            }
          });

          toRemove.forEach((obj: any) => {
            obj.parent?.remove(obj);

            if (obj.geometry?.dispose) obj.geometry.dispose();
            const mat = obj.material;
            if (Array.isArray(mat)) {
              mat.forEach((m) => m?.dispose?.());
            } else {
              mat?.dispose?.();
            }
          });
        };

        // Log all mesh and material names to help identify the shirt
        console.log("=== CHARACTER MODEL MESH/MATERIAL NAMES ===");
        const meshInfo: { name: string; materials: string[] }[] = [];
        root.traverse((child: any) => {
          if (!child?.isMesh) return;
          const mesh = child as THREE.Mesh;
          const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          const matNames = materials.map((m: any) => m?.name || "unnamed");
          meshInfo.push({ name: mesh.name || "unnamed", materials: matNames });
        });
        console.table(meshInfo);

        const textureLoader = new THREE.TextureLoader();
        const logoPaths = [
          "/images/auburn.webp",
          "/images/auburn.png",
          "/images/auburn-university.webp",
          "/images/auburn-university.png",
        ];

        const tryLoad = (index: number) => {
          if (index >= logoPaths.length) {
            console.error(
              "Failed to load shirt design texture. Tried:",
              logoPaths
            );
            return;
          }
          textureLoader.load(
            logoPaths[index],
            (texture) => {
              texture.flipY = true;
              texture.colorSpace = THREE.SRGBColorSpace;

              removeExistingShirtLogos();

              // Find the shirt/body mesh - try common naming patterns
              let shirtMesh: THREE.Mesh | null = null;
              root.traverse((child: any) => {
                if (!child?.isMesh || shirtMesh) return;
                const mesh = child as THREE.Mesh;
                const meshName = (mesh.name || "").toLowerCase();
                const materials = Array.isArray(mesh.material)
                  ? mesh.material
                  : [mesh.material];
                const matNames = materials.map((m: any) =>
                  (m?.name || "").toLowerCase()
                );

                // Check for shirt/body/torso related names
                const isShirtMesh =
                  meshName.includes("shirt") ||
                  meshName.includes("body") ||
                  meshName.includes("torso") ||
                  meshName.includes("chest") ||
                  meshName.includes("tshirt") ||
                  meshName.includes("top") ||
                  matNames.some(
                    (n) =>
                      n.includes("shirt") ||
                      n.includes("body") ||
                      n.includes("torso") ||
                      n.includes("cloth") ||
                      n.includes("fabric")
                  );

                if (isShirtMesh) {
                  shirtMesh = mesh;
                  console.log("Found shirt mesh:", mesh.name, "Materials:", matNames);
                }
              });

              // If no shirt mesh found by name, try to find the largest mesh (likely body)
              if (!shirtMesh) {
                let largestMesh: THREE.Mesh | null = null;
                let largestSize = 0;
                root.traverse((child: any) => {
                  if (!child?.isMesh) return;
                  const mesh = child as THREE.Mesh;
                  // Skip obvious non-body parts
                  const meshName = (mesh.name || "").toLowerCase();
                  if (
                    meshName.includes("eye") ||
                    meshName.includes("hair") ||
                    meshName.includes("teeth") ||
                    meshName.includes("screen") ||
                    meshName.includes("monitor") ||
                    meshName.includes("plane")
                  )
                    return;

                  const bbox = new THREE.Box3().setFromObject(mesh);
                  const size = new THREE.Vector3();
                  bbox.getSize(size);
                  const volume = size.x * size.y * size.z;
                  if (volume > largestSize) {
                    largestSize = volume;
                    largestMesh = mesh;
                  }
                });
                if (largestMesh) {
                  shirtMesh = largestMesh;
                  console.log(
                    "Using largest mesh as shirt:",
                    (shirtMesh as THREE.Mesh).name
                  );
                }
              }

              if (!shirtMesh) {
                console.warn(
                  "Shirt mesh not found. Check console.table output above for mesh names."
                );
                return;
              }

              // Update world matrix to ensure accurate positioning
              const targetMesh = shirtMesh as THREE.Mesh;
              targetMesh.updateWorldMatrix(true, true);

              // Get shirt mesh bounding box and position
              const bbox = new THREE.Box3().setFromObject(targetMesh);
              const size = new THREE.Vector3();
              const center = new THREE.Vector3();
              bbox.getSize(size);
              bbox.getCenter(center);

              console.log("Shirt mesh:", targetMesh.name, "bbox:", { center: center.toArray(), size: size.toArray() });

              // Create a simple plane geometry for the logo instead of DecalGeometry
              const logoSize = 0.66;
              const planeGeometry = new THREE.PlaneGeometry(logoSize, logoSize);
              const planeMaterial = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide,
                depthTest: false,
                depthWrite: false,
              });

              const logoMesh = new THREE.Mesh(planeGeometry, planeMaterial);
              logoMesh.name = SHIRT_LOGO_NAME;
              logoMesh.userData.isShirtLogo = true;
              
              // Position on chest - slightly in front, higher up, and to the right
              logoMesh.position.set(
                center.x + 0.12,
                center.y + size.y * 0.25,
                bbox.max.z + 0.02
              );
              
              logoMesh.renderOrder = 999;
              logoMesh.frustumCulled = false;
              scene.add(logoMesh);
              
              console.log("Auburn logo added at:", logoMesh.position.toArray());
            },
            undefined,
            () => tryLoad(index + 1)
          );
        };

        tryLoad(0);
      };

      const applyHairColor = (root: THREE.Object3D) => {
        const hairColor = new THREE.Color(0x808080);
        root.traverse((child: any) => {
          if (!child?.isMesh) return;
          const mesh = child as THREE.Mesh;
          const meshName = (mesh.name || "").toLowerCase();
          const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          const matNames = materials.map((m: any) =>
            (m?.name || "").toLowerCase()
          );

          const isHairMesh =
            meshName.includes("hair") ||
            matNames.some((n) => n.includes("hair"));

          if (isHairMesh) {
            materials.forEach((mat: any) => {
              if (mat?.color) {
                mat.color.copy(hairColor);
                mat.needsUpdate = true;
              }
            });
            console.log("Applied gray hair color to mesh:", mesh.name);
          }
        });
      };

      loadCharacter().then((gltf) => {
        if (gltf) {
          const animations = setAnimations(gltf);
          hoverDivRef.current && animations.hover(gltf, hoverDivRef.current);
          mixer = animations.mixer;
          let character = gltf.scene;
          setChar(character);
          scene.add(character);
          applyShirtLogo(character);
          applyHairColor(character);
          headBone = character.getObjectByName("spine006") || null;
          screenLight = character.getObjectByName("screenlight") || null;
          progress.loaded().then(() => {
            setTimeout(() => {
              light.turnOnLights();
              animations.startIntro();
            }, 2500);
          });
          window.addEventListener("resize", () =>
            handleResize(renderer, camera, canvasDiv, character)
          );
        }
      });

      let mouse = { x: 0, y: 0 },
        interpolation = { x: 0.1, y: 0.2 };

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: number | undefined;
      const onTouchStart = (event: TouchEvent) => {
        const element = event.target as HTMLElement;
        debounce = setTimeout(() => {
          element?.addEventListener("touchmove", (e: TouchEvent) =>
            handleTouchMove(e, (x, y) => (mouse = { x, y }))
          );
        }, 200);
      };

      const onTouchEnd = () => {
        handleTouchEnd((x, y, interpolationX, interpolationY) => {
          mouse = { x, y };
          interpolation = { x: interpolationX, y: interpolationY };
        });
      };

      document.addEventListener("mousemove", (event) => {
        onMouseMove(event);
      });
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart);
        landingDiv.addEventListener("touchend", onTouchEnd);
      }
      const animate = () => {
        requestAnimationFrame(animate);
        if (headBone) {
          handleHeadRotation(
            headBone,
            mouse.x,
            mouse.y,
            interpolation.x,
            interpolation.y,
            THREE.MathUtils.lerp
          );
          light.setPointLight(screenLight);
        }
        const delta = clock.getDelta();
        if (mixer) {
          mixer.update(delta);
        }
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        clearTimeout(debounce);
        scene.clear();
        renderer.dispose();
        window.removeEventListener("resize", () =>
          handleResize(renderer, camera, canvasDiv, character!)
        );
        if (canvasDiv.current) {
          canvasDiv.current.removeChild(renderer.domElement);
        }
        if (landingDiv) {
          document.removeEventListener("mousemove", onMouseMove);
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, []);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
