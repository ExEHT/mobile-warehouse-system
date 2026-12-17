"use strict";

document.addEventListener("DOMContentLoaded", () => {
    initializeFormValidation();
    initializeConfirmations();
    initializeSubmitProtection();
    initializeAlerts();
    initializeMobileNavigation();
    initializeConnectionStatus();
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/static/sw.js").catch(() => {});
    }
});

function initializeFormValidation() {
    const forms = document.querySelectorAll("form");

    forms.forEach((form) => {
        form.addEventListener("submit", (event) => {
            if (!form.checkValidity()) {
                event.preventDefault();
                form.reportValidity();
            }
        });
    });

    const quantityInputs = document.querySelectorAll(
        'input[name="quantity"], input[name="counted_quantity"]'
    );

    quantityInputs.forEach((input) => {
        input.addEventListener("input", () => {
            const minimum = input.name === "counted_quantity" ? 0 : 0.01;
            const value = Number(input.value);
            const validPrecision = Number.isFinite(value) &&
                Math.abs(value * 100 - Math.round(value * 100)) < 1e-8;

            if (input.value !== "" && (!validPrecision || value < minimum)) {
                input.setCustomValidity(
                    `Lütfen en az ${minimum} ve en fazla iki ondalık basamak içeren bir miktar girin.`
                );
            } else {
                input.setCustomValidity("");
            }
        });
    });
}

function initializeConfirmations() {
    const confirmationForms = document.querySelectorAll("form[data-confirm]");

    confirmationForms.forEach((form) => {
        form.addEventListener("submit", (event) => {
            const message = form.dataset.confirm || "Bu işlemi gerçekleştirmek istiyor musunuz?";
            if (!window.confirm(message)) event.preventDefault();
        });
    });
}

function initializeSubmitProtection() {
    document.querySelectorAll('form[method="post" i]').forEach((form) => {
        form.addEventListener("submit", (event) => {
            if (event.defaultPrevented || navigator.onLine === false) return;

            const submitButtons = form.querySelectorAll(
                'button[type="submit"], input[type="submit"]'
            );
            submitButtons.forEach((button) => {
                button.disabled = true;
                if (button.tagName === "BUTTON") {
                    button.dataset.originalText = button.textContent;
                    button.textContent = "İşleniyor...";
                } else {
                    button.dataset.originalValue = button.value;
                    button.value = "İşleniyor...";
                }
            });
        });
    });
}

function initializeAlerts() {
    document.querySelectorAll(".alert").forEach((alert) => {
        const closeButton = alert.querySelector("[data-alert-close]");
        if (closeButton) closeButton.addEventListener("click", () => alert.remove());
    });
}

function initializeMobileNavigation() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const navigation = document.querySelector(".app-nav");
    if (!toggle || !navigation) return;

    toggle.addEventListener("click", () => {
        const isExpanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isExpanded));
        navigation.classList.toggle("is-open", !isExpanded);
    });
}

function initializeConnectionStatus() {
    const status = document.getElementById("connection-status");
    if (!status) return;

    const showStatus = (message, state) => {
        status.textContent = message;
        status.className = `connection-status is-${state}`;
        status.hidden = false;
    };

    const handleOffline = () => {
        showStatus(
            "İnternet bağlantısı kesildi. Stok işlemleri sunucuya kaydedilemez. Bağlantı gelene kadar işlem göndermeyin.",
            "offline"
        );
    };

    const handleOnline = () => {
        showStatus(
            "Bağlantı yeniden kuruldu. Kesinti sırasında gönderdiğiniz son işlemin kaydedilip kaydedilmediğini Stok Hareketleri bölümünden kontrol edin. Sistem işlemi otomatik tekrarlamaz.",
            "reconnected"
        );
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    document.querySelectorAll('form[method="post" i]').forEach((form) => {
        form.addEventListener("submit", (event) => {
            if (navigator.onLine === false) {
                event.preventDefault();
                handleOffline();
            }
        });
    });

    if (navigator.onLine === false) handleOffline();
}
