document.addEventListener("DOMContentLoaded", function () {
   
    const form = document.querySelector("form"); 
    const errorMessage = document.getElementById("error-message") || document.createElement("p");
    

    if (!document.getElementById("error-message")) {
        errorMessage.id = "error-message";
        errorMessage.style.color = "red";
        errorMessage.style.textAlign = "center";
        errorMessage.style.display = "none";
        form.prepend(errorMessage);
    }

    form.addEventListener("submit", async function (e) {
        e.preventDefault(); 


        const username = document.getElementById("username") ? document.getElementById("username").value : document.querySelector('input[type="text"]').value;
        const email = document.getElementById("email") ? document.getElementById("email").value : document.querySelector('input[type="email"]').value;
        const password = document.getElementById("password") ? document.getElementById("password").value : document.querySelector('input[type="password"]').value;
        const role = document.querySelector("select").value; 

        try {
            
            const response = await fetch("http://127.0.0.1:8000/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    full_name: username,  
                    email: email,
                    password: password,
                    role: role
                })
            });

            if (response.ok) {
                alert("Registration Successful! Please login.");
                window.location.href = "login.html"; 
            } 
          
            else {
                const data = await response.json();
                let errorText = "Registration failed. Try again.";
                
                
                if (typeof data.detail === 'string') {
                    errorText = data.detail;
                } else if (Array.isArray(data.detail)) {
                    errorText = data.detail.map(err => err.msg).join(", ");
                }
                
                errorMessage.innerText = errorText;
                errorMessage.style.display = "block";
            }
        } catch (error) {
            console.error("Fetch Error:", error);
            errorMessage.innerText = "Network Error: Cannot connect to the server.";
            errorMessage.style.display = "block";
        }
    });
});