import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut, updateProfile, verifyBeforeUpdateEmail } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCXzPxUhANHka8dA7q3gDiVAO_RNbGThDE",
  authDomain: "fleshtech-195a6.firebaseapp.com",
  projectId: "fleshtech-195a6",
  storageBucket: "fleshtech-195a6.firebasestorage.app",
  messagingSenderId: "646698366133",
  appId: "1:646698366133:web:5a7c3ab604c0b05f6e3afc",
  measurementId: "G-EGFKE26Z03"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const avatarBtn = document.getElementById("avatarBtn");
const profileMenu = document.getElementById("profileMenu");
const avatarImage = document.getElementById("avatarImage");
const avatarInitials = document.getElementById("avatarInitials");

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("index.html");
    return;
  }

  const display = user.displayName || (user.email ? user.email.split("@")[0] : "FlashTech Member");
  const initials = display.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U";

  document.getElementById("memberName").textContent = `WELCOME, ${display.toUpperCase()}`;
  document.getElementById("profileName").textContent = display.toUpperCase();
  document.getElementById("profileEmail").textContent = user.email || "";
  avatarInitials.textContent = initials;

  const localPicture = localStorage.getItem(PROFILE_PIC_KEY);
  if (localPicture) { avatarImage.src = localPicture; avatarImage.hidden = false; avatarInitials.hidden = true; }
  else if (user.photoURL) {
    avatarImage.src = user.photoURL;
    avatarImage.hidden = false;
    avatarInitials.hidden = true;
  } else {
    avatarImage.hidden = true;
    avatarInitials.hidden = false;
  }
});


const HISTORY_KEY = "flashtech_watch_history";
const SAVED_KEY = "flashtech_saved_videos";
const PROFILE_PIC_KEY = "flashtech_profile_picture";
const libraryBackdrop = document.getElementById("libraryBackdrop");
const libraryTitle = document.getElementById("libraryTitle");
const libraryIntro = document.getElementById("libraryIntro");
const libraryList = document.getElementById("libraryList");

// Reliable Edit Profile popup handler (registered after popup elements are initialized).
document.getElementById("editProfile")?.addEventListener("click", () => {
  const user = auth.currentUser;
  if (!user) {
    libraryTitle.textContent = "Please sign in";
    libraryIntro.textContent = "Your session is not ready. Refresh the page and sign in again.";
    libraryList.replaceChildren();
    libraryBackdrop.hidden = false;
    profileMenu.hidden = true;
    return;
  }

  libraryTitle.textContent = "Edit Profile";
  libraryIntro.textContent = "Update your name, date of birth and email address.";
  libraryList.replaceChildren();

  const form = document.createElement("form");
  form.className = "edit-profile-form";
  const field = (title, type, value, autocomplete) => {
    const label = document.createElement("label");
    label.textContent = title;
    const input = document.createElement("input");
    input.type = type;
    input.value = value || "";
    input.required = true;
    input.autocomplete = autocomplete;
    label.append(input);
    form.append(label);
    return input;
  };
  const name = field("Full name", "text", user.displayName || "", "name");
  name.maxLength = 60;
  const dob = field("Date of birth", "date", localStorage.getItem("flashtech_date_of_birth") || "", "bday");
  const email = field("Email address", "email", user.email || "", "email");
  const save = document.createElement("button");
  save.type = "submit";
  save.className = "edit-profile-save";
  save.textContent = "SAVE CHANGES";
  const status = document.createElement("p");
  status.className = "edit-profile-message";
  status.setAttribute("role", "status");
  form.append(save, status);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!name.value.trim() || !email.checkValidity()) {
      status.textContent = "Enter a valid name and email address.";
      return;
    }
    if (dob.value && new Date(dob.value + "T00:00:00") > new Date()) {
      status.textContent = "Date of birth cannot be in the future.";
      return;
    }
    save.disabled = true;
    save.textContent = "SAVING...";
    try {
      await updateProfile(user, { displayName: name.value.trim() });
      localStorage.setItem("flashtech_date_of_birth", dob.value);
      let note = "Profile name and date of birth saved.";
      if (email.value.trim().toLowerCase() !== (user.email || "").toLowerCase()) {
        await verifyBeforeUpdateEmail(user, email.value.trim());
        note += " Verify the link sent to your new email address to complete the email change.";
      }
      document.getElementById("memberName").textContent = "WELCOME, " + name.value.trim().toUpperCase();
      document.getElementById("profileName").textContent = name.value.trim().toUpperCase();
      status.textContent = note;
      save.disabled = false;
      save.textContent = "SAVED";
    } catch (error) {
      console.error("Edit Profile error:", error);
      status.textContent = error.code === "auth/requires-recent-login"
        ? "Please log out and sign in again before changing your email."
        : error.code === "auth/email-already-in-use"
          ? "That email address is already in use."
          : "Could not save. Please check your details and try again.";
      save.disabled = false;
      save.textContent = "SAVE CHANGES";
    }
  });

  libraryList.append(form);
  libraryBackdrop.hidden = false;
  profileMenu.hidden = true;
  avatarBtn.setAttribute("aria-expanded", "false");
});


