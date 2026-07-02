// main.js — students will add JavaScript here as features are built

// ---------------------------------------------------------------
// Modal (vanilla JS)
// ---------------------------------------------------------------
// Open: click any [data-modal-open="<id>"] link/button.
// Close: click anything marked [data-modal-close] inside the
// modal, or press Escape.
// Stops video playback on close by swapping the iframe src to
// about:blank — the YouTube player is unloaded and audio stops.
// The original src is restored when the modal is reopened.
// ---------------------------------------------------------------

(function () {
    const BLANK_SRC = "about:blank";
    const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

    let lastFocused = null;

    function openModal(modal) {
        if (!modal) return;
        lastFocused = document.activeElement;

        // Restore the original video src if it was blanked on a previous close.
        const iframe = modal.querySelector("iframe[data-original-src]");
        if (iframe) {
            iframe.src = iframe.dataset.originalSrc;
        }

        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");

        // Move focus to the close button (or the first focusable inside the dialog).
        const focusTarget =
            modal.querySelector("[data-modal-close]") ||
            modal.querySelector(FOCUSABLE);
        if (focusTarget) focusTarget.focus();
    }

    function closeModal(modal) {
        if (!modal || !modal.classList.contains("is-open")) return;

        // Stop video playback by unloading the iframe.
        const iframe = modal.querySelector("iframe");
        if (iframe) {
            if (!iframe.dataset.originalSrc) {
                iframe.dataset.originalSrc = iframe.src;
            }
            iframe.src = BLANK_SRC;
        }

        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");

        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
        lastFocused = null;
    }

    function getOpenModal() {
        return document.querySelector(".modal.is-open");
    }

    // Trap Tab/Shift+Tab inside the dialog while it is open.
    function handleKeydown(e) {
        const modal = getOpenModal();
        if (!modal) return;

        if (e.key === "Escape") {
            e.preventDefault();
            closeModal(modal);
            return;
        }

        if (e.key !== "Tab") return;

        const focusables = Array.from(modal.querySelectorAll(FOCUSABLE))
            .filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey && active === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && active === last) {
            e.preventDefault();
            first.focus();
        }
    }

    document.addEventListener("click", (e) => {
        const opener = e.target.closest("[data-modal-open]");
        if (opener) {
            e.preventDefault();
            const id = opener.getAttribute("data-modal-open");
            openModal(document.getElementById(id));
            return;
        }

        const closer = e.target.closest("[data-modal-close]");
        if (closer) {
            e.preventDefault();
            // If the closer is inside a modal, close that one; otherwise the
            // currently open modal (covers the overlay-click case).
            const modal = closer.closest(".modal") || getOpenModal();
            closeModal(modal);
        }
    });

    document.addEventListener("keydown", handleKeydown);
})();
