
const url = "https://islzrdgoqlrmhmibenui.supabase.co";
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzbHpyZGdvcWxybWhtaWJlbnVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwMjM5NjQsImV4cCI6MjA3NzU5OTk2NH0.eczvjJ-AZOX-fvblbyQLdMtRpfcJE32rjVJMtN6rDSM"

const supabaseAPI = window.supabase.createClient(url, key);


const toast = document.getElementById("toast");
function showToast(msg, type = "error") {
  toast.innerText = msg;
  toast.style.backgroundColor = type === "error" ? "#e74c3c" : "#2ecc71";
  toast.style.opacity = 1;
  setTimeout(() => {
    toast.style.opacity = 0;
  }, 3000);
}

const username_reg = /^[a-zA-Z0-9_]{3,20}$/;
const email_reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const lower_case = /^(?=.*[a-z])/;
const upper_case = /^(?=.*[A-Z])/;
const digit = /^(?=.*\d)/;
const special_char = /^(?=.*[\W_])/;

// Signup
const signUpButton = document.getElementById("submit-btn");
if(signUpButton){
  signUpButton.addEventListener("click", async () => {
    const user = document.getElementById("user_name").value.trim();
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("pass").value;
    const confirm_pass = document.getElementById("confirm_pass").value;

  
    document.getElementById("muted_msg").innerText = "";
    document.getElementById("muted_msg_email").innerText = "";
    document.getElementById("muted_msg_pass").innerText = "";
    document.getElementById("muted_msg_con_pass").innerText = "";

    
    let valid = true;

    if(!username_reg.test(user)){
      document.getElementById("muted_msg").innerText = "Username must be 3-20 alphanumeric characters";
      valid = false;
    }

    if(!email_reg.test(email)){
      document.getElementById("muted_msg_email").innerText = "Invalid email format";
      valid = false;
    }

    if(!lower_case.test(pass) || !upper_case.test(pass) || !digit.test(pass) || !special_char.test(pass) || pass.length < 8){
      document.getElementById("muted_msg_pass").innerText = "Password must be 8+ chars, incl. uppercase, lowercase, digit & special char";
      valid = false;
    }

    if(pass !== confirm_pass){
      document.getElementById("muted_msg_con_pass").innerText = "Passwords do not match";
      valid = false;
    }

    if(!valid) return;

    
    const { data, error } = await supabaseAPI.auth.signUp({
      email,
      password: pass,
      options: {
        data: { first_name: user }
      }
    });

    if(error){
      showToast(error.message, "error");
    } else {
      showToast("Signup successful! Redirecting to login...", "success");
      setTimeout(() => window.location.href = "login.html", 2000);
    }
  });
}

// Login
const loginButton = document.getElementById("login-btn");
if(loginButton){
  loginButton.addEventListener("click", async () => {
    const email = document.getElementById("email_l").value.trim();
    const pass = document.getElementById("password_l").value;


    document.getElementById("muted_msg_log_email").innerText = "";
    document.getElementById("muted_msg_log_pass").innerText = "";

  
    let valid = true;
    if(!email_reg.test(email)){
      document.getElementById("muted_msg_log_email").innerText = "Invalid email format";
      valid = false;
    }
    if(pass.length === 0){
      document.getElementById("muted_msg_log_pass").innerText = "Password cannot be empty";
      valid = false;
    }
    if(!valid) return;

    const { data, error } = await supabaseAPI.auth.signInWithPassword({
      email,
      password: pass
    });

    if(error){
      showToast(error.message, "error");
    } else {
      showToast("Login successful! Redirecting...", "success");
      setTimeout(() => window.location.href = "index.html", 1500);
    }
  });
}
