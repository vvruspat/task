import { Theme } from "@radix-ui/themes";
import type { Preview } from "@storybook/react-vite";
import { I18nProvider } from "../src/i18n/i18n.js";
import "../src/styles/themes.css";
import "../src/styles/workspace.css";

const preview: Preview = {
  tags: ["autodocs"],
  afterEach: ({ id, canvasElement }) => {
    canvasElement.setAttribute("data-story-ready", id);
  },
  globalTypes: {
    locale: { toolbar: { title: "Language", icon: "globe", items: ["en", "ru"] } },
    appearance: { toolbar: { title: "Theme", icon: "paintbrush", items: ["light", "dark"] } },
  },
  initialGlobals: { locale: "en", appearance: "light" },
  decorators: [
    (Story, context) => (
      <Theme
        accentColor="indigo"
        grayColor="gray"
        radius="small"
        appearance={context.globals["appearance"] === "dark" ? "dark" : "light"}
      >
        <I18nProvider
          key={context.globals["locale"]}
          initialLocale={context.globals["locale"] === "ru" ? "ru" : "en"}
          initialPreference={context.globals["locale"] === "ru" ? "ru" : "en"}
        >
          <Story />
        </I18nProvider>
      </Theme>
    ),
  ],
  parameters: {
    options: { storySort: { order: ["Atoms", "Molecules", "Organisms", "Templates", "Pages"] } },
  },
};
export default preview;
