// ======================
// 🌍 SCENE SETUP
// ======================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

// ======================
// 💡 LIGHT
// ======================
scene.add(new THREE.AmbientLight(0xffffff, 0.7));

const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(10, 20, 10);
scene.add(sun);

// ======================
// 🌄 TERRAIN
// ======================
const geo = new THREE.PlaneGeometry(300, 300, 80, 80);

for (let i = 0; i < geo.attributes.position.count; i++) {

  let x = geo.attributes.position.getX(i);
  let y = geo.attributes.position.getY(i);

  let h = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 3;
  geo.attributes.position.setZ(i, h);
}

geo.computeVertexNormals();

const ground = new THREE.Mesh(
  geo,
  new THREE.MeshStandardMaterial({ color: 0x3cb371 })
);

ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// ======================
// 🚗 CAR
// ======================
const car = new THREE.Mesh(
  new THREE.BoxGeometry(1.8, 0.6, 3),
  new THREE.MeshStandardMaterial({ color: 0xff0000 })
);

scene.add(car);

// ======================
// 🚀 LAUNCH PAD
// ======================
const launchPad = new THREE.Mesh(
  new THREE.CylinderGeometry(3, 3, 0.5),
  new THREE.MeshStandardMaterial({ color: 0x4444ff })
);

launchPad.position.set(0, 0.25, 0);
scene.add(launchPad);

// ======================
// 🧠 CAR STATE
// ======================
let carState = {
  x: 0,
  y: 5,
  z: 0,
  rot: 0,
  speed: 0,
  vy: 0,
  falling: false
};

// ======================
// ⚙️ SETTINGS
// ======================
const accel = 0.02;
const brake = 0.03;
const maxSpeed = 0.8;
const friction = 0.97;

const gravity = -0.02;
const jumpPower = 1.2;

// ======================
// 🎮 INPUT
// ======================
let keys = {};

document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

// ======================
// 🌍 HEIGHT FUNCTION
// ======================
function getHeight(x, z) {
  return Math.sin(x * 0.05) * Math.cos(z * 0.05) * 3;
}

// ======================
// 🚗 DRIVE
// ======================
function drive() {

  if (keys["w"]) carState.speed += accel;
  if (keys["s"]) carState.speed -= brake;

  if (keys["a"]) carState.rot += 0.03 * carState.speed;
  if (keys["d"]) carState.rot -= 0.03 * carState.speed;

  carState.speed = Math.max(-maxSpeed, Math.min(maxSpeed, carState.speed));
  carState.speed *= friction;

  carState.x += Math.sin(carState.rot) * carState.speed;
  carState.z += Math.cos(carState.rot) * carState.speed;
}

// ======================
// 🚀 LAUNCH PAD CHECK
// ======================
function checkLaunchPad() {

  const dx = carState.x - launchPad.position.x;
  const dz = carState.z - launchPad.position.z;

  const dist = Math.sqrt(dx * dx + dz * dz);

  if (dist < 3) {
    carState.vy = jumpPower;
    carState.falling = true;
  }
}

// ======================
// 🌍 PHYSICS
// ======================
function physics() {

  carState.vy += gravity;
  carState.y += carState.vy;

  let groundY = getHeight(carState.x, carState.z) + 0.6;

  if (carState.y <= groundY) {

    if (carState.vy < -0.5) {
      explosion(carState.x, carState.y, carState.z);
    }

    carState.y = groundY;
    carState.vy = 0;
    carState.falling = false;
  }
}

// ======================
// 💥 EXPLOSION SYSTEM
// ======================
let particles = [];
let shake = 0;

function explosion(x, y, z) {

  shake = 60;

  for (let i = 0; i < 80; i++) {

    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.2, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xffaa00 })
    );

    p.position.set(x, y, z);

    p.userData = {
      vx: (Math.random() - 0.5) * 0.8,
      vy: Math.random() * 0.8,
      vz: (Math.random() - 0.5) * 0.8
    };

    scene.add(p);
    particles.push(p);
  }

  respawn();
}

// ======================
// 💨 PARTICLES UPDATE
// ======================
function updateParticles() {

  particles.forEach(p => {

    p.userData.vy -= 0.02;

    p.position.x += p.userData.vx;
    p.position.y += p.userData.vy;
    p.position.z += p.userData.vz;

    if (p.position.y < 0) {
      scene.remove(p);
    }
  });
}

// ======================
// 🎥 CAMERA SHAKE
// ======================
function applyShake() {

  if (shake > 0) {

    camera.position.x += (Math.random() - 0.5) * 0.3;
    camera.position.y += (Math.random() - 0.5) * 0.3;
    camera.position.z += (Math.random() - 0.5) * 0.3;

    shake--;
  }
}

// ======================
// 🔄 SAFE RESPAWN
// ======================
function respawn() {

  let safe = false;
  let x, z;

  while (!safe) {

    x = Math.random() * 80 - 40;
    z = Math.random() * 80 - 40;

    safe = Math.sqrt(x*x + z*z) > 6;
  }

  carState.x = x;
  carState.z = z;
  carState.y = 5;

  carState.speed = 0;
  carState.vy = 0;
}

// ======================
// 🚗 UPDATE CAR
// ======================
function updateCar() {

  car.position.set(carState.x, carState.y, carState.z);
  car.rotation.y = carState.rot;
}

// ======================
// 🎥 CAMERA
// ======================
function updateCamera() {

  const offset = new THREE.Vector3(
    Math.sin(carState.rot) * -6,
    3,
    Math.cos(carState.rot) * -6
  );

  camera.position.set(
    carState.x + offset.x,
    carState.y + offset.y,
    carState.z + offset.z
  );

  camera.lookAt(carState.x, carState.y, carState.z);
}

// ======================
// 🔁 LOOP
// ======================
function animate() {

  requestAnimationFrame(animate);

  drive();
  checkLaunchPad();
  physics();

  updateParticles();
  updateCar();
  updateCamera();
  applyShake();

  renderer.render(scene, camera);
}

animate();

// ======================
// 🪟 RESIZE
// ======================
window.addEventListener("resize", () => {

  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
});