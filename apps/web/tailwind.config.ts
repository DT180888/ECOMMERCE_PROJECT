import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: {
          DEFAULT: "var(--surface)",
          subtle: "var(--surface-subtle)",
          hover: "var(--surface-hover)",
        },
        shell: {
          DEFAULT: "var(--shell)",
          elevated: "var(--shell-elevated)",
          fg: "var(--shell-fg)",
          muted: "var(--shell-muted)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          fg: "var(--accent-fg)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          soft: "var(--primary-soft)",
          foreground: "var(--on-primary)",
        },
        fresh: {
          DEFAULT: "var(--fresh)",
          soft: "var(--fresh-soft)",
        },
        promo: {
          DEFAULT: "var(--promo)",
          soft: "var(--promo-soft)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          soft: "var(--warning-soft)",
        },
        danger: {
          DEFAULT: "var(--danger)",
          soft: "var(--danger-soft)",
        },
        fg: {
          DEFAULT: "var(--fg)",
          muted: "var(--fg-muted)",
          subtle: "var(--fg-subtle)",
        },
        border: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        "2xl": "16px",
        xl: "14px",
        lg: "12px",
        md: "10px",
        sm: "6px",
      },
      boxShadow: {
        float: "0 16px 36px -10px rgba(17, 36, 29, 0.22)",
        popover: "0 12px 28px -8px rgba(17, 36, 29, 0.16)",
        dock: "0 -8px 24px -8px rgba(17, 36, 29, 0.12)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
