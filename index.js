document.getElementById("login").addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.toLowerCase().trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    
    try{
        const response = await fetch("index.php", {
            method: "POST",
            body: formData
        })

        const data = await response.json();

        if (data.success) {
            alert("Login Successful!");
            window.location.href = "dashboard/dashboard.html";
        } else {
            alert("Invalid email or password.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Please try again.");
    }
});