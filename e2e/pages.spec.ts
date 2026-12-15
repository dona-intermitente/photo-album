import { expect, test } from "@playwright/test";
import {
  addContentPage,
  contentPageItem,
  contentRowTexts,
  coverRow,
  dismissToasts,
  gotoPlatform,
  keyboardReorderPage,
  openPageManager,
  pageManagerPopover,
  pageRow,
  pngFile,
  toastWithText,
  uploadPhotos,
} from "./helpers";

test.describe("content pages", () => {
  test("adds a page and accepts exactly four photos", async ({ page }) => {
    await gotoPlatform(page);
    await addContentPage(page);

    await uploadPhotos(page, 0, [
      pngFile("rojo.png", "#ef4444"),
      pngFile("verde.png", "#22c55e"),
      pngFile("azul.png", "#3b82f6"),
      pngFile("amarillo.png", "#eab308"),
    ]);

    const item = contentPageItem(page, 0);
    await expect(item.locator("img")).toHaveCount(4);

    const alts = await item
      .locator("img")
      .evaluateAll((images) => images.map((image) => image.getAttribute("alt") ?? ""));
    expect(new Set(alts).size).toBe(4);

    await expect(page.getByRole("button", { name: "Add image", exact: true })).toBeDisabled();
  });

  test("warns and rejects a fifth photo", async ({ page }) => {
    await gotoPlatform(page);
    await addContentPage(page);

    await uploadPhotos(page, 0, [
      pngFile("rojo.png", "#ef4444"),
      pngFile("verde.png", "#22c55e"),
      pngFile("azul.png", "#3b82f6"),
      pngFile("amarillo.png", "#eab308"),
    ]);

    const item = contentPageItem(page, 0);
    await expect(item.locator("img")).toHaveCount(4);

    await uploadPhotos(page, 0, [pngFile("extra.png", "#a855f7")]);

    const toast = await toastWithText(page, "Solo se permiten 4 imágenes por página");
    await expect(toast).toContainText("extra.png");
    await expect(item.locator("img")).toHaveCount(4);

    await dismissToasts(page);
    await expect(page.getByRole("button", { name: "Add image", exact: true })).toBeDisabled();
  });

  test("deletes a selected photo", async ({ page }) => {
    await gotoPlatform(page);
    await addContentPage(page);

    await uploadPhotos(page, 0, [
      pngFile("uno.png", "#ef4444"),
      pngFile("dos.png", "#22c55e"),
      pngFile("tres.png", "#3b82f6"),
      pngFile("cuatro.png", "#eab308"),
    ]);

    const item = contentPageItem(page, 0);
    await expect(item.locator("img")).toHaveCount(4);

    await item.locator("img").first().click();

    const removeSelected = page.getByRole("button", {
      name: "Remove selected images",
      exact: true,
    });
    await expect(removeSelected).toBeEnabled();
    await removeSelected.click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(dialog).toHaveCount(0);

    await expect(item.locator("img")).toHaveCount(3);
    await expect(removeSelected).toBeDisabled();
  });

  test("reorders pages with the keyboard handle and deletes one with confirmation", async ({
    page,
  }) => {
    await gotoPlatform(page);
    await addContentPage(page);
    await uploadPhotos(page, 0, [pngFile("a.png", "#ef4444"), pngFile("b.png", "#22c55e")]);

    await addContentPage(page);
    await uploadPhotos(page, 1, [pngFile("c.png", "#3b82f6")]);

    const manager = await openPageManager(page);
    await expect
      .poll(() => contentRowTexts(manager))
      .toEqual(["Página 1 2 fotos", "Página 2 1 foto"]);

    // Selecting a row highlights it and keeps the popover open.
    await pageRow(page, 1).click();
    await expect(pageRow(page, 1)).toHaveClass(/bg-accent/);

    await keyboardReorderPage(page, 1, "down", {
      // dnd-kit applies an optimistic DOM reorder while the drag is active:
      // the row labels travel with their elements.
      beforeDrop: async () => {
        await expect
          .poll(() => contentRowTexts(manager))
          .toEqual(["Página 2 1 foto", "Página 1 2 fotos"]);
      },
    });

    await expect
      .poll(() => contentRowTexts(manager))
      .toEqual(["Página 1 1 foto", "Página 2 2 fotos"]);

    await expect(pageRow(page, 1)).toContainText("1 foto");
    await expect(pageRow(page, 2)).toContainText("2 fotos");

    await page.getByRole("button", { name: "Eliminar página 2", exact: true }).click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(dialog).toHaveCount(0);

    // Closing the confirmation moves focus outside the popover, so Radix
    // dismisses the manager; reopen it to inspect the remaining rows.
    const managerAfterDelete = (await pageManagerPopover(page).isVisible())
      ? pageManagerPopover(page)
      : await openPageManager(page);

    await expect.poll(() => contentRowTexts(managerAfterDelete)).toEqual(["Página 1 1 foto"]);
    await expect(page.getByRole("button", { name: /^Mover página / })).toHaveCount(1);
    await expect(pageRow(page, 1)).toContainText("1 foto");

    const portada = coverRow(page);
    await expect(portada.getByText("Portada", { exact: true })).toBeVisible();
    await expect(portada.getByRole("button")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Eliminar página 0" })).toHaveCount(0);
  });
});
