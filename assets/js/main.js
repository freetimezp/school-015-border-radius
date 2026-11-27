/* =========================================
   01. ELEMENTS
========================================= */

const elements = {
    previewShape: document.querySelector("#preview-shape"),

    radiusAll: document.querySelector("#radius-all"),
    radiusAllValue: document.querySelector("#radius-all-value"),

    radiusTL: document.querySelector("#radius-tl"),
    radiusTR: document.querySelector("#radius-tr"),
    radiusBR: document.querySelector("#radius-br"),
    radiusBL: document.querySelector("#radius-bl"),

    cssCode: document.querySelector("#css-code"),
    copyButton: document.querySelector("#copy-css"),
    resetButton: document.querySelector("#reset-radius"),
};

/* =========================================
   02. DEFAULT VALUES
========================================= */

const DEFAULT_RADIUS = 24;
const MAX_RADIUS = 200;

const corners = [
    elements.radiusTL,
    elements.radiusTR,
    elements.radiusBR,
    elements.radiusBL,
];

/* =========================================
   03. GET CURRENT VALUES
========================================= */

function getRadiusValues() {
    return corners.map((input) => {
        return clampRadius(input.value);
    });
}

/* =========================================
   04. VALIDATE VALUES
========================================= */

function clampRadius(value) {
    const number = Number.parseInt(value, 10);

    if (!Number.isFinite(number)) {
        return 0;
    }

    return Math.min(MAX_RADIUS, Math.max(0, number));
}

/* =========================================
   05. GENERATE CSS
========================================= */

function generateCSS(values) {
    const [topLeft, topRight, bottomRight, bottomLeft] = values;

    // Use one value when all corners are equal.
    if (values.every((value) => value === values[0])) {
        return `border-radius: ${values[0]}px;`;
    }

    // Otherwise use the four-value shorthand.
    return `border-radius: ${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px;`;
}

/* =========================================
   06. UPDATE PREVIEW
========================================= */

function updatePreview() {
    const values = getRadiusValues();

    const [topLeft, topRight, bottomRight, bottomLeft] = values;

    // Update shape.
    elements.previewShape.style.borderRadius = `
        ${topLeft}px
        ${topRight}px
        ${bottomRight}px
        ${bottomLeft}px
    `;

    // Update CSS output.
    elements.cssCode.textContent = generateCSS(values);

    // Update uniform slider.
    const allEqual = values.every((value) => value === values[0]);

    if (allEqual) {
        elements.radiusAll.value = values[0];
        elements.radiusAllValue.textContent = `${values[0]}px`;
    } else {
        elements.radiusAllValue.textContent = "Mixed";
    }
}

/* =========================================
   07. UPDATE ALL CORNERS
========================================= */

function updateAllCorners(value) {
    const radius = clampRadius(value);

    corners.forEach((input) => {
        input.value = radius;
    });

    updatePreview();
}

/* =========================================
   08. UNIFORM SLIDER
========================================= */

elements.radiusAll.addEventListener("input", (event) => {
    updateAllCorners(event.target.value);
});

/* =========================================
   09. INDIVIDUAL CORNER CONTROLS
========================================= */

corners.forEach((input) => {
    input.addEventListener("input", () => {
        const value = clampRadius(input.value);

        // Keep the input within the allowed range.
        if (input.value !== "") {
            input.value = value;
        }

        updatePreview();
    });

    input.addEventListener("blur", () => {
        // Empty values become zero when leaving the field.
        input.value = clampRadius(input.value);
        updatePreview();
    });
});

/* =========================================
   10. RESET PLAYGROUND
========================================= */

function resetRadius() {
    updateAllCorners(DEFAULT_RADIUS);

    elements.radiusAll.value = DEFAULT_RADIUS;
    elements.radiusAllValue.textContent = `${DEFAULT_RADIUS}px`;

    // Restore default preview.
    elements.previewShape.style.borderRadius = `${DEFAULT_RADIUS}px`;

    elements.copyButton.textContent = "Copy code";
}

elements.resetButton.addEventListener("click", resetRadius);

/* =========================================
   11. COPY CSS
========================================= */

async function copyCSS() {
    const css = elements.cssCode.textContent;

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(css);
        } else {
            // Fallback for local development or older browsers.
            const textarea = document.createElement("textarea");

            textarea.value = css;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            textarea.style.pointerEvents = "none";

            document.body.appendChild(textarea);

            textarea.select();

            const copied = document.execCommand("copy");

            textarea.remove();

            if (!copied) {
                throw new Error("Copy command was unsuccessful.");
            }
        }

        elements.copyButton.textContent = "Copied ✓";
    } catch (error) {
        console.error("Unable to copy CSS:", error);

        elements.copyButton.textContent = "Select code";
    }

    window.setTimeout(() => {
        elements.copyButton.textContent = "Copy code";
    }, 1800);
}

elements.copyButton.addEventListener("click", copyCSS);

/* =========================================
   12. INITIALIZE
========================================= */

updatePreview();
