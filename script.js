const talks = document.querySelectorAll(".talk");

talks.forEach((talk) => {
  const trigger = talk.querySelector(".talk__trigger");
  const icon = talk.querySelector(".talk__icon");

  trigger.addEventListener("click", () => {
    const isOpen = talk.classList.contains("is-open");

    talks.forEach((item) => {
      item.classList.remove("is-open");
      item.querySelector(".talk__trigger").setAttribute("aria-expanded", "false");
      item.querySelector(".talk__icon").textContent = "↳";
    });

    if (!isOpen) {
      talk.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      icon.textContent = "↰";
    }
  });
});

const animatedElements = document.querySelectorAll("[data-animate='fade-in']");

if (animatedElements.length) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  if (reduceMotion) {
    animatedElements.forEach((element) => {
      element.classList.add("is-visible");
      element.style.opacity = "1";
      element.style.transform = "translateY(0px)";
    });
  } else {
    const updateScrollFade = () => {
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

      animatedElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const start = viewportHeight * 0.92;
        const end = viewportHeight * 0.36;
        const progress = clamp((start - rect.top) / (start - end), 0, 1);
        const eased = progress * progress * (3 - 2 * progress);
        const y = 26 * (1 - eased);

        element.style.opacity = eased.toFixed(3);
        element.style.transform = `translateY(${y.toFixed(2)}px)`;
        element.classList.toggle("is-visible", eased > 0.98);
      });
    };

    updateScrollFade();
    window.addEventListener("scroll", updateScrollFade, { passive: true });
    window.addEventListener("resize", updateScrollFade);
  }
}

const sketchMount = document.getElementById("hero-sketch");

if (sketchMount && window.p5) {
  const heroSketch = (p) => {
    const cols = 10;
    const rows = 20;
    const imagePath = "assetes/haifa.png";
    let sourceImg;
    let img;
    let tileW;
    let tileH;
    let pointerEnergy = 0;

    const fitCanvasToMount = () => {
      const rect = sketchMount.getBoundingClientRect();
      p.resizeCanvas(Math.max(1, rect.width), Math.max(1, rect.height));
      tileW = p.width / cols;
      tileH = p.height / rows;

      if (sourceImg) {
        img = sourceImg.get();
        img.resize(Math.ceil(p.width), Math.ceil(p.height));
      }
    };

    const swapAdjacentPieces = () => {
      if (!img) return;

      const c1 = p.floor(p.random(1, cols));
      const r1 = p.floor(p.random(1, rows));
      const c2 = c1 - 1;
      const r2 = r1 - 1;
      const x1 = p.floor(c1 * tileW);
      const y1 = p.floor(r1 * tileH);
      const x2 = p.floor(c2 * tileW);
      const y2 = p.floor(r2 * tileH);
      const w = p.ceil(tileW);
      const h = p.ceil(tileH);
      const temp = img.get(x1, y1, w, h);

      img.copy(img, x2, y2, w, h, x1, y1, w, h);
      img.copy(temp, 0, 0, w, h, x2, y2, w, h);
    };

    p.preload = () => {
      sourceImg = p.loadImage(imagePath);
    };

    p.setup = () => {
      const rect = sketchMount.getBoundingClientRect();
      p.createCanvas(Math.max(1, rect.width), Math.max(1, rect.height));
      p.frameRate(40);
      fitCanvasToMount();
    };

    p.draw = () => {
      p.background("#dde7da");

      const swaps = p.floor(1 + pointerEnergy * 7);
      for (let i = 0; i < swaps; i += 1) {
        swapAdjacentPieces();
      }

      if (img) {
        p.image(img, 0, 0, p.width, p.height);
      }

      pointerEnergy *= 0.92;
    };

    p.mouseMoved = () => {
      pointerEnergy = p.constrain(pointerEnergy + 0.18, 0, 1);
    };

    p.mouseDragged = () => {
      pointerEnergy = 1;
    };

    p.mousePressed = () => {
      fitCanvasToMount();
      pointerEnergy = 0.45;
    };

    p.windowResized = () => {
      fitCanvasToMount();
    };
  };

  new window.p5(heroSketch, sketchMount);
}
