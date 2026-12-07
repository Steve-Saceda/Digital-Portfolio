// Portfolio page behaviour: mobile menu, header shadow, back-to-top, reveal-on-scroll, active nav link.
(function () {
    "use strict";

    document.documentElement.classList.add("js");

    document.addEventListener("DOMContentLoaded", function () {
        var header = document.querySelector(".site-header");
        var toggle = document.querySelector(".nav-toggle");
        var links = document.getElementById("nav-links");
        var toTop = document.querySelector(".to-top");
        var year = document.getElementById("year");

        if (year) {
            year.textContent = String(new Date().getFullYear());
        }

        // Mobile menu
        function setMenu(open) {
            toggle.setAttribute("aria-expanded", String(open));
            toggle.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
            links.classList.toggle("open", open);
        }

        toggle.addEventListener("click", function () {
            setMenu(toggle.getAttribute("aria-expanded") !== "true");
        });

        links.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                setMenu(false);
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && links.classList.contains("open")) {
                setMenu(false);
                toggle.focus();
            }
        });

        // Header border and back-to-top button
        function onScroll() {
            var y = window.scrollY;
            header.classList.toggle("scrolled", y > 8);
            toTop.classList.toggle("show", y > 400);
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        toTop.addEventListener("click", function () {
            window.scrollTo({ top: 0 });
            document.querySelector(".brand").focus({ preventScroll: true });
        });

        var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Typewriter for the hero role line (text is already in the HTML for screen readers / no JS)
        var typed = document.querySelector(".typed");
        if (typed && !reduceMotion) {
            var full = typed.getAttribute("data-text") || "";
            var i = 0;
            typed.textContent = "";
            (function type() {
                typed.textContent = full.slice(0, ++i);
                if (i < full.length) {
                    setTimeout(type, 45);
                }
            })();
        }

        // Matrix rain background that gathers around the cursor
        var rainCanvas = document.querySelector(".matrix-bg");
        if (rainCanvas && rainCanvas.getContext && !reduceMotion) {
            startMatrixRain(rainCanvas);
        }

        // Reveal on scroll and active nav link
        if (!("IntersectionObserver" in window)) {
            document.querySelectorAll(".reveal").forEach(function (el) {
                el.classList.add("visible");
            });
            return;
        }

        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        document.querySelectorAll(".reveal").forEach(function (el) {
            revealObserver.observe(el);
        });

        var navAnchors = links.querySelectorAll('a[href^="#"]');
        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    navAnchors.forEach(function (a) {
                        var current = a.getAttribute("href") === "#" + entry.target.id;
                        a.classList.toggle("active", current);
                        if (current) {
                            a.setAttribute("aria-current", "location");
                        } else {
                            a.removeAttribute("aria-current");
                        }
                    });
                }
            });
        }, { rootMargin: "-45% 0px -50% 0px" });

        document.querySelectorAll("main section[id]").forEach(function (section) {
            sectionObserver.observe(section);
        });
    });

    function startMatrixRain(canvas) {
        var ctx = canvas.getContext("2d");
        var glyphs = "アイウエオカキクケコサシスセソ" +
            "タチツテトナニヌネノ0123456789<>/{}[]=+*";
        var size = 18;          // column width and glyph size, in CSS pixels
        var radius = 140;       // how far from the cursor the rain "sticks"
        var width = 0;
        var height = 0;
        var drops = [];
        var mouse = { x: -9999, y: -9999, active: false };
        var last = 0;

        function randomGlyph() {
            return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
        }

        function resize() {
            var ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * ratio);
            canvas.height = Math.floor(height * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.fillStyle = "#0d1117";
            ctx.fillRect(0, 0, width, height);

            var columns = Math.ceil(width / size);
            drops = [];
            for (var c = 0; c < columns; c++) {
                drops.push({
                    y: Math.random() * -height,
                    speed: 0.45 + Math.random() * 0.55
                });
            }
        }

        function frame(time) {
            requestAnimationFrame(frame);
            if (document.hidden || time - last < 33) {
                return;
            }
            last = time;

            // Fade the previous frame to leave trails
            ctx.fillStyle = "rgba(13, 17, 23, 0.11)";
            ctx.fillRect(0, 0, width, height);
            ctx.font = size + "px ui-monospace, Consolas, monospace";
            ctx.textAlign = "center";

            for (var c = 0; c < drops.length; c++) {
                var drop = drops[c];
                var x = c * size + size / 2;
                var dx = x - mouse.x;
                var dy = drop.y - mouse.y;
                var dist = Math.sqrt(dx * dx + dy * dy);
                var near = mouse.active && dist < radius;
                var step = drop.speed * size * 0.5;

                if (near) {
                    // Sticky: the closer to the cursor, the slower the drop falls
                    var pull = 1 - dist / radius;
                    step *= Math.max(0.04, 1 - pull * 1.15);
                    ctx.fillStyle = pull > 0.55 ? "#d2f8d6" : "#7ee787";
                } else {
                    ctx.fillStyle = Math.random() > 0.975 ? "#aff5b4" : "#3fb950";
                }

                ctx.fillText(randomGlyph(), x, drop.y);
                drop.y += step;

                if (drop.y > height + size && Math.random() > 0.96) {
                    drop.y = Math.random() * -200;
                    drop.speed = 0.45 + Math.random() * 0.55;
                }
            }

            // A few glyphs cling around the cursor while it is on the page
            if (mouse.active) {
                for (var g = 0; g < 4; g++) {
                    var angle = Math.random() * Math.PI * 2;
                    var r = Math.random() * radius * 0.45;
                    var gx = Math.round((mouse.x + Math.cos(angle) * r) / size) * size + size / 2;
                    var gy = mouse.y + Math.sin(angle) * r;
                    ctx.fillStyle = "#7ee787";
                    ctx.fillText(randomGlyph(), gx, gy);
                }
            }
        }

        window.addEventListener("pointermove", function (event) {
            if (event.pointerType === "mouse") {
                mouse.x = event.clientX;
                mouse.y = event.clientY;
                mouse.active = true;
            }
        }, { passive: true });

        document.documentElement.addEventListener("mouseleave", function () {
            mouse.active = false;
        });

        var resizeTimer;
        window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 150);
        });

        resize();
        requestAnimationFrame(frame);
    }
})();
