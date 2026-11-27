"use strict";

const API_BASE = "/api/auth";

async function sendAuthRequest(endpoint, data) {
    const response = await fetch(`${API_BASE}/${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Authentication failed.");
    }

    return result;
}

function showAuthMessage(message, isError = false) {
    const messageElement = document.getElementById("message");

    if (!messageElement) return;

    messageElement.textContent = message;
    messageElement.style.color = isError ? "#ef4444" : "#22c55e";
}

// REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (password.length < 8) {
            showAuthMessage("Password must contain at least 8 characters.", true);
            return;
        }

        if (password !== confirmPassword) {
            showAuthMessage("Passwords do not match.", true);
            return;
        }

        const button = registerForm.querySelector("button[type='submit']");
        button.disabled = true;

        try {
            await sendAuthRequest("register", {
                full_name: name,
                email,
                password
            });

            showAuthMessage("Account created! Please login.");

            registerForm.reset();

        } catch (error) {
            showAuthMessage(error.message, true);
        } finally {
            button.disabled = false;
        }
    });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const button = loginForm.querySelector("button[type='submit']");
        button.disabled = true;

        try {
            const result = await sendAuthRequest("login", {
                email,
                password
            });

            if (result.user) {
                localStorage.setItem(
                    "aurora_user",
                    JSON.stringify(result.user)
                );
            }

            showAuthMessage("Login successful!");

            window.location.href = "index.html";

        } catch (error) {
            showAuthMessage(error.message, true);
        } finally {
            button.disabled = false;
        }
    });
}
