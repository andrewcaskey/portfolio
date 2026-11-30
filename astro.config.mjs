import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://andrewcaskey.com",
  trailingSlash: "always",
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
  // Routes from the previous site, plus the resume shortcut.
  redirects: {
    "/home": "/",
    "/experience": "/about/",
    "/education": "/about/",
    "/contact": "/about/",
    "/opensource": "/projects/",
    "/resume": "/Andrew_Caskey_Resume.pdf",
  },
});