function readList(key){ try{return JSON.parse(localStorage.getItem(key)||"[]");}catch{return [];} }
function showLibrary(kind){
  const saved = kind === "saved";
  libraryTitle.textContent = saved ? "Saved Videos" : "Watch History";
  libraryIntro.textContent = saved ? "Your saved tutorials will appear here." : "Tutorials you watch will appear here.";
  const items = readList(saved ? SAVED_KEY : HISTORY_KEY);
  libraryList.replaceChildren();
  if(!items.length){
    const empty=document.createElement("div"); empty.className="library-empty";
    empty.textContent=saved ? "No saved videos yet." : "No watch history yet.";
    libraryList.append(empty);
  } else {
    items.slice().reverse().forEach(item=>{
      const row = document.createElement("button");
      row.type = "button";
      row.className = "library-item library-video-link";
      row.textContent = `${item.title || "FlashTech Tutorial"}  ·  PLAY`;
      row.addEventListener("click", () => {
        libraryBackdrop.hidden = true;
        if (videoModal) openVideoModal();
      });
      libraryList.append(row);
    });
  }
  libraryBackdrop.hidden=false;
  profileMenu.hidden=true;
  avatarBtn.setAttribute("aria-expanded","false");
}
document.getElementById("openHistory")?.addEventListener("click",()=>showLibrary("history"));
document.getElementById("openSaved")?.addEventListener("click",()=>showLibrary("saved"));
document.getElementById("closeLibrary")?.addEventListener("click",()=>libraryBackdrop.hidden=true);
libraryBackdrop?.addEventListener("click",e=>{if(e.target===libraryBackdrop)libraryBackdrop.hidden=true;});
document.getElementById("changePicture")?.addEventListener("click",()=>{
  document.getElementById("pictureInput").click();
});
document.getElementById("pictureInput")?.addEventListener("change",event=>{
  const file=event.target.files?.[0]; if(!file)return;
  if(!file.type.startsWith("image/")){alert("Please select an image file.");return;}
  const reader=new FileReader();
  reader.onload=()=>{
    try{localStorage.setItem(PROFILE_PIC_KEY,reader.result);avatarImage.src=reader.result;avatarImage.hidden=false;avatarInitials.hidden=true;}
    catch{alert("This image is too large. Please choose a smaller picture.");}
  };
  reader.readAsDataURL(file);
});
// Tutorial search, floating video popup, saved videos and watch history.
const videoCard = document.getElementById("firstVideoCard");
const tutorialPlayer = document.getElementById("tutorialPlayer");
const saveVideoButton = document.getElementById("saveFirstVideo");
const tutorialSearch = document.getElementById("tutorialSearch");
const noSearchResults = document.getElementById("noSearchResults");
const searchStatus = document.getElementById("searchStatus");
const videoModal = document.getElementById("videoModal");
const openVideoButton = document.getElementById("openTutorialVideo");
const closeVideoButton = document.getElementById("closeVideoModal");
const VIDEO_TITLE = "mobile me easy pisa kese banaye";

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (error) {
    console.error("FlashTech could not save this list:", error);
    return false;
  }
}
function updateSaveButton() {
  const isSaved = readList(SAVED_KEY).some(item => item.id === "easypaisa-first-tutorial" || item.title === VIDEO_TITLE);
  saveVideoButton.textContent = isSaved ? "✓ SAVED" : "♡ SAVE VIDEO";
  saveVideoButton.classList.toggle("is-saved", isSaved);
  saveVideoButton.setAttribute("aria-pressed", String(isSaved));
}
function openVideoModal() {
  videoModal.hidden = false;
  document.body.classList.add("video-modal-open");
  updateSaveButton();
  tutorialPlayer.play().catch(() => {
    // Browser may require the visitor to press the play control.
  });
  closeVideoButton.focus();
}
function closeVideoModal() {
  tutorialPlayer.pause();
  videoModal.hidden = true;
  document.body.classList.remove("video-modal-open");
  openVideoButton.focus();
}
openVideoButton.addEventListener("click", openVideoModal);
closeVideoButton.addEventListener("click", closeVideoModal);
videoModal.addEventListener("click", event => {
  if (event.target === videoModal) closeVideoModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !videoModal.hidden) closeVideoModal();
});

