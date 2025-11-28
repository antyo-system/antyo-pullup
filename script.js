// =========================
// 1. Ambil elemen HTML
// =========================
const video = document.getElementById("cam");
const canvas = document.getElementById("landmark-canvas");
const ctx = canvas.getContext("2d");


// =========================
// 2. Setup Kamera HP
// =========================
async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user" }, // kamera depan
    audio: false,
  });

  video.srcObject = stream;

  return new Promise((resolve) => {
    video.onloadedmetadata = () => {
      resolve();
    };
  });
}


// =========================
// 3. Mediapipe Pose Setup
// =========================
let pose;

async function setupPose() {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
  );

  pose = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/1/pose_landmarker_heavy.task",
    },
    runningMode: "VIDEO",
    numPoses: 1,
  });
}


// =========================
// 4. Render Landmark Loop
// =========================
async function detectPose() {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  async function frameLoop() {
    if (pose && video.readyState === 4) {
      const result = await pose.detectForVideo(video, performance.now());

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (result.landmarks.length > 0) {
        const lm = result.landmarks[0];

        // gambar titik-titik landmark
        lm.forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 4, 0, 2 * Math.PI);
          ctx.fillStyle = "red";
          ctx.fill();
        });
      }
    }

    requestAnimationFrame(frameLoop);
  }

  frameLoop();
}


// =========================
// 5. MAIN START
// =========================
async function main() {
  await setupCamera();
  await setupPose();
  detectPose();
}

main();
