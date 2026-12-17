
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    initializeFormValidation();
    initializeConfirmations();
    initializeAlerts();
    initializeMobileNavigation();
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
            const minimum = input.name === "counted_quantity" ? 0 : 1;
            const value = Number(input.value);

            if (input.value !== "" && (!Number.isInteger(value) || value < minimum)) {
                input.setCustomValidity(
                    `Lütfen ${minimum} veya daha büyük bir tam sayı girin.`
                );
            } else {
                input.setCustomValidity("");
            }
        });
    });
}

function initializeConfirmations() {
    const confirmationForms = document.querySelectorAll(
        "form[data-confirm]"
    );

    confirmationForms.forEach((form) => {
        form.addEventListener("submit", (event) => {
            const message = form.dataset.confirm || "Bu işlemi gerçekleştirmek istiyor musunuz?";

            if (!window.confirm(message)) {
                event.preventDefault();
            }
        });
    });
}

function initializeAlerts() {
    const alerts = document.querySelectorAll(".alert");

    alerts.forEach((alert) => {
        const closeButton = alert.querySelector("[data-alert-close]");

        if (closeButton) {
            closeButton.addEventListener("click", () => {
                alert.remove();
            });
        }
    });
}

function initializeMobileNavigation() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const navigation = document.querySelector(".app-nav");

    if (!toggle || !navigation) {
        return;
    }

    toggle.addEventListener("click", () => {
        const isExpanded = toggle.getAttribute("aria-expanded") === "true";

        toggle.setAttribute("aria-expanded", String(!isExpanded));
        navigation.classList.toggle("is-open", !isExpanded);
    });
}
