
const url = "https://islzrdgoqlrmhmibenui.supabase.co"
const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzbHpyZGdvcWxybWhtaWJlbnVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIwMjM5NjQsImV4cCI6MjA3NzU5OTk2NH0.eczvjJ-AZOX-fvblbyQLdMtRpfcJE32rjVJMtN6rDSM"
const supabaseAPI = window.supabase.createClient(url, key)
console.log( supabaseAPI)


const fetchReviews = async () => {
    const { data, error } = await supabaseAPI
  .from('reviews')
  .select()
  if(error){
    console.error(error.message)
  }else{
    console.log(data)
  }
  const carousel = document.getElementById("reviews-carousel");
  carousel.innerHTML = ""; // clear any existing items

  data.forEach((review) => {
    const item = document.createElement("div");
    item.classList.add("item");
    item.innerHTML = `
      <i class="fa-solid fa-circle-user user_icon"></i>
      <p>"${review.review}"</p>
      <h4>- ${review.name}</h4>
    `;
    carousel.appendChild(item);
  });


  
  $(document).ready(function(){
      $('.owl-carousel').owlCarousel({
          items: 3,
          loop: true,
          margin: 15,
          autoplay: true,
          autoplayTimeout: 2500,
          autoplayHoverPause: true,
          responsive: {
        0: { items: 1 },
      600: { items: 2 },
      1000: { items: 3 }
    }
});
});
}

fetchReviews()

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

console.log(toast)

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

const book = document.getElementById("bookApp");
const VMA = document.getElementById("VMA");

const getSession = async (redirectPage, e) => {
  if (e) e.preventDefault(); 

  const { data, error } = await supabaseAPI.auth.getSession();
  if (error) {
    console.error(error.message);
    showToast("Error checking session!");
    return;
  }

  const session = data?.session;

  if (!session) {
    showToast("Please login first! Redirecting...");
    setTimeout(() => (window.location.href = "login.html"), 1500);
  } else {
    showToast("Please wait! Redirecting...");
    setTimeout(() => (window.location.href = redirectPage), 1500);
  }
};


book.addEventListener("click", (e) => getSession("bookAppointments.html", e));
VMA.addEventListener("click", (e) => getSession("myAppointments.html", e));


