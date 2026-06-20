import { z } from "./library/zod.min.js";

const loginSchema = z.object({
    email: z.string().min(3, "Enter your email address"),
    password: z.string().min(1, "Password can't be empty"),
});

const signupSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters long").max(20, "Name is too long"),
    email: z.string().email("Enter valid email address"),
    phone: z.string().max(20, "Enter valid phone number").regex(/^\+?\d[\d\s-]*$/, "Phone number should contain only numbers"),
    password: z.string().min(8, "Password must be at least 8 characters long"),
});

const resetSchema = z.object({
    email: z.string().email("Enter valid email address"),
});

document.querySelectorAll(".password-toggler").forEach(el => {
    el.querySelector(".password-toggler-icon").addEventListener("click", function () {
        let inputElem = this.parentElement.querySelector("input");

        if (inputElem.type == "text") {
            inputElem.type = "password";
            this.querySelector("svg").classList.remove("show");
        } else {
            inputElem.type = "text";
            this.querySelector("svg").classList.add("show");
        }

        inputElem.focus();
    });
});

async function postData(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    return response.json();
}

function clearErrors() {
    document.querySelectorAll('[id^="error-"]').forEach(el => {
        el.parentElement.querySelector("input").classList.remove("border-red-500");
        el.textContent = "";
        el.classList.add("hidden");
    });
    const generalError = document.getElementById("general-error");
    if (generalError) {
        generalError.textContent = "";
        generalError.classList.add("hidden");
    }
}

function resetForm() {
    clearErrors();
    document.querySelectorAll("input").forEach(el => {
        el.value = "";
        el.classList.remove("border-red-500");
    });
}

function showError(field, message) {
    const errorEl = document.getElementById(`error-${field}`);
    if (errorEl) {
        errorEl.parentElement.querySelector("input").classList.add("border-red-500");
        errorEl.textContent = message;
        errorEl.classList.remove("hidden");
    } else {
        showGeneralError(message);
    }
}

function showGeneralError(message) {
    const generalError = document.getElementById("general-error");
    if (generalError) {
        generalError.textContent = message;
        generalError.classList.remove("hidden");
    } else {
        alert(message);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Login
    const loginBtn = document.getElementById("login-btn");
    if (loginBtn) {
        loginBtn.addEventListener("click", async () => {
            clearErrors();
            const email = document.getElementById("login-email").value;
            const password = document.getElementById("login-password").value;

            try {
                loginSchema.parse({ email, password });
                loginBtn.textContent = "Logging in...";
                loginBtn.disabled = true;

                const res = await postData(LOGIN_URL, { email, password });

                if (res.status === "success") {
                    window.location.href = REDIRECT_URL || DASHBOARD_URL;
                } else {
                    showGeneralError(res.message);
                }
            } catch (err) {
                if (err instanceof z.ZodError) {
                    JSON.parse(err).forEach(e => {
                        const field = e.path[0];
                        showError(field, e.message);
                    });
                } else {
                    console.error(err);
                    showGeneralError("An unexpected error occurred");
                }
            } finally {
                loginBtn.textContent = "Login";
                loginBtn.disabled = false;
            }
        });
    }

    // Signup
    const signupBtn = document.getElementById("signup-btn");
    if (signupBtn) {
        signupBtn.addEventListener("click", async () => {
            clearErrors();
            const name = document.getElementById("signup-name").value;
            const phone = document.getElementById("signup-phone").value;
            const email = document.getElementById("signup-email").value;
            const password = document.getElementById("signup-password").value;

            try {
                signupSchema.parse({ name, email, phone, password });
                signupBtn.textContent = "Creating Account...";
                signupBtn.disabled = true;

                const captchaToken = typeof turnstile !== "undefined" ? turnstile.getResponse() : "";
                const res = await postData(SIGNUP_URL, { name, email, phone, password, "cf-turnstile-response": captchaToken });

                if (res.status === "success") {
                    signupBtn.parentElement.querySelector(".success").textContent = "Account created successfully! We've sent you a confirmation link to your email.";
                    signupBtn.parentElement.querySelector(".success").classList.remove("hidden");
                    signupBtn.remove();
                    resetForm();
                } else {
                    showGeneralError(res.message);
                    
                    if (typeof turnstile !== "undefined") turnstile.reset();
                }
            } catch (err) {
                if (err instanceof z.ZodError) {
                    JSON.parse(err).forEach(e => {
                        const field = e.path[0];
                        showError(field, e.message);
                    });
                } else {
                    console.error(err);
                    showGeneralError("An unexpected error occurred");
                }
            } finally {
                signupBtn.textContent = "Create Account";
                signupBtn.disabled = false;
            }
        });
    }

    // Reset Password
    const resetBtn = document.getElementById("reset-btn");
    if (resetBtn) {
        resetBtn.addEventListener("click", async () => {
            clearErrors();
            const email = document.getElementById("reset-email").value;

            try {
                resetSchema.parse({ email });

                resetBtn.textContent = "Sending...";
                resetBtn.disabled = true;

                const res = await postData(RESET_PASSWORD_URL, { email });

                if (res.status === "success") {
                    alert("Password reset link sent!");
                } else {
                    const generalError = document.getElementById("general-error");
                    if (generalError) showGeneralError(res.message);
                    else alert(res.message);
                }
            } catch (err) {
                if (err instanceof z.ZodError) {
                    err.errors.forEach(e => {
                        const field = e.path[0];
                        const errorEl = document.getElementById(`error-${field}`);
                        if (errorEl) showError(field, e.message);
                        else alert(e.message);
                    });
                } else {
                    console.error(err);
                    alert("An error occurred");
                }
            } finally {
                resetBtn.textContent = "Send password reset link";
                resetBtn.disabled = false;
            }
        });
    }


    document.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            document.querySelector("button[type='submit']").dispatchEvent(new Event("click"));
        }
    })
});