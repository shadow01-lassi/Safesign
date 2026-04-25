// SafeSign AI — Firebase Authentication logic

const firebaseConfig = {
  apiKey: "AIzaSyCDWHw48VOdkZt913r85xSqvTXsUXXz8HU",
  authDomain: "hack-5afeb.firebaseapp.com",
  projectId: "hack-5afeb",
  storageBucket: "hack-5afeb.firebasestorage.app",
  messagingSenderId: "806262490189",
  appId: "1:806262490189:web:ab96ad3a056c13f513c804",
  measurementId: "G-TFC260WWR0"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

document.addEventListener("DOMContentLoaded", () => {
  // Toggle forms
  const goSignupBtn = document.getElementById("go-signup");
  const goLoginBtn = document.getElementById("go-login");

  if (goSignupBtn) {
    goSignupBtn.addEventListener("click", () => {
      document.body.classList.add("is-signup");
      clearErrors();
    });
  }

  if (goLoginBtn) {
    goLoginBtn.addEventListener("click", () => {
      document.body.classList.remove("is-signup");
      clearErrors();
    });
  }

  // Handle Login
  const loginForm = document.getElementById("form-login");
  const loginError = document.getElementById("login-error");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;
      const btn = document.getElementById("btn-login");

      btn.textContent = "Signing in...";
      btn.disabled = true;

      auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
          window.location.href = "index.html"; // Redirect to dashboard/home on success
        })
        .catch((error) => {
          loginError.textContent = error.message;
          btn.textContent = "Sign In";
          btn.disabled = false;
        });
    });
  }

  // Handle Signup
  const signupForm = document.getElementById("form-signup");
  const signupError = document.getElementById("signup-error");

  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("signup-name").value;
      const email = document.getElementById("signup-email").value;
      const password = document.getElementById("signup-password").value;
      const btn = document.getElementById("btn-signup");

      btn.textContent = "Creating Account...";
      btn.disabled = true;

      auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
          // Optionally update the user's display name
          userCredential.user.updateProfile({ displayName: name })
            .then(() => {
              window.location.href = "index.html";
            });
        })
        .catch((error) => {
          signupError.textContent = error.message;
          btn.textContent = "Create Account";
          btn.disabled = false;
        });
    });
  }

  function clearErrors() {
    if(loginError) loginError.textContent = "";
    if(signupError) signupError.textContent = "";
  }
});
