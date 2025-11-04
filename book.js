const url = "https://islzrdgoqlrmhmibenui.supabase.co"
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzbHpyZGdvcWxybWhtaWJlbnVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwMjM5NjQsImV4cCI6MjA3NzU5OTk2NH0.eczvjJ-AZOX-fvblbyQLdMtRpfcJE32rjVJMtN6rDSM"
const supabaseAPI = window.supabase.createClient(url, key)
console.log( supabaseAPI)

const toast = document.getElementById("toast");

const showToast = (msg, type = "success") => {
  let textC = toast.style.color
   if (!toast) {
      console.error("Toast element not found");
      return;
    }
    toast.innerText = msg
    if(type === "error"){
      textC = "#e74c3c" 
    }else{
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

  if(session){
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
  showToast("Logout successful ! Redirecting...." )
  setTimeout(() => window.location.href = "login.html", 1500);
});


updateUI();


const fetchData = async () => {
  const { data, error } = await supabaseAPI
  .from('doctors')
  .select()
  console.log(data)
  const daysList = JSON.parse(data[0].available_days).join(", ");
  const doctors = document.getElementById("doctors")
  doctors.innerHTML = ""
  
  data.forEach(doc => {
    doctors.innerHTML += `
    
    <a href="bookAppointmentsForm.html?doc_id=${doc.id}"><div class="doctor-card">
                <img src="${doc.img_url}" alt="Doctor Image" class="doctor-img" />
                <div class="doctor-info">
                    <h3 class="doctor-name">${doc.doctor_name}</h3>
                    <p class="specialization">${doc.specialization}</p>
                    <p class="availability">
                        <strong>Days:</strong> ${daysList}
                    </p> 
                    <p class="availability">
                        <strong>Time:</strong> ${doc.available_time}
                    </p>
                    <button class="book-btn">Book Appointment</button>
                </div>
            </div> 
    `
  });
}
fetchData()