saveVideoButton.addEventListener("click", () => {
  const list = readList(SAVED_KEY);
  const index = list.findIndex(item => item.id === "easypaisa-first-tutorial" || item.title === VIDEO_TITLE);
  const wasSaved = index >= 0;
  if (wasSaved) list.splice(index, 1);
  else list.push({
    id: "easypaisa-first-tutorial",
    title: VIDEO_TITLE,
    video: "videos/easypaisa-account-android.mp4",
    thumbnail: "assets/easypaisa-thumbnail.jpg",
    savedAt: Date.now()
  });

  if (!saveList(SAVED_KEY, list)) {
    alert("Video save nahi ho saki. Browser storage full ya disabled ho sakti hai. Live Server par website dobara khol kar try karein.");
    return;
  }
  updateSaveButton();
  saveVideoButton.textContent = wasSaved ? "♡ SAVE VIDEO" : "✓ SAVED TO YOUR LIBRARY";
});

window.addEventListener("storage", event => {
  if (event.key === SAVED_KEY) updateSaveButton();
});

tutorialPlayer.addEventListener("play", () => {
  const list = readList(HISTORY_KEY).filter(item => item.title !== VIDEO_TITLE);
  list.push({ title: VIDEO_TITLE, watchedAt: Date.now() });
  saveList(HISTORY_KEY, list.slice(-100));
});
tutorialPlayer.addEventListener("error", () => {
  document.getElementById("videoMissing").hidden = false;
});
tutorialPlayer.addEventListener("loadedmetadata", () => {
  document.getElementById("videoMissing").hidden = true;
});

tutorialSearch.addEventListener("input", () => {
  const query = tutorialSearch.value.trim().toLowerCase();
  const searchable = `${videoCard.dataset.videoTitle} ${videoCard.dataset.videoKeywords}`.toLowerCase();
  const matches = !query || searchable.includes(query);
  videoCard.hidden = !matches;
  noSearchResults.hidden = matches;
  searchStatus.textContent = query
    ? (matches ? "1 tutorial found." : "No matching tutorials.")
    : "Search by tutorial title or topic.";
});
updateSaveButton();


avatarBtn.addEventListener("click", () => {
  const opening = profileMenu.hidden;
  profileMenu.hidden = !opening;
  avatarBtn.setAttribute("aria-expanded", String(opening));
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".profile-wrap")) {
    profileMenu.hidden = true;
    avatarBtn.setAttribute("aria-expanded", "false");
  }
});

document.getElementById("logout")?.addEventListener("click", async (event) => {
  event.preventDefault();
  event.stopPropagation();
  const button = document.getElementById("logout");
  button.disabled = true;
  button.textContent = "SIGNING OUT...";
  try {
    await signOut(auth);
    localStorage.removeItem(PROFILE_PIC_KEY);
    window.location.replace("index.html");
  } catch (error) {
    console.error("FlashTech sign out failed:", error);
    button.disabled = false;
    button.textContent = "LOG OUT";
    alert("Logout failed. Check your internet connection and try again.");
  }
});

document.getElementById("menuBtn").addEventListener("click", () => {
  document.querySelector(".nav nav").classList.toggle("menu-open");
});
document.querySelectorAll(".nav nav a").forEach((link) => {
  link.addEventListener("click", () => document.querySelector(".nav nav").classList.remove("menu-open"));
});
