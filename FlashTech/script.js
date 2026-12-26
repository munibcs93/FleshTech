import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

// FlashTech Firebase web app configuration supplied for project fleshtech-195a.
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
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const $ = (id) => document.getElementById(id);
let mode = "login";
let busy = false;

function showMessage(message, type = "error") {
  const el = $("message");
  el.textContent = message;
  el.style.color = type === "success" ? "#f5c542" : "#ffaaaa";
}

function friendlyError(error) {
  const code = error?.code || "";
  const messages = {
    "auth/email-already-in-use": "This email already has an account. Please log in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Please choose a stronger password (at least 6 characters).",
    "auth/user-not-found": "No account was found with this email. Please sign up first.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/popup-blocked": "Your browser blocked the Google sign-in popup. Allow popups and try again.",
    "auth/unauthorized-domain": "This website address is not authorized in Firebase. Add localhost and 127.0.0.1 in Firebase Authentication settings.",
    "auth/operation-not-allowed": "This sign-in method is not enabled. Turn it on in Firebase Authentication settings.",
    "auth/network-request-failed": "Network error. Check your internet connection and try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a little and try again."
  };
  return messages[code] || `Sign-in failed (${code || "unknown error"}). Check Firebase settings and try again.`;
}

function setBusy(value) {
  busy = value;
  const submit = document.querySelector(".primary");
  const google = $("google");
  submit.disabled = value;
  google.disabled = value;
  submit.style.opacity = value ? ".7" : "1";
  google.style.opacity = value ? ".7" : "1";
  $("submitText").textContent = value
    ? "PLEASE WAIT..."
    : (mode === "signup" ? "CREATE MY ACCOUNT" : "LOGIN TO FLASHTECH");
}

function setMode(next) {
  mode = next;
  const signup = mode === "signup";
  $("nameWrap").hidden = !signup;
  $("meta").hidden = signup;
  document.querySelector(".tabs").classList.toggle("signup", signup);
  $("loginTab").classList.toggle("active", !signup);
  $("signupTab").classList.toggle("active", signup);
  $("heading").textContent = signup ? "CREATE YOUR ACCOUNT" : "WELCOME BACK";
  $("subheading").textContent = signup
    ? "JOIN FLASHTECH AND START LEARNING."
    : "SIGN IN TO CONTINUE YOUR JOURNEY.";
  $("submitText").textContent = signup ? "CREATE MY ACCOUNT" : "LOGIN TO FLASHTECH";
  $("switchText").innerHTML = signup
    ? 'ALREADY HAVE AN ACCOUNT? <button id="switch" type="button">LOGIN INSTEAD</button>'
    : 'NEW TO FLASHTECH? <button id="switch" type="button">CREATE AN ACCOUNT</button>';
  $("switch").onclick = () => setMode(signup ? "login" : "signup");
  showMessage("");
  $("password").autocomplete = signup ? "new-password" : "current-password";
}

$("loginTab").addEventListener("click", () => setMode("login"));
$("signupTab").addEventListener("click", () => setMode("signup"));
$("switch").addEventListener("click", () => setMode("signup"));

$("show").addEventListener("click", () => {
  const input = $("password");
  input.type = input.type === "password" ? "text" : "password";
  $("show").textContent = input.type === "password" ? "SHOW" : "HIDE";
});

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;

  const email = $("email").value.trim();
  const password = $("password").value;
  const fullName = $("name").value.trim();

  if (mode === "signup" && !fullName) {
    showMessage("PLEASE ENTER YOUR NAME.");
    $("name").focus();
    return;
  }
  if (!$("email").checkValidity()) {
    showMessage("PLEASE ENTER A VALID EMAIL ADDRESS.");
    $("email").focus();
    return;
  }
  if (password.length < 6) {
    showMessage("PASSWORD MUST BE AT LEAST 6 CHARACTERS.");
    $("password").focus();
    return;
  }

  setBusy(true);
  try {
    const persistence = $("remember").checked || mode === "signup"
      ? browserLocalPersistence
      : browserSessionPersistence;
    await setPersistence(auth, persistence);

    if (mode === "signup") {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: fullName });
      showMessage(`ACCOUNT CREATED SUCCESSFULLY. WELCOME, ${fullName.toUpperCase()}!`, "success");
      window.location.href = "home.html";
    } else {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      showMessage(`LOGIN SUCCESSFUL. WELCOME ${((credential.user.displayName || credential.user.email).toUpperCase())}!`, "success");
      window.location.href = "home.html";
    }
  } catch (error) {
    showMessage(friendlyError(error));
  } finally {
    setBusy(false);
  }
});

$("google").addEventListener("click", async () => {
  if (busy) return;
  setBusy(true);
  try {
    await setPersistence(auth, browserLocalPersistence);
    const result = await signInWithPopup(auth, googleProvider);
    showMessage(`GOOGLE LOGIN SUCCESSFUL. WELCOME ${(result.user.displayName || result.user.email).toUpperCase()}!`, "success");
    window.location.href = "home.html";
  } catch (error) {
    showMessage(friendlyError(error));
  } finally {
    setBusy(false);
  }
});

$("forgot").addEventListener("click", async (event) => {
  event.preventDefault();
  const email = $("email").value.trim();
  if (!email || !$("email").checkValidity()) {
    showMessage("ENTER YOUR EMAIL ADDRESS FIRST, THEN CLICK FORGOT PASSWORD.");
    $("email").focus();
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("PASSWORD RESET EMAIL SENT. CHECK YOUR INBOX.", "success");
  } catch (error) {
    showMessage(friendlyError(error));
  }
});

// Keep the current Firebase session available to the page.
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.info("FlashTech authenticated user:", user.uid);
  }
});
