import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { initialState, transition } from "../../src/features/prototype/model";
import { STORAGE_KEY } from "../../src/features/prototype/storage";

async function choose(page: Page, name: string) {
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: `Wejdź jako ${name}`, exact: true }).click();
  await expect(page).not.toHaveURL(/#\/auth\/sign-in/);
}

test("recruiter configures eight options and weights; candidates submit applications; labelled totals and calibration tabs retain snapshots", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await choose(page, "Karolina Wiśniewska");
  await page.goto("/#/app/oferty/nowa");
  await page.getByLabel("Nazwa stanowiska").fill("Kalibracja — projektowanie produktów AI");
  await page
    .getByLabel("Krótkie podsumowanie")
    .fill("Projektowanie produktów i badań z użytkownikami.");
  await page
    .getByLabel("Opis oferty", { exact: true })
    .fill("Szukamy osoby, która prowadzi badania i projektuje produkty AI z zespołem.");
  for (let index = 1; index <= 3; index++) {
    await page.getByRole("button", { name: "Dodaj pytanie", exact: true }).click();
    await expect(page.getByLabel(`Treść pytania ${index}`, { exact: true })).toBeFocused();
    await page
      .getByLabel(`Treść pytania ${index}`, { exact: true })
      .fill(`Jak pracujesz w obszarze ${index}?`);
    const group = page.getByRole("group", { name: `Pytanie ${index}`, exact: true });
    if (index === 1) {
      for (let i = 2; i < 8; i++)
        await group.getByRole("button", { name: "Dodaj odpowiedź", exact: true }).click();
      await expect(
        group.getByRole("button", { name: "Dodaj odpowiedź", exact: true }),
      ).toBeDisabled();
    }
    const count = index === 1 ? 8 : 2;
    for (let option = 1; option <= count; option++) {
      await group
        .getByLabel(`Odpowiedź ${option}`, { exact: true })
        .fill(`Wariant ${index}.${option}`);
      await group
        .getByLabel(`Punkty za odpowiedź ${option}`, { exact: true })
        .fill(String(index === 1 ? option - 1 : option === 1 ? (index === 2 ? 10 : 5) : 0));
    }
    if (index < 3) {
      await page.getByRole("combobox", { name: `Priorytet pytania ${index}`, exact: true }).click();
      await page
        .getByRole("option", {
          name: index === 1 ? "Should have · ×0,8" : "Nice to have · ×0,6",
          exact: true,
        })
        .click();
    }
  }
  await page
    .getByLabel("Pytanie otwarte na końcu (opcjonalnie)", { exact: true })
    .fill("Co jeszcze chcesz nam powiedzieć?");
  await page.getByRole("checkbox", { name: "Zatwierdzam treść oferty" }).check();
  await page.getByRole("button", { name: "Opublikuj ofertę", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Kalibracja — projektowanie produktów AI", exact: true }),
  ).toBeVisible();
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
  const job = saved.jobs.find(
    (j: { title: string }) => j.title === "Kalibracja — projektowanie produktów AI",
  );
  await choose(page, "Anna Kowalska");
  await page.goto(`/#/oferty/${job.slug}`);
  await expect(page.getByRole("link", { name: "Wypełnij kalibrację", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Aplikuj", exact: true }).click();
  await page
    .getByLabel("Dlaczego pasujesz do tej roli?")
    .fill("Mam doświadczenie w projektowaniu produktów i badaniach z użytkownikami.");
  expect(
    await page
      .locator(".application-answer")
      .evaluate((element) =>
        element.nextElementSibling?.classList.contains("application-calibration"),
      ),
  ).toBe(true);
  await page.getByRole("radio", { name: "Wariant 2.1", exact: true }).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.locator(".application-calibration [role=alert]")).toHaveCount(2);
  await expect(page.getByRole("radio", { name: "Wariant 1.1", exact: true })).toBeFocused();
  await expect(page.getByRole("radio", { name: "Wariant 2.1", exact: true })).toBeChecked();
  await page.getByRole("radio", { name: "Wariant 1.8", exact: true }).check();
  await page.getByRole("radio", { name: "Wariant 3.1", exact: true }).check();
  await page
    .getByLabel("Co jeszcze chcesz nam powiedzieć? (opcjonalnie)")
    .fill("Chętnie pokażę przykład własnego projektu.");
  await expect(page.getByText(/pkt|Should have|Nice to have|Must have/)).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Zatwierdzam treść i przesłanie aplikacji" }).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Moje aplikacje", exact: true })).toBeVisible();
  await page.goto(`/#/kalibracja/${job.slug}`);
  await page.reload();
  await expect(page.getByText("Chętnie pokażę przykład własnego projektu.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wyślij kalibrację", exact: true })).toHaveCount(0);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).applications.length,
      STORAGE_KEY,
    ),
  ).toBe(2);
  await choose(page, "Marek Nowak");
  await page.goto(`/#/kalibracja/${job.slug}`);
  await expect(page).toHaveURL(new RegExp(`/aplikuj/${job.slug}$`));
  await page
    .getByLabel("Dlaczego pasujesz do tej roli?")
    .fill("Wdrażałem procesy i rozwijałem produkty wspólnie z zespołem projektowym.");
  await page.getByRole("radio", { name: "Wariant 1.7", exact: true }).check();
  await page.getByRole("radio", { name: "Wariant 2.2", exact: true }).check();
  await page.getByRole("radio", { name: "Wariant 3.1", exact: true }).check();
  await page.getByRole("checkbox", { name: "Zatwierdzam treść i przesłanie aplikacji" }).check();
  await page.getByRole("button", { name: "Wyślij aplikację", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Moje aplikacje", exact: true })).toBeVisible();
  await choose(page, "Karolina Wiśniewska");
  const offer = page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: job.title, exact: true }) });
  await expect(offer).toContainText("2 aplikacji");
  await expect(page.getByRole("link", { name: /Wyniki kalibracji/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Kandydaci", exact: true }).click();
  await page.getByLabel("Szukaj kandydata lub oferty").fill(job.title);
  const anna = page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: "Anna Kowalska", exact: true }) });
  const marek = page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: "Marek Nowak", exact: true }) });
  await expect(anna).toContainText("Kalibracja: 16,6 pkt");
  await expect(marek).toContainText("Kalibracja: 9,8 pkt");
  const scoreBox = await anna.locator(".match-score").boundingBox();
  const calibrationBox = await anna.locator(".calibration-score").boundingBox();
  expect(calibrationBox!.y).toBeGreaterThanOrEqual(scoreBox!.y + scoreBox!.height);
  await page.screenshot({
    path: "artifacts/calibration-candidate-records/candidates.png",
    fullPage: true,
  });
  await anna.getByRole("link", { name: "Anna Kowalska", exact: true }).click();
  await expect(page.getByRole("tab")).toHaveText(["Odpowiedź", "CV", "Kalibracja"]);
  const note = page.getByLabel("Notatka rekrutacyjna (widoczna pracodawcy)");
  await note.fill("Notatka zachowana po zmianie zakładki.");
  await page.getByRole("tab", { name: "CV", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "CV", exact: true })).toContainText(
    "CV z momentu aplikowania",
  );
  await page.getByRole("tab", { name: "Kalibracja", exact: true }).click();
  const calibrationPanel = page.getByRole("tabpanel", { name: "Kalibracja", exact: true });
  await expect(calibrationPanel).toContainText("Jak pracujesz w obszarze 1?");
  await expect(calibrationPanel).toContainText("Wariant 1.8");
  await expect(calibrationPanel).toContainText("Should have · 7 pkt × 0,8 = 5,6 pkt");
  await expect(calibrationPanel).toContainText("Chętnie pokażę przykład własnego projektu.");
  await expect(
    calibrationPanel.getByRole("link", { name: "Pobierz CV (PDF)", exact: true }),
  ).toHaveCount(0);
  await expect(note).toHaveValue("Notatka zachowana po zmianie zakładki.");
  await page.screenshot({
    path: "artifacts/calibration-candidate-records/application-calibration.png",
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("tab", { name: "Kalibracja", exact: true }).click();
  await expect(calibrationPanel).toContainText("Kalibracja: 16,6 pkt");
  await choose(page, "Tomasz Zieliński");
  await page.goto(`/#/app/oferty/${job.id}/kalibracje`);
  await expect(page.getByText("Anna Kowalska", { exact: true })).toHaveCount(0);
  await expect(page.locator(".calibration-ranking")).toHaveCount(0);
});

test("candidate records distinguish zero and missing calibration and keep three tabs accessible on narrow screens", async ({
  page,
}) => {
  let state = initialState();
  const question =
    "Jakie masz doświadczenie w samodzielnym prowadzeniu badań, analizie danych i projektowaniu procesów wykorzystujących sztuczną inteligencję?";
  const answer =
    "Samodzielnie przygotowuję badania, analizuję wyniki i omawiam wnioski z osobami odpowiedzialnymi za proces oraz zespołem produktowym.";
  state.jobs[0].calibration = {
    questions: [
      {
        id: "q-snapshot",
        text: question,
        priority: "must_have",
        options: [
          { id: "a-zero", text: answer, points: 0 },
          { id: "a-ten", text: "Inny wariant odpowiedzi.", points: 10 },
        ],
      },
    ],
  };
  state = transition(state, { type: "select_person", id: "candidate-anna" });
  state = transition(state, {
    type: "submit",
    jobId: state.jobs[0].id,
    notes: "",
    generated: "",
    answer: "Moja aplikacja z odpowiedzią na pytanie kalibracyjne.",
    consent: true,
    calibration: { answers: [{ questionId: "q-snapshot", optionId: "a-zero" }], openAnswer: "" },
  });
  const applicationId = state.applications.at(-1)!.id;
  state.jobs[0].calibration!.questions[0].text =
    "Zmienione pytanie, którego nie było w wysłanej aplikacji.";
  state.jobs[0].calibration!.questions[0].options[0].points = 999;
  state.activePersonId = "employer-brightlabs";
  await page.goto("/");
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: STORAGE_KEY,
    value: JSON.stringify(state),
  });
  await page.goto("/#/app/kandydaci");
  await page.reload();
  const anna = page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: "Anna Kowalska", exact: true }) });
  const marek = page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: "Marek Nowak", exact: true }) });
  await expect(anna).toContainText("Kalibracja: 0 pkt");
  await expect(marek).toContainText("Kalibracja: —");
  await anna.getByRole("link", { name: "Anna Kowalska", exact: true }).click();
  await page.getByRole("tab", { name: "Odpowiedź", exact: true }).focus();
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Kalibracja", exact: true })).toBeFocused();
  const panel = page.getByRole("tabpanel", { name: "Kalibracja", exact: true });
  await expect(panel).toContainText(question);
  await expect(panel).toContainText(answer);
  await expect(panel).toContainText("Kalibracja: 0 pkt");
  await expect(panel).not.toContainText("999");
  await expect(panel).not.toContainText("Zmienione pytanie");
  for (const width of [1280, 950, 601, 600, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll(".record-tab, .record-reading .calibration-breakdown")].every(
          (element) => {
            const box = element.getBoundingClientRect();
            return box.left >= 0 && box.right <= innerWidth;
          },
        ),
      ),
    ).toBe(true);
    if ([1280, 390, 320].includes(width))
      await page.screenshot({
        path: `artifacts/calibration-candidate-records/record-${width}.png`,
        fullPage: true,
      });
  }
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
  await page.goto("/#/app/kandydaci/application-example");
  await page.getByRole("tab", { name: "Kalibracja", exact: true }).click();
  await expect(panel).toContainText("Ta aplikacja nie zawiera odpowiedzi kalibracyjnych.");
  await choose(page, "Anna Kowalska");
  await page.goto(`/#/app/aplikacje/${applicationId}`);
  await expect(page.getByRole("tab")).toHaveText(["Odpowiedź", "CV", "Kalibracja"]);
  await page.getByRole("tab", { name: "Kalibracja", exact: true }).click();
  await expect(panel).toContainText(question);
  await expect(panel).toContainText(answer);
  await expect(panel).not.toContainText("pkt");
  await expect(panel).not.toContainText("Must have");
});

