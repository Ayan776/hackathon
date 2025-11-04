const url = "https://islzrdgoqlrmhmibenui.supabase.co"
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzbHpyZGdvcWxybWhtaWJlbnVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwMjM5NjQsImV4cCI6MjA3NzU5OTk2NH0.eczvjJ-AZOX-fvblbyQLdMtRpfcJE32rjVJMtN6rDSM"
const supabaseAPI = window.supabase.createClient(url, key)
console.log(supabaseAPI)

const toast = document.getElementById("toast");

const showToast = (msg, type = "success") => {
    let textC = toast.style.color
    if (!toast) {
        console.error("Toast element not found");
        return;
    }
    toast.innerText = msg
    if (type === "error") {
        textC = "#e74c3c"
    } else {
        textC = "#2ecc71"
    }
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

const greet_user = document.getElementById("greet_user")
const login = document.getElementById("login")
const signup = document.getElementById("signup")
const logout = document.getElementById("logout")

const updateUI = async () => {
    const { data } = await supabaseAPI.auth.getSession();
    const session = data.session;

    if (session) {
        const user = session.user;
        const username = user.user_metadata.first_name || "User";

        greet_user.innerText = `Hello, ${username}!`;
        login.style.display = "none";
        signup.style.display = "none";
        logout.style.display = "inline-block";
    } else {
        greet_user.innerText = "";
        login.style.display = "inline-block";
        signup.style.display = "inline-block";
        logout.style.display = "none";
    }
}
logout.addEventListener("click", async () => {
    await supabaseAPI.auth.signOut();
    showToast("Logout successful ! Redirecting....")
    setTimeout(() => window.location.href = "login.html", 1500);
});


updateUI();

const container = document.getElementById("appointments_container");
document.addEventListener("DOMContentLoaded", async () => {

  // ✅ Get user session directly from Supabase
  const { data: { session } } = await supabaseAPI.auth.getSession();
  const currentUserID = session?.user?.id;

  if (!currentUserID) {
    showToast("Please login first!", "error");
    setTimeout(() => (window.location.href = "login.html"), 1500);
    return;
  }

  // ✅ Fetch user's appointments
  const { data: appointments, error } = await supabaseAPI
    .from("appointments")
    .select("*")
    .eq("user_id", currentUserID);

  if (error) {
    console.error("Error fetching appointments:", error.message);
    showToast("Failed to load appointments!", "error");
    return;
  }

  // ✅ Fetch doctor name for each appointment
  for (let app of appointments) {
    const { data: doctorData, error: docErr } = await supabaseAPI
      .from("doctors")
      .select("doctor_name")
      .eq("id", app.doctor_id)
      .single();

    if (docErr) console.error("Error fetching doctor:", docErr.message);
    app.doctor_name = doctorData ? doctorData.doctor_name : "Unknown";
  }

  // ✅ Render cards
  container.innerHTML = "";
  appointments.forEach(app => {
    container.innerHTML += `
 <div class="appointment-card" id="card_${app.id}">
        <div class="appointment-info">
          <h3>Patient Name: ${app.user_name}</h3>
          <h3>Doctor Name: ${app.doctor_name}</h3>
          <p><strong>Date:</strong> ${app.appointment_date}</p>
          <p><strong>Time:</strong> ${app.time_slot}</p>
        </div>
        <button class="delete-btn" data-id="${app.id}">Delete</button>
      </div>
    `;
  });

  // ✅ Delete logic
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const id = e.target.dataset.id;
      const { error: delErr } = await supabaseAPI
        .from("appointments")
        .delete()
        .eq("id", id);

      if (delErr) {
        console.error("Error deleting appointment:", delErr.message);
        showToast("Delete failed!", "error");
      } else {
        document.getElementById(`card_${id}`).remove();
        showToast("Appointment deleted!", "success");
      }
    });
  });
});