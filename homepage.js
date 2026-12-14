
const layingPictures = [
    "kezdolap_fekvo/F1.jpg",
    "kezdolap_fekvo/F2.jpg",
    "kezdolap_fekvo/F3.JPG",
    "kezdolap_fekvo/F4.jpg",
    "kezdolap_fekvo/F5.jpg",
    "kezdolap_fekvo/F6.jpg",
    "kezdolap_fekvo/F7.jpg",
];

const standingPictures = [
    "kezdolap_allo/A1.jpg",
    "kezdolap_allo/A2.jpg",
    "kezdolap_allo/A3.jpg",
    "kezdolap_allo/A4.jpg",
    "kezdolap_allo/A5.jpg",
    "kezdolap_allo/A6.jpg",
    "kezdolap_allo/A7.jpg",

];

const siteTranslations = {
    hu: {
        home: "Kezdőlap",
        about: "Rólam",
        photos: "Fotóim",
        languageToggle: "Language",
        aboutTitle: "Rólam",
        photosTitle: "Fotóim",
        aboutImageAlt: "Rólam",
        aboutParagraphs: [
            "Török Barnabás vagyok, 2007-ben születtem Budapesten. A fényképezés és a képi világ kiskoromtól fogva érdekel; egy ideje leginkább a természet- és épületfotózás áll a szívemhez közel. Rendszerekben gondolkodom – a „nagy egész” átlátása és az apró részletek megismerése egyaránt foglalkoztat. A digitális fotózás mellett az analóg fotózást is érdekesnek találom: örülök az újnak, kedvelem a régit.",
            "Középiskolai tanulmányaimat média-tömegkommunikáció szakon végeztem, és egyetemen is ezt az irányt folytatom. Az elmúlt évek során rendszeresen vettem részt tévés forgatásokon, valamint eseményfotózásokon; a fényképező(i)met pedig a szabadidőmben sem teszem le. Egy Canon EOS 2000D-vel és a Praktica Super TL1000-essel fényképezek.",
            "Miért fotózom? – Az ok egyszerű, ez az egyik legkedvesebb hobbim. Szeretem megörökíteni a valóság különböző variációt. Megmutatom, milyen szemmel látom a világot. Rögzítem, amit értékesnek találok, legyen az egy színes tájkép, egy szürke épület apró részlete vagy egy csendéletszerű beállítás egy kihalt utcán.",
            "Miért FrameNapló? – Szerettem volna egy olyan közösségimédia-oldalt és honlapot, ahol megoszthatom a fényképeimet. A frame szó a filmtekercsek képkockáira, a napló pedig a bejegyzések rendszerességére utal.",
            "Bármilyen kérdésre, megkeresésre szívesen válaszolok. E-mail címem: torokbarnabas@frame-naplo.hu"
        ]
    },
    en: {
        home: "Home",
        about: "About",
        photos: "Photos",
        languageToggle: "Nyelv",
        aboutTitle: "About",
        photosTitle: "Photos",
        aboutImageAlt: "About me",
        aboutParagraphs: [
            "I am Barnabás Török, I was born in 2007 in Budapest, Hungary. I have been interested in photography and visual arts from a very young age; nowadays, nature and architectural photography are the closest to my heart. I think in systems – I care about both the bigger picture and the small details. Besides digital photography, I also find analog photography interesting: I enjoy the new, but I am fond of the old.",
            "I studied Media and Communication in secondary school, and I am continuing in this field at university. Over the past few years, I have regularly taken part in TV productions and event photography, and I rarely put my camera down even in my free time. I take photographs with my Canon EOS 2000D and Praktica Super TL1000.",
            "Why do I take photos? – The reason is simple. It is one of my favourite hobbies. I like to capture the different variations of reality. I show the world as I see it. I preserve what I find valuable, whether it is a colourful landscape, a small detail of a grey building, or an empty street.",
            "Why FrameNapló? – I wanted to create a social media page and website where I can share my photographs. The word frame refers to the frames on photographic film, while napló (diary) symbolises the regularity of the posts.",
            "I am happy to answer any questions or inquiries. My e-mail address: torokbarnabas@frame-naplo.hu"
        ]
    }
};

let currentLanguage = localStorage.getItem("site-language") === "en" ? "en" : "hu";

function applyLanguage(language) {
    const translations = siteTranslations[language];
    document.documentElement.lang = language;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        element.textContent = translations[element.dataset.i18n];
    });

    const languageToggle = document.getElementById("languageToggle");
    if (languageToggle) {
        languageToggle.textContent = translations.languageToggle;
    }

    const aboutImage = document.querySelector("[data-i18n-alt='about']");
    if (aboutImage) {
        aboutImage.alt = translations.aboutImageAlt;
    }

    const aboutParagraphs = document.querySelectorAll("#bemutatkozas p");
    aboutParagraphs.forEach((paragraph, index) => {
        paragraph.textContent = translations.aboutParagraphs[index];
    });

    if (document.getElementById("bemutatkozas")) {
        document.title = translations.aboutTitle;
    } else if (document.getElementById("pictureDisplay")) {
        document.title = translations.photosTitle;
    }
}

applyLanguage(currentLanguage);

const languageToggle = document.getElementById("languageToggle");
if (languageToggle) {
    languageToggle.addEventListener("click", (event) => {
        event.preventDefault();
        currentLanguage = currentLanguage === "hu" ? "en" : "hu";
        localStorage.setItem("site-language", currentLanguage);
        applyLanguage(currentLanguage);
    });
}

const orientation = window.matchMedia("(orientation: portrait)");

const pictureQueues = new Map();
let lastPicture = null;

function shufflePictures(pictures) {
    const shuffledPictures = [...pictures];

    for (let index = shuffledPictures.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffledPictures[index], shuffledPictures[randomIndex]] = [
            shuffledPictures[randomIndex],
            shuffledPictures[index]
        ];
    }

    return shuffledPictures;
}

function getNextPicture(pictures) {
    let pictureQueue = pictureQueues.get(pictures);

    if (!pictureQueue || pictureQueue.length === 0) {
        pictureQueue = shufflePictures(pictures);

        if (pictureQueue.length > 1 && pictureQueue[0] === lastPicture) {
            [pictureQueue[0], pictureQueue[1]] = [pictureQueue[1], pictureQueue[0]];
        }

        pictureQueues.set(pictures, pictureQueue);
    }

    lastPicture = pictureQueue.pop();
    return lastPicture;
}

function changePicture(pictureElement, pictures, animate = true) {
    const nextPicture = getNextPicture(pictures);
    const shouldFade = animate && pictureElement.complete && pictureElement.naturalWidth > 0;
    let oldPicture = null;
    const nextImage = new Image();
    const isStandingPicture = pictureElement.id === "standingpic";

    pictureElement.style.border = "10px solid #efefef";
    pictureElement.style.borderLeft = isStandingPicture ? "10px solid #efefef" : "0";

    if (shouldFade) {
        oldPicture = pictureElement.cloneNode(true);
        const pictureBounds = pictureElement.getBoundingClientRect();
        const pictureStyles = window.getComputedStyle(pictureElement);

        oldPicture.removeAttribute("id");
        oldPicture.className = "picture-fade-overlay";
        oldPicture.style.left = `${pictureBounds.left}px`;
        oldPicture.style.top = `${pictureBounds.top}px`;
        oldPicture.style.width = `${pictureBounds.width}px`;
        oldPicture.style.height = `${pictureBounds.height}px`;
        oldPicture.style.objectFit = pictureStyles.objectFit;
        oldPicture.style.objectPosition = pictureStyles.objectPosition;
        oldPicture.style.border = "10px solid #efefef";
        oldPicture.style.borderLeft = isStandingPicture ? "10px solid #efefef" : "0";
        document.body.appendChild(oldPicture);
    }

    const showNextPicture = () => {
        pictureElement.src = nextPicture;
        pictureElement.style.border = "10px solid #efefef";
        pictureElement.style.borderLeft = isStandingPicture ? "10px solid #efefef" : "0";
        pictureElement.style.opacity = "1";

        if (oldPicture) {
            oldPicture.style.opacity = "0";
            setTimeout(() => {
                oldPicture.remove();
            }, 2000);
        }
    };

    nextImage.onload = () => {
        if (typeof nextImage.decode === "function") {
            nextImage.decode().then(showNextPicture).catch(showNextPicture);
        } else {
            showNextPicture();
        }
    };

    nextImage.src = nextPicture;
}

function checkOrientation(animate = true) {
    const standingPicture = document.getElementById("standingpic");
    const layingPicture = document.getElementById("layingpic");

    if (!standingPicture || !layingPicture) {
        return;
    }

    standingPicture.style.display = "none";
    layingPicture.style.display = "none";

    if (orientation.matches) {
        standingPicture.style.display = "block";
        changePicture(standingPicture, standingPictures, animate);
    }
    else{
        layingPicture.style.display = "block";
        changePicture(layingPicture, layingPictures, animate);
    }
}
orientation.addEventListener("change", checkOrientation);

checkOrientation(false);
setInterval(checkOrientation, 7000);

function historyBack() {
    window.history.back();
}

const pictureDisplay = document.getElementById("pictureDisplay");

if (pictureDisplay) {
    let startX = 0;
    let startScrollLeft = 0;

    pictureDisplay.addEventListener("wheel", (event) => {
        if (orientation.matches) {
            return;
        }

        if (event.deltaY !== 0) {
            event.preventDefault();
            pictureDisplay.scrollLeft += event.deltaY;
        }
    }, { passive: false });

    pictureDisplay.addEventListener("pointerdown", (event) => {
        if (orientation.matches) {
            return;
        }

        startX = event.clientX;
        startScrollLeft = pictureDisplay.scrollLeft;
        pictureDisplay.classList.add("is-dragging");
        pictureDisplay.setPointerCapture(event.pointerId);
        event.preventDefault();
    });

    pictureDisplay.addEventListener("pointermove", (event) => {
        if (orientation.matches) {
            return;
        }

        if (pictureDisplay.hasPointerCapture(event.pointerId)) {
            pictureDisplay.scrollLeft = startScrollLeft - (event.clientX - startX);
        }
    });

    pictureDisplay.addEventListener("pointerup", (event) => {
        if (orientation.matches) {
            return;
        }

        pictureDisplay.classList.remove("is-dragging");
        pictureDisplay.releasePointerCapture(event.pointerId);
    });

    pictureDisplay.addEventListener("pointercancel", (event) => {
        if (orientation.matches) {
            return;
        }

        pictureDisplay.classList.remove("is-dragging");
        pictureDisplay.releasePointerCapture(event.pointerId);
    });
}