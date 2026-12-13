(function () {
    "use strict";

    var phoneQuery = window.matchMedia("(max-width: 770px)");
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");
    var topButton = document.getElementById("topButton");
    var subToggle = document.querySelector(".sub-toggle");
    var subMenu = document.getElementById("series-menu");
    var hasSub = document.querySelector(".has-sub");
    var closeTimer = 0;
    var pinned = false;
    var hovering = false;
    var pointerInside = false;

    if (topButton) {
        var updateTopButton = function () {
            if ((window.pageYOffset || 0) > 150) {
                topButton.classList.remove("is-hidden");
            } else {
                topButton.classList.add("is-hidden");
            }
        };
        updateTopButton();
        window.addEventListener("scroll", updateTopButton, { passive: true });
    }

    function isPhone() {
        return phoneQuery.matches;
    }

    function focusableItems() {
        var items = [];
        if (toggle && toggle.getClientRects().length) {
            items.push(toggle);
        }
        if (!nav) {
            return items;
        }
        var links = nav.querySelectorAll("a[href]");
        for (var i = 0; i < links.length; i++) {
            if (links[i].getClientRects().length) {
                items.push(links[i]);
            }
        }
        return items;
    }

    function openMenu() {
        if (!toggle || !nav || !isPhone()) {
            return;
        }
        nav.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.textContent = "Close";
        document.documentElement.classList.add("nav-open");
        var items = focusableItems();
        var target = items.length > 1 ? items[1] : items[0];
        if (target) {
            target.focus();
        }
    }

    function closeMenu(restoreFocus) {
        if (!toggle || !nav) {
            return;
        }
        var wasOpen = nav.classList.contains("is-open");
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
        document.documentElement.classList.remove("nav-open");
        if (wasOpen && restoreFocus) {
            toggle.focus();
        }
    }

    function setExpanded(open) {
        if (!subToggle || !hasSub || !subMenu) {
            return;
        }
        if (isPhone()) {
            hasSub.classList.remove("is-open");
            subToggle.setAttribute("aria-expanded", "false");
            subToggle.setAttribute("aria-label", "Show series");
            subMenu.inert = false;
            return;
        }
        hasSub.classList.toggle("is-open", open);
        subToggle.setAttribute("aria-expanded", open ? "true" : "false");
        subToggle.setAttribute("aria-label", open ? "Hide series" : "Show series");
        subMenu.inert = !open;
    }

    function scheduleClose() {
        window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(function () {
            if (pinned || !hasSub) {
                return;
            }
            if (hasSub.contains(document.activeElement) || (subMenu && subMenu.contains(document.activeElement))) {
                return;
            }
            hovering = false;
            setExpanded(false);
        }, 150);
    }

    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            if (toggle.getAttribute("aria-expanded") === "true") {
                closeMenu(true);
            } else {
                openMenu();
            }
        });

        nav.addEventListener("click", function (event) {
            var link = event.target.closest ? event.target.closest("a") : null;
            if (link && isPhone()) {
                closeMenu(false);
            }
        });

        document.addEventListener("keydown", function (event) {
            if (!nav.classList.contains("is-open") || !isPhone()) {
                return;
            }
            if (event.key === "Escape") {
                event.preventDefault();
                closeMenu(true);
                return;
            }
            if (event.key !== "Tab") {
                return;
            }
            var items = focusableItems();
            if (!items.length) {
                return;
            }
            var first = items[0];
            var last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });

        document.addEventListener("touchmove", function (event) {
            if (!nav.classList.contains("is-open")) {
                return;
            }
            if (nav.contains(event.target)) {
                return;
            }
            event.preventDefault();
        }, { passive: false });
    }

    if (subToggle && hasSub && subMenu) {
        setExpanded(false);

        subToggle.addEventListener("click", function () {
            if (isPhone()) {
                return;
            }
            if (pinned) {
                pinned = false;
                if (pointerInside) {
                    hasSub.classList.add("sub-suppress");
                }
                hovering = false;
                setExpanded(false);
                return;
            }
            pinned = true;
            hasSub.classList.remove("sub-suppress");
            setExpanded(true);
        });

        hasSub.addEventListener("pointerenter", function (event) {
            if (isPhone() || (event.pointerType && event.pointerType !== "mouse")) {
                return;
            }
            pointerInside = true;
            if (hasSub.classList.contains("sub-suppress")) {
                return;
            }
            window.clearTimeout(closeTimer);
            hovering = true;
            setExpanded(true);
        });

        hasSub.addEventListener("pointerleave", function (event) {
            if (isPhone() || (event.pointerType && event.pointerType !== "mouse")) {
                return;
            }
            pointerInside = false;
            hovering = false;
            window.setTimeout(function () {
                if (!pointerInside) {
                    hasSub.classList.remove("sub-suppress");
                }
            }, 0);
            scheduleClose();
        });

        subMenu.addEventListener("pointerenter", function (event) {
            if (isPhone() || (event.pointerType && event.pointerType !== "mouse")) {
                return;
            }
            pointerInside = true;
            if (hasSub.classList.contains("sub-suppress")) {
                return;
            }
            window.clearTimeout(closeTimer);
            hovering = true;
            setExpanded(true);
        });

        subMenu.addEventListener("pointerleave", function (event) {
            if (isPhone() || (event.pointerType && event.pointerType !== "mouse")) {
                return;
            }
            pointerInside = false;
            hovering = false;
            window.setTimeout(function () {
                if (!pointerInside) {
                    hasSub.classList.remove("sub-suppress");
                }
            }, 0);
            scheduleClose();
        });

        hasSub.addEventListener("focusin", function () {
            if (isPhone() || !hasSub.classList.contains("is-open")) {
                return;
            }
            window.clearTimeout(closeTimer);
        });

        subMenu.addEventListener("focusin", function () {
            if (isPhone() || !hasSub.classList.contains("is-open")) {
                return;
            }
            window.clearTimeout(closeTimer);
        });

        if (nav) {
            nav.addEventListener("focusout", function () {
                if (isPhone()) {
                    return;
                }
                window.setTimeout(function () {
                    if (nav.contains(document.activeElement)) {
                        return;
                    }
                    pinned = false;
                    if (!hovering) {
                        setExpanded(false);
                    }
                }, 0);
            });
        }

        subToggle.addEventListener("keydown", function (event) {
            if (isPhone()) {
                return;
            }
            if (event.key === "ArrowDown") {
                event.preventDefault();
                pinned = true;
                hasSub.classList.remove("sub-suppress");
                setExpanded(true);
                var first = subMenu.querySelector("a[href]");
                if (first) {
                    first.focus();
                }
            } else if (event.key === "Escape" && subToggle.getAttribute("aria-expanded") === "true") {
                event.preventDefault();
                event.stopPropagation();
                pinned = false;
                if (pointerInside) {
                    hasSub.classList.add("sub-suppress");
                }
                hovering = false;
                setExpanded(false);
                subToggle.focus();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key !== "Escape" || isPhone() || !hasSub.classList.contains("is-open")) {
                return;
            }
            event.preventDefault();
            pinned = false;
            if (pointerInside) {
                hasSub.classList.add("sub-suppress");
            }
            hovering = false;
            setExpanded(false);
            subToggle.focus();
        });

        document.addEventListener("click", function (event) {
            if (isPhone() || hasSub.contains(event.target) || subMenu.contains(event.target)) {
                return;
            }
            pinned = false;
            hovering = false;
            pointerInside = false;
            hasSub.classList.remove("sub-suppress");
            setExpanded(false);
        });
    }

    var onMode = function () {
        pinned = false;
        hovering = false;
        pointerInside = false;
        window.clearTimeout(closeTimer);
        if (hasSub) {
            hasSub.classList.remove("sub-suppress");
        }
        closeMenu(false);
        setExpanded(false);
    };
    if (phoneQuery.addEventListener) {
        phoneQuery.addEventListener("change", onMode);
    } else if (phoneQuery.addListener) {
        phoneQuery.addListener(onMode);
    }
})();