test("calibration editor and questionnaire support narrow screens, removal focus and legacy offers", async ({
  page,
}) => {
  await choose(page, "Karolina Wiśniewska");
  await page.goto("/#/app/oferty/nowa");
  await page.getByRole("button", { name: "Dodaj pytanie", exact: true }).click();
  await page
    .getByLabel("Treść pytania 1", { exact: true })
    .fill(
      "Opowiedz, które zadania wykonujesz samodzielnie podczas projektowania rozbudowanych procesów opartych na sztucznej inteligencji?",
    );
  await page.getByRole("button", { name: "Dodaj odpowiedź", exact: true }).click();
  await page.getByRole("button", { name: "Usuń odpowiedź 3 z pytania 1", exact: true }).click();
  await expect(page.getByLabel("Odpowiedź 2", { exact: true })).toBeFocused();
  for (const width of [1280, 1100, 850, 701, 700, 601, 600, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(page.getByLabel("Treść pytania 1", { exact: true })).toBeVisible();
    expect(
      await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            ".calibration-editor [data-slot='input'], .calibration-editor textarea, .calibration-editor [data-slot='button'], .calibration-editor [data-slot='select-trigger']",
          ),
        ].every((element) => {
          const rect = element.getBoundingClientRect();
          return rect.left >= 0 && rect.right <= innerWidth;
        }),
      ),
    ).toBe(true);
    if ([1280, 390, 320].includes(width))
      await page
        .locator(".calibration-editor")
        .screenshot({ path: `artifacts/calibration/editor-${width}.png` });
  }
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
  await page.getByRole("button", { name: "Usuń pytanie 1", exact: true }).click();
  await expect(page.getByRole("button", { name: "Dodaj pytanie", exact: true })).toBeFocused();
  await choose(page, "Anna Kowalska");
  await page.goto("/#/oferty/ai-product-manager");
  await expect(page.getByRole("link", { name: "Wypełnij kalibrację", exact: true })).toHaveCount(0);
  const state = initialState();
  state.activePersonId = "candidate-anna";
  state.jobs[0].calibration = {
    questions: [
      {
        id: "q-1",
        text: "Jakie zadania wykonujesz samodzielnie?",
        priority: "must_have",
        options: [
          {
            id: "a-1",
            text: "Samodzielnie prowadzę badania, analizuję dane i projektuję procesy z zespołem produktowym.",
            points: 10,
          },
          { id: "a-2", text: "Dopiero zaczynam pracę w tym obszarze.", points: 0 },
        ],
      },
    ],
  };
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: STORAGE_KEY,
    value: JSON.stringify(state),
  });
  await page.goto("/#/aplikuj/ai-product-manager");
  await page.reload();
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(page.getByRole("radio").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({
      path: `artifacts/calibration-in-application/application-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole("radio").first().focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
  await page
    .getByLabel("Dlaczego pasujesz do tej roli?")
    .fill("Zapisana odpowiedź do aplikacji wraz z kalibracją.");
  await page.getByRole("checkbox", { name: "Zatwierdzam treść i przesłanie aplikacji" }).check();
  await page.getByRole("radio").first().check();
  await expect(
    page.getByRole("checkbox", { name: "Zatwierdzam treść i przesłanie aplikacji" }),
  ).not.toBeChecked();
  await page.getByRole("button", { name: "Zapisz szkic", exact: true }).click();
  await expect(page.getByText("Szkic został zapisany.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio").first()).toBeChecked();
  await expect(
    page.getByRole("textbox", { name: "Dlaczego pasujesz do tej roli?", exact: true }),
  ).toHaveValue("Zapisana odpowiedź do aplikacji wraz z kalibracją.");
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    ),
  ).toEqual([]);
});
