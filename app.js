const homeView = document.getElementById("homeView");
const meetingView = document.getElementById("meetingView");
const nameInput = document.getElementById("displayName");
const roomInput = document.getElementById("roomCode");
const errorBox = document.getElementById("error");
const meetNode = document.getElementById("meet");
let meetingApi = null;
let activeRoom = "";

function cleanRoom(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}
function showError(message) { errorBox.textContent = message; }

function startMeeting(room) {
  const displayName = nameInput.value.trim();
  if (!displayName) return showError("لطفاً نام خودت را وارد کن.");
  if (!room) return showError("کد اتاق معتبر نیست. از حروف انگلیسی و عدد استفاده کن.");

  if (!window.JitsiMeetExternalAPI) {
    return showError("سرویس جلسه بارگذاری نشد. اتصال اینترنت را بررسی و صفحه را تازه‌سازی کن.");
  }

  activeRoom = room;
  document.getElementById("meetingTitle").textContent = "کلاس آنلاین";
  document.getElementById("meetingCode").textContent = "Room: " + room;
  homeView.classList.add("hidden");
  meetingView.classList.remove("hidden");
  history.replaceState(null, "", "?room=" + encodeURIComponent(room));

  meetingApi = new JitsiMeetExternalAPI("meet.jit.si", {
    roomName: room,
    parentNode: meetNode,
    width: "100%",
    height: "100%",
    lang: "fa",
    userInfo: { displayName },
    configOverwrite: { prejoinPageEnabled: true }
  });
  meetingApi.addEventListener("readyToClose", leaveMeeting);
}

function leaveMeeting() {
  if (meetingApi) {
    meetingApi.dispose();
    meetingApi = null;
  }
  meetNode.innerHTML = "";
  meetingView.classList.add("hidden");
  homeView.classList.remove("hidden");
  history.replaceState(null, "", location.pathname);
}

document.getElementById("joinBtn").addEventListener("click", () => {
  showError("");
  startMeeting(cleanRoom(roomInput.value));
});
document.getElementById("createBtn").addEventListener("click", () => {
  showError("");
  const room = "kelas-" + crypto.randomUUID().slice(0, 8);
  roomInput.value = room;
  startMeeting(room);
});
document.getElementById("leaveBtn").addEventListener("click", leaveMeeting);
document.getElementById("copyBtn").addEventListener("click", async () => {
  const inviteUrl = location.origin + location.pathname + "?room=" + encodeURIComponent(activeRoom);
  try {
    await navigator.clipboard.writeText(inviteUrl);
    document.getElementById("copyBtn").textContent = "لینک کپی شد ✓";
    setTimeout(() => document.getElementById("copyBtn").textContent = "کپی لینک دعوت", 1800);
  } catch {
    window.prompt("این لینک را کپی کن:", inviteUrl);
  }
});

const params = new URLSearchParams(location.search);
const sharedRoom = cleanRoom(params.get("room") || "");
if (sharedRoom) roomInput.value = sharedRoom;

// Load Jitsi's documented IFrame API.
const jitsiScript = document.createElement("script");
jitsiScript.src = "https://meet.jit.si/external_api.js";
jitsiScript.async = true;
document.head.appendChild(jitsiScript);
