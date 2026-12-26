FLASHTECH - FIREBASE LOGIN & SIGN UP

This package includes Firebase Authentication code for the existing FlashTech black-and-gold login page.

CONNECTED METHODS
- Email + password account creation
- Email + password login
- Google popup sign-in
- Password reset email
- Remember me persistence
- User display name on new accounts

FIREBASE CONSOLE SETUP (REQUIRED)
1. Open https://console.firebase.google.com/
2. Select project: fleshtech-195a6
3. Open Build > Authentication > Get started.
4. In Sign-in method, enable Email/Password and Google.
5. For Google, select a support email and save.
6. Open Authentication > Settings > Authorized domains.
7. Add localhost and 127.0.0.1 if they are not already listed.

RUN
1. Extract this ZIP into a new folder.
2. Open that folder in VS Code.
3. Start the page using the Live Server extension (do not open the HTML as file://).
4. Test Sign Up with an email you can access, then log out/return and test Login.

IMPORTANT
- Firebase configuration is included from the web app details previously supplied for fleshtech-195a6.
- This code has been prepared but cannot be tested against your Firebase project from this chat.
- If you see auth/unauthorized-domain, add the exact hostname shown in your browser address bar under Firebase Authentication > Settings > Authorized domains.
- Do not share account passwords or verification codes.


NEW HOME PAGE
- Added home.html and home.css with the approved premium black-and-gold design.
- The right-side smartphone is a CSS illustration with a gentle floating animation; no video plays inside it.
- Tutorial videos are in a separate Explore Tutorials section.
- Successful email login, sign up, and Google sign-in redirect to home.html.
- The home page checks Firebase login state; signed-out visitors return to index.html.
- Log Out signs out of Firebase and returns to the login page.

NOTE
- Keep all six files in the same folder: index.html, style.css, script.js, home.html, home.css, home.js.
- Run with VS Code Live Server, not by opening index.html directly.
- Ensure Email/Password and Google providers are enabled and your development hostname is authorized in Firebase.


UPDATED PROFILE FEATURES
- Original logo is loaded from assets/flashtech-logo.png on login and home pages.
- Profile menu includes Watch History, Saved Videos, Change Picture and Log Out.
- Change Picture stores the selected image in this browser on this device.
- Watch History and Saved Videos panels are ready. To populate them, tutorial playback must dispatch a "flashtech:video-watched" event with {title}, and save buttons must use data-save-video inside a card with data-video-title.
- Until tutorial playback/save controls are connected, the panels will correctly show an empty-state message.
- Copy your original logo image into assets and name it exactly flashtech-logo.png.


LATEST UPDATE - VIDEO TUTORIALS
- Added a responsive video player in the Explore Tutorials section.
- Added tutorial search.
- Added a Save/Unsave button connected to the Saved Videos profile panel.
- Video playback adds the tutorial to Watch History.
- The first tutorial video is included: videos/easypaisa-account-android.mp4
- The actual video was not included in the uploaded ZIP. Copy your own MP4 into the videos folder and name it first-tutorial.mp4.
- The displayed tutorial title is: mobile me easy pisa kese banaye.
- Search currently searches the tutorial title and keywords in home.html's data-video-keywords attribute.
- Saved videos, watch history, and profile picture are stored in this browser on this device (localStorage), not synced between devices.
- Firebase login, Google login, password reset, profile editing and logout code have been retained from the uploaded project.

RUN
1. Extract the updated ZIP.
2. Open the FlashTech folder in VS Code.
3. Start index.html using Live Server.
4. Sign in, then open Tutorials on the home page.
5. The Easypaisa tutorial video is already included and should play from the Tutorials section.
