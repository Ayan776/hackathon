// Supabase setup
const url = "https://islzrdgoqlrmhmibenui.supabase.co";
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzbHpyZGdvcWxybWhtaWJlbnVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwMjM5NjQsImV4cCI6MjA3NzU5OTk2NH0.eczvjJ-AZOX-fvblbyQLdMtRpfcJE32rjVJMtN6rDSM";
const supabaseAPI = window.supabase.createClient(url, key);

// Toast helper
const toast = document.getElementById("toast");
const showToast = (msg, type = "success") => {
    if (!toast) return console.error("Toast element not found");
    toast.innerText = msg;
    toast.style.color = type === "error" ? "#e74c3c" : "#fff";
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
};

// UI elements
const greet_user = document.getElementById("greet_user");
const login = document.getElementById("login");
const signup = document.getElementById("signup");
const logout = document.getElementById("logout");

const updateUI = async () => {
    const { data } = await supabaseAPI.auth.getSession();
    const session = data.session;
    if (session) {
        const username = session.user.user_metadata.first_name || "User";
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
};
logout.addEventListener("click", async () => {
    await supabaseAPI.auth.signOut();
    showToast("Logout successful! Redirecting...");
    setTimeout(() => window.location.href = "login.html", 1500);
});
updateUI();

// Booking form elements
const patientNameInput = document.getElementById("patientName");
const appointmentDateInput = document.getElementById("appointmentDate");
const slotsDropdown = document.getElementById("slotsDropdown");
const appointmentForm = document.getElementById("appointmentForm");

const urlParams = new URLSearchParams(window.location.search);
const docId = urlParams.get("doc_id");

let selectedDoctor = null;

// Get logged-in user_id
const getUserId = async () => {
    const { data: { session } } = await supabaseAPI.auth.getSession();
    return session?.user?.id;
};

// Fetch doctor data
const fetchDoctorData = async () => {
    const { data, error } = await supabaseAPI.from("doctors").select("*");
    if (error) return console.error(error.message);

    selectedDoctor = data.find(d => d.id == docId);
    if (!selectedDoctor) {
        showToast("Doctor not found!", "error");
        return;
    }

    console.log(selectedDoctor)
const doc_card = document.getElementById("doc_card_container");
doc_card.innerHTML = `
    <a href="bookAppointmentsForm.html?doc_id=${selectedDoctor.id}">
        <div class="doctor-card">
            <img src="${selectedDoctor.img_url}" alt="Doctor Image" class="doctor-img" />
            <div class="doctor-info">
                <h3 class="doctor-name">${selectedDoctor.doctor_name}</h3>
                <p class="specialization">${selectedDoctor.specialization}</p>
                <p class="availability">
                    <strong>Days:</strong> ${JSON.parse(selectedDoctor.available_days).join(", ")}
                </p> 
                <p class="availability">
                    <strong>Time:</strong> ${selectedDoctor.available_time}
                </p>
        </div>
        </div>
    </a>
`;



    // Populate slots dropdown
    slotsDropdown.innerHTML = "";
    JSON.parse(selectedDoctor.available_slots).forEach(slot => {
        const option = document.createElement("option");
        option.value = slot;
        option.textContent = slot;
        slotsDropdown.appendChild(option);
    });

    // Set min date as today
    const today = new Date().toISOString().split("T")[0];
    appointmentDateInput.setAttribute("min", today);
};
fetchDoctorData();

// Validate date against doctor's available days
const isValidDoctorDay = (dateStr, availableDays) => {
    const dayIndex = new Date(dateStr).getDay();
    const dayMap = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayMap[dayIndex];
    return JSON.parse(availableDays).includes(dayName);
};

// Handle form submission
appointmentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const patientName = patientNameInput.value.trim();
    const appointmentDate = appointmentDateInput.value;
    const timeSlot = slotsDropdown.value;
    const userId = await getUserId();

    // Validation
    if (!userId) {
        showToast("Please login first!", "error");
        setTimeout(() => window.location.href = "login.html", 1500);
        return;
    }
    if (!patientName) return showToast("Enter your name!", "error");
    if (!appointmentDate) return showToast("Pick a date!", "error");
    if (!timeSlot) return showToast("Select a time slot!", "error");
    if (!isValidDoctorDay(appointmentDate, selectedDoctor.available_days)) {
        return showToast(`Doctor is not available on this day!`, "error");
    }

    // Insert into Supabase appointments table
    const { data, error } = await supabaseAPI
        .from("appointments")
        .insert([{
            user_id: userId,
            doctor_id: selectedDoctor.id,
            appointment_date: appointmentDate,
            time_slot: timeSlot,
            user_name: patientName,
        }]);

    if (error) {
        console.error(error.message);
        showToast("Failed to book appointment!", "error");
    } else {
showToast("Appointment Booked !", "Redirecting...");
        setTimeout(() => window.location.href = "myAppointments.html", 1500);
        patientNameInput.value = "";
        appointmentDateInput.value = "";
        slotsDropdown.selectedIndex = 0;
    }
});
