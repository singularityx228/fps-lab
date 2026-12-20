(function () {
    const gate = document.getElementById("auth-gate");
    const closeBtn = document.getElementById("auth-close");
    const openBtn = document.getElementById("auth-open");
    const form = document.getElementById("auth-form");
    const usernameInput = document.getElementById("auth-username");
    const passwordInput = document.getElementById("auth-password");
    const passwordWrap = document.getElementById("auth-password-wrap");
    const generatedWrap = document.getElementById("auth-generated-wrap");
    const generatedEl = document.getElementById("auth-generated-password");
    const regenerateBtn = document.getElementById("auth-regenerate");
    const messageEl = document.getElementById("auth-message");
    const submitBtn = document.getElementById("auth-submit");
    const toggleBtn = document.getElementById("auth-toggle-mode");
    const titleEl = document.getElementById("auth-title");
    const subtitleEl = document.getElementById("auth-subtitle");
    const accountEl = document.getElementById("auth-account");
    const userEmailEl = document.getElementById("auth-user-email");
    const logoutBtn = document.getElementById("auth-logout");
    const setupEl = document.getElementById("auth-setup");

    if (!gate || !form) {
        return;
    }

    const config = window.FPSLAB_SUPABASE || {};
    const hasSdk = Boolean(window.supabase && typeof window.supabase.createClient === "function");
    const configured = Boolean(config.url && config.anonKey && hasSdk);
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

    let mode = "login";
    let client = null;
    let generatedPassword = "";

    function accountEmail(username) {
        return username.trim().toLowerCase() + "@users.fpslab.app";
    }

    function displayName(session) {
        const meta = (session && session.user && session.user.user_metadata) || {};
        if (meta.username) {
            return meta.username;
        }
        return ((session && session.user && session.user.email) || "Hesap").split("@")[0];
    }

    function randomPassword() {
        const bytes = new Uint8Array(12);
        crypto.getRandomValues(bytes);
        let value = "";
        for (let i = 0; i < bytes.length; i += 1) {
            value += alphabet[bytes[i] % alphabet.length];
        }
        return value;
    }

    function fillGeneratedPassword() {
        generatedPassword = randomPassword();
        if (generatedEl) {
            generatedEl.textContent = generatedPassword;
        }
    }

    function setMessage(text, kind) {
        if (!messageEl) {
            return;
        }
        messageEl.textContent = text || "";
        messageEl.dataset.kind = kind || "";
    }

    function setMode(next) {
        mode = next;
        const isLogin = mode === "login";
        if (titleEl) {
            titleEl.textContent = isLogin ? "Giriş yap" : "Hesap oluştur";
        }
        if (subtitleEl) {
            subtitleEl.textContent = isLogin
                ? "Kullanıcı adın ve şifrenle devam et."
                : "Bir kullanıcı adı seç. Şifren otomatik üretilir.";
        }
        if (submitBtn) {
            submitBtn.textContent = isLogin ? "Giriş yap" : "Hesap oluştur";
        }
        if (toggleBtn) {
            toggleBtn.textContent = isLogin
                ? "Hesabın yok mu? Kayıt ol"
                : "Zaten hesabın var mı? Giriş yap";
        }
        if (passwordWrap) {
            passwordWrap.hidden = !isLogin;
        }
        if (generatedWrap) {
            generatedWrap.hidden = isLogin;
        }
        if (passwordInput) {
            passwordInput.required = isLogin;
            passwordInput.value = "";
        }
        if (!isLogin) {
            fillGeneratedPassword();
        }
        setMessage("");
    }

    function openGate() {
        gate.hidden = false;
        document.body.classList.add("auth-locked");
        if (usernameInput) {
            window.setTimeout(() => usernameInput.focus(), 50);
        }
    }

    function closeGate() {
        gate.hidden = true;
        document.body.classList.remove("auth-locked");
    }

    function showSignedIn(session) {
        closeGate();
        if (accountEl) {
            accountEl.hidden = false;
        }
        if (openBtn) {
            openBtn.hidden = true;
        }
        if (userEmailEl) {
            userEmailEl.textContent = displayName(session);
        }
    }

    function showSignedOut() {
        if (accountEl) {
            accountEl.hidden = true;
        }
        if (openBtn) {
            openBtn.hidden = false;
        }
        if (userEmailEl) {
            userEmailEl.textContent = "";
        }
    }

    function readUsername() {
        const username = usernameInput.value.trim();
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
            throw new Error("Kullanıcı adı 3-20 karakter, harf, sayı veya _ olmalı.");
        }
        return username;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!client) {
            setMessage("Hesap servisine şu anda bağlanılamıyor.", "error");
            return;
        }

        setMessage("");
        submitBtn.disabled = true;

        try {
            const username = readUsername();
            const email = accountEmail(username);

            if (mode === "login") {
                const { error } = await client.auth.signInWithPassword({
                    email,
                    password: passwordInput.value
                });
                if (error) {
                    throw error;
                }
            } else {
                const { data, error } = await client.auth.signUp({
                    email,
                    password: generatedPassword,
                    options: { data: { username } }
                });
                if (error) {
                    throw error;
                }
                if (!data.session) {
                    setMode("login");
                    usernameInput.value = username;
                    setMessage(
                        "Hesap hazır. Ürettiğin şifreyi yazıp giriş yapabilirsin.",
                        "ok"
                    );
                }
            }
        } catch (error) {
            setMessage((error && error.message) || "İşlem başarısız.", "error");
        } finally {
            submitBtn.disabled = false;
        }
    }

    async function handleLogout() {
        if (!client) {
            return;
        }
        await client.auth.signOut();
        setMode("login");
        form.reset();
        setMessage("");
        showSignedOut();
    }

    // Modal açma/kapama olayları (site her zaman kullanılabilir)
    if (openBtn) {
        openBtn.addEventListener("click", openGate);
    }
    if (closeBtn) {
        closeBtn.addEventListener("click", closeGate);
    }
    gate.addEventListener("click", function (event) {
        if (event.target === gate) {
            closeGate();
        }
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !gate.hidden) {
            closeGate();
        }
    });

    if (!configured) {
        if (setupEl) {
            setupEl.hidden = false;
        }
        form.hidden = true;
        if (titleEl) {
            titleEl.textContent = "Hesap servisi hazır değil";
        }
        if (subtitleEl) {
            subtitleEl.textContent = "Supabase bağlantısı kurulamadığında bile FPS hesaplayıcıyı özgürce kullanabilirsin.";
        }
        showSignedOut();
        return;
    }

    try {
        client = window.supabase.createClient(config.url, config.anonKey);

        client.auth.onAuthStateChange(function (_event, session) {
            if (session) {
                showSignedIn(session);
            } else {
                showSignedOut();
            }
        });

        client.auth.getSession().then(function (result) {
            if (result && result.data && result.data.session) {
                showSignedIn(result.data.session);
            } else {
                showSignedOut();
            }
        }).catch(function () {
            showSignedOut();
        });
    } catch (error) {
        console.warn("Supabase başlatılamadı:", error);
        showSignedOut();
    }

    form.addEventListener("submit", handleSubmit);
    if (toggleBtn) {
        toggleBtn.addEventListener("click", function () {
            setMode(mode === "login" ? "signup" : "login");
        });
    }
    if (regenerateBtn) {
        regenerateBtn.addEventListener("click", fillGeneratedPassword);
    }
    if (logoutBtn) {
        logoutBtn.addEventListener("click", handleLogout);
    }

    setMode("login");
}());
