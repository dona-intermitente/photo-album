import { expect, test } from "@playwright/test";
import {
  coverEditorPopover,
  coverHeading,
  coverRoot,
  expectPersistedAlbum,
  gotoPlatform,
  openCoverEditor,
  pngFile,
  setColorInput,
  uploadCoverPhoto,
} from "./helpers";

test.describe("album cover", () => {
  test("edits title, subtitle, typography style, typography color and photo", async ({ page }) => {
    await gotoPlatform(page);

    const editor = await openCoverEditor(page);
    await editor.getByLabel("Título", { exact: true }).fill("Mi Álbum");
    await editor.getByLabel("Subtítulo", { exact: true }).fill("Verano 2026");

    await editor.getByLabel("Estilo de tipografía", { exact: true }).click();
    await page.getByRole("option", { name: "Manuscrita", exact: true }).click();

    await setColorInput(editor.getByLabel("Color de tipografía", { exact: true }), "#1d4ed8");

    const heading = coverHeading(page);
    await expect(heading).toHaveText("Mi Álbum");
    await expect(coverRoot(page).getByText("Verano 2026", { exact: true })).toBeVisible();

    // `font-handwriting` comes from COVER_TYPOGRAPHY_OPTIONS.handwriting.className.
    const typographyWrapper = heading.locator("xpath=..");
    await expect(typographyWrapper).toHaveClass(/font-handwriting/);
    await expect(typographyWrapper).toHaveCSS("color", "rgb(29, 78, 216)");

    await page.keyboard.press("Escape");
    await expect(coverEditorPopover(page)).toHaveCount(0);

    await uploadCoverPhoto(page, pngFile("portada.png", "#f97316"));
    await expect(page.getByRole("button", { name: "Cambiar foto de portada" })).toBeVisible();

    const coverImage = coverRoot(page).locator("img");
    await expect(coverImage).toHaveCount(1);
    await expect(coverImage.first()).toBeVisible();
    expect(
      await coverImage.first().evaluate((image) => (image as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
  });

  test("persists the edited cover across a reload", async ({ page }) => {
    await gotoPlatform(page);

    const editor = await openCoverEditor(page);
    await editor.getByLabel("Título", { exact: true }).fill("Recuerdos");
    await editor.getByLabel("Subtítulo", { exact: true }).fill("2019 - 2026");
    await editor.getByLabel("Estilo de tipografía", { exact: true }).click();
    await page.getByRole("option", { name: "Editorial (Serif)", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(coverEditorPopover(page)).toHaveCount(0);

    await uploadCoverPhoto(page, pngFile("portada.png", "#0ea5e9"));
    await expect(coverRoot(page).locator("img")).toHaveCount(1);

    const persisted = await expectPersistedAlbum(
      page,
      (album) =>
        album.pages[0]?.cover?.title === "Recuerdos" &&
        Boolean(album.pages[0]?.cover?.photo?.url.startsWith("data:image/png")),
    );

    expect(persisted.pages[0]?.isCover).toBe(true);
    expect(persisted.pages[0]?.cover).toMatchObject({
      title: "Recuerdos",
      subtitle: "2019 - 2026",
      typographyStyle: "serif",
    });
    expect(persisted.pages[0]?.cover?.photo?.id).toContain("portada.png");

    await gotoPlatform(page);

    const heading = coverHeading(page);
    await expect(heading).toHaveText("Recuerdos");
    await expect(coverRoot(page).getByText("2019 - 2026", { exact: true })).toBeVisible();
    await expect(heading.locator("xpath=..")).toHaveClass(/font-serif/);

    const coverImage = coverRoot(page).locator("img");
    await expect(coverImage).toHaveCount(1);
    await expect(coverImage.first()).toBeVisible();
    expect(
      await coverImage.first().evaluate((image) => (image as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
  });
});
