// Hunch's glove, drawn once in 3D and then moved around as a picture.
import { Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, HemisphereLight, DirectionalLight, CapsuleGeometry, SphereGeometry, TorusGeometry, CylinderGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function drawHand(renderer, pose) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 30); camera.position.set(0, 0.1, 9.4); camera.lookAt(0, 0, 0);
  scene.add(new HemisphereLight("#fff", "#b79cff", 2.1));
  const key = new DirectionalLight("#fff6e8", 2.3); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new DirectionalLight("#ff9ad0", 1.2); rim.position.set(4, 1, -2); scene.add(rim);
  const glove = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.55 });
  const sleeve = new MeshStandardMaterial({ color: "#8b5cff", roughness: 0.45 });
  const hand = new Group(); scene.add(hand);
  const palm = new Mesh(new RoundedBoxGeometry(1.35, 1.3, 0.7, 6, 0.33), glove); palm.position.y = -0.25; hand.add(palm);
  const pinch = pose === "pinch";
  const finger = (x, y, len, rot, curl) => {
    const g = new Group(); g.position.set(x, y, 0.06); g.rotation.z = rot; g.rotation.x = curl;
    const m = new Mesh(new CapsuleGeometry(0.235, len, 8, 16), glove); m.position.y = len / 2; g.add(m); hand.add(g);
  };
  if (pinch) {
    finger(-0.36, 0.3, 0.62, 0.06, 0.75); finger(0.03, 0.36, 0.66, 0, 0.8); finger(0.42, 0.3, 0.58, -0.08, 0.75);
    finger(-0.62, -0.25, 0.7, 0.32, 0.5);
  } else {
    finger(-0.42, 0.3, 0.85, 0.2, 0.1); finger(0.03, 0.38, 0.95, 0, 0.05); finger(0.48, 0.3, 0.82, -0.22, 0.1);
    finger(-0.6, -0.3, 0.72, 0.95, 0.1);
  }
  for (const x of [-0.22, 0, 0.22]) { const l = new Mesh(new SphereGeometry(0.035, 8, 8), new MeshStandardMaterial({ color: "#cfc3ea" })); l.scale.y = 5; l.position.set(x, -0.35, 0.35); hand.add(l); }
  const cuff = new Mesh(new TorusGeometry(0.5, 0.16, 12, 30), glove); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.98; cuff.scale.set(1, 0.8, 1); hand.add(cuff);
  const arm = new Mesh(new CylinderGeometry(0.42, 0.46, 1.6, 24), sleeve); arm.position.y = -1.8; hand.add(arm);
  hand.rotation.y = 0.18;
  renderer.render(scene, camera);
  scene.traverse((o) => { o.geometry?.dispose?.(); });
}
