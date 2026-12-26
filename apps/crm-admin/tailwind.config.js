function cssVar(name) {
  return ({ opacityValue }) => {
    if (opacityValue === undefined) {
      return `var(${name})`;
    }
    return `color-mix(in srgb, var(${name}) calc(${opacityValue} * 100%), transparent)`;
  };
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Cascadia Mono", "Consolas", "monospace"],
      },
      colors: {
        canvas: cssVar("--color-bg"),
        scrim: cssVar("--color-scrim"),
        surface: {
          DEFAULT: cssVar("--color-surface"),
          subtle: cssVar("--color-surface-subtle"),
          hover: cssVar("--color-surface-hover"),
          zebra: cssVar("--color-surface-zebra"),
        },
        foreground: {
          DEFAULT: cssVar("--color-fg"),
          muted: cssVar("--color-fg-muted"),
          subtle: cssVar("--color-fg-subtle"),
        },
        border: {
          DEFAULT: cssVar("--color-border"),
          subtle: cssVar("--color-border-subtle"),
          strong: cssVar("--color-border-strong"),
        },
        primary: {
          DEFAULT: cssVar("--color-primary"),
          hover: cssVar("--color-primary-hover"),
          foreground: cssVar("--color-on-primary"),
          soft: cssVar("--color-primary-soft"),
          ink: cssVar("--color-primary-ink"),
        },
        success: {
          DEFAULT: cssVar("--color-success"),
          bg: cssVar("--color-success-bg"),
          border: cssVar("--color-success-border"),
        },
        warning: {
          DEFAULT: cssVar("--color-warning"),
          bg: cssVar("--color-warning-bg"),
          border: cssVar("--color-warning-border"),
        },
        danger: {
          DEFAULT: cssVar("--color-danger"),
          bg: cssVar("--color-danger-bg"),
          border: cssVar("--color-danger-border"),
        },
        info: {
          DEFAULT: cssVar("--color-info"),
          bg: cssVar("--color-info-bg"),
          border: cssVar("--color-info-border"),
        },
        ring: cssVar("--color-ring"),
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "8px",
        xl: "8px",
        "2xl": "8px",
        pill: "9999px",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        popover: "var(--shadow-popover)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
