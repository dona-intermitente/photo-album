import { expect, test } from "@playwright/test";
import {
  addContentPage,
  expectPersistedAlbum,
  gotoPlatform,
  openStyles,
  pageSurface,
  setColorInput,
  stylesPopover,
} from "./helpers";

const RED = "#ff0000";
const RED_RGB = "rgb(255, 0, 0)";

test.describe("global styles", () => {
  test("colors the current page, then every page, and persists across reloads", async ({
    page,
  }) => {
    await gotoPlatform(page);
    await addContentPage(page);

    const styles = await openStyles(page);
    await setColorInput(styles.getByLabel("Color de fondo", { exact: true }), RED);

    await expect(pageSurface(page, 1)).toHaveCSS("background-color", RED_RGB);
    await expect(pageSurface(page, 0)).not.toHaveCSS("background-color", RED_RGB);

    await expectPersistedAlbum(
      page,
      (album) =>
        album.pages[1]?.backgroundColor === RED && album.pages[0]?.backgroundColor === undefined,
    );

    const applyToAll = styles.getByRole("switch", { name: "Aplicar a todas las páginas" });
    await applyToAll.click();
    await expect(applyToAll).toBeChecked();

    await expect(pageSurface(page, 0)).toHaveCSS("background-color", RED_RGB);
    await expect(pageSurface(page, 1)).toHaveCSS("background-color", RED_RGB);
    await expect(page.getByText("Restablecer todas las páginas", { exact: true })).toBeVisible();

    const persisted = await expectPersistedAlbum(page, (album) =>
      album.pages.every((albumPage) => albumPage.backgroundColor === RED),
    );
    expect(persisted.pages).toHaveLength(2);

    await page.keyboard.press("Escape");
    await expect(stylesPopover(page)).toHaveCount(0);

    await gotoPlatform(page);

    await expect(pageSurface(page, 0)).toHaveCSS("background-color", RED_RGB);
    await expect(pageSurface(page, 1)).toHaveCSS("background-color", RED_RGB);
  });
});
