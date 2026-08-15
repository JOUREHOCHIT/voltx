let scene, camera, renderer, controls;
let currentModel;
let currentType = "original";

let rotating = true;
let wireframe = false;
let mainLight;
let lightOn = true;

const modelPaths = {
  original: "assets/models/original.glb",
  citrus: "assets/models/citrus.glb",
  zero: "assets/models/zero.glb"
};

const wireframeModelPaths = {
  original: "assets/models/original_wireframe.glb",
  zero: "assets/models/zero_wireframe.glb"
};

init();
animate();

function init() {
  const container = document.getElementById("3d-container");

  if (!container) {
    console.error("3d-container not found in index.html");
    return;
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf5f5f5);

  camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / 400,
    0.1,
    1000
  );

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, 400);
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  mainLight = new THREE.DirectionalLight(0xffffff, 1.3);
  mainLight.position.set(3, 5, 5);
  scene.add(mainLight);

  camera.position.set(0, 0, 4);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  loadModel(modelPaths.original);

  updateInfo(
    "Volt-X Original loaded. Drag the model to inspect it, or use the buttons above."
  );

  window.addEventListener("resize", onWindowResize);
}

function loadModel(path) {
  const loader = new THREE.GLTFLoader();

  if (currentModel) {
    scene.remove(currentModel);
    currentModel = null;
  }

  loader.load(
    path,
    function (gltf) {
      currentModel = gltf.scene;

      currentModel.scale.set(3, 3, 3);
      currentModel.position.set(0, -0.2, 0);

      scene.add(currentModel);
    },
    undefined,
    function (error) {
      console.error("Model failed to load:", error);
      updateInfo("Model failed to load. Check file path: " + path);
    }
  );
}

function animate() {
  requestAnimationFrame(animate);

  if (rotating && currentModel) {
    currentModel.rotation.y += 0.01;
  }

  if (controls) {
    controls.update();
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

function showOriginal() {
  currentType = "original";
  wireframe = false;

  loadModel(modelPaths.original);

  updateInfo(
    "Volt-X Original: black and red energy drink can designed for focus, power and performance."
  );
}

function showCitrus() {
  currentType = "citrus";
  wireframe = false;

  loadModel(modelPaths.citrus);

  updateInfo(
    "Volt-X Citrus: green and yellow citrus energy drink can with a sharp lemon-lime identity."
  );
}

function showZero() {
  currentType = "zero";
  wireframe = false;

  loadModel(modelPaths.zero);

  updateInfo(
    "Volt-X Zero: blue and silver low-sugar energy drink can with a clean modern design."
  );
}

function toggleRotation() {
  rotating = !rotating;

  updateInfo(
    rotating
      ? "Rotation is ON."
      : "Rotation is OFF. You can still drag the model manually."
  );
}

function toggleWireframe() {
  if (!currentModel) {
    updateInfo("No model is loaded yet.");
    return;
  }

  wireframe = !wireframe;

  if (currentType === "original") {
    if (wireframe) {
      loadModel(wireframeModelPaths.original);
      updateInfo("Original wireframe mode is ON.");
    } else {
      loadModel(modelPaths.original);
      updateInfo("Original wireframe mode is OFF.");
    }
    return;
  }

  if (currentType === "zero") {
    if (wireframe) {
      loadModel(wireframeModelPaths.zero);
      updateInfo("Zero wireframe mode is ON.");
    } else {
      loadModel(modelPaths.zero);
      updateInfo("Zero wireframe mode is OFF.");
    }
    return;
  }

  /*
    Citrus keeps the JavaScript wireframe method.
    Do not replace citrus with another GLB file.
  */
  if (currentType === "citrus") {
    currentModel.traverse(function (child) {
      if (child.isMesh) {
        if (Array.isArray(child.material)) {
          child.material.forEach(function (mat) {
            mat.wireframe = wireframe;
            mat.needsUpdate = true;
          });
        } else {
          child.material.wireframe = wireframe;
          child.material.needsUpdate = true;
        }
      }
    });

    updateInfo(wireframe ? "Citrus wireframe mode is ON." : "Citrus wireframe mode is OFF.");
  }
}

function toggleLight() {
  lightOn = !lightOn;

  if (mainLight) {
    mainLight.visible = lightOn;
  }

  updateInfo(lightOn ? "Main light is ON." : "Main light is OFF.");
}

function onWindowResize() {
  const container = document.getElementById("3d-container");

  if (!container || !camera || !renderer) return;

  camera.aspect = container.clientWidth / 400;
  camera.updateProjectionMatrix();

  renderer.setSize(container.clientWidth, 400);
}

function updateInfo(message) {
  const info = document.getElementById("drink-info");

  if (info) {
    info.innerText = message;
  }
}