/**
 * Tests fonctionnels de bout en bout (navigateur réel) sur le build de production.
 *
 * Prérequis : `npm run build && npm start` dans un autre terminal, puis :
 *   CHROME_PATH=/chemin/vers/chrome npm run test:e2e
 * Variable facultative : BASE_URL (par défaut http://localhost:3000).
 */
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const executablePath = process.env.CHROME_PATH;
if (!executablePath) {
  console.error("Définissez CHROME_PATH (chemin de Chrome ou Chromium).");
  process.exit(2);
}

let failures = 0;
const check = (cond, label) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond) failures++;
};
const textbox = (page, name) => page.getByRole("textbox", { name, exact: true });

const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e)));

try {
  // Statuts HTTP et 404
  for (const [path, expected] of [["/", 200], ["/simulateurs", 200], ["/simulateurs/cout-voiture", 200], ["/categories/finances", 200], ["/sitemap.xml", 200], ["/robots.txt", 200], ["/simulateurs/inexistant", 404], ["/page-inconnue", 404]]) {
    const res = await page.request.get(BASE + path);
    check(res.status() === expected, `HTTP ${expected} pour ${path} (reçu ${res.status()})`);
  }

  // Contenu indexable sans JavaScript
  const html = await (await page.request.get(`${BASE}/simulateurs/cout-voiture`)).text();
  check((html.match(/<h1[\s>]/g) ?? []).length === 1, "un seul H1 dans le HTML serveur");
  check(html.includes('rel="canonical"') && html.includes("application/ld+json"), "canonical et données structurées présents");
  check(html.includes("Questions fréquentes") && html.includes("Coût réel par mois"), "FAQ et résultat rendus côté serveur");

  // Mise à jour instantanée
  await page.goto(`${BASE}/simulateurs/cout-voiture`, { waitUntil: "networkidle" });
  const hero = page.locator("#results-title + p");
  const before = await hero.innerText();
  const price = textbox(page, "Prix d'achat");
  await price.click();
  await price.fill("30000");
  await page.waitForTimeout(600);
  check((await hero.innerText()) !== before, "le résultat se met à jour pendant la saisie");

  // Saisie invalide
  await price.fill("abc");
  check((await page.getByText("Saisissez un nombre").count()) > 0, "message d'erreur sur saisie invalide");
  await price.press("Tab");
  check((await price.inputValue()).includes("30"), "dernière valeur valide conservée");

  // Partage
  await page.getByRole("button", { name: "Partager" }).click();
  const shareUrl = await page.locator("#share-url").inputValue();
  check(shareUrl.includes("purchasePrice=30000"), "lien de partage contenant les paramètres");
  await page.keyboard.press("Escape");
  const shared = await context.newPage();
  await shared.goto(shareUrl, { waitUntil: "networkidle" });
  check((await textbox(shared, "Prix d'achat").inputValue()).includes("30"), "lien partagé : valeurs restaurées");
  await shared.close();

  // Copie
  await page.getByRole("button", { name: "Copier les résultats" }).click();
  await page.waitForTimeout(300);
  check((await page.evaluate(() => navigator.clipboard.readText())).includes("Coût mensuel"), "résultats copiés");

  // Sauvegarde locale, réinitialisation, exemples
  await page.locator("#save-cout-voiture").click();
  await page.waitForTimeout(700);
  await page.goto(`${BASE}/simulateurs/cout-voiture`, { waitUntil: "networkidle" });
  check((await textbox(page, "Prix d'achat").inputValue()).includes("30"), "simulation mémorisée restaurée");
  await page.getByRole("button", { name: "Réinitialiser" }).click();
  check((await textbox(page, "Prix d'achat").inputValue()).includes("22"), "réinitialisation");
  await page.getByRole("button", { name: "Exemples" }).click();
  await page.getByText("SUV neuf financé à crédit").click();
  check((await textbox(page, "Prix d'achat").inputValue()).includes("38"), "chargement d'un exemple");

  // Effacement des données locales
  await page.goto(`${BASE}/confidentialite`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Effacer mes données locales" }).click();
  check((await page.getByRole("status").first().innerText()).includes("supprimée"), "effacement des simulations locales");

  // Recherche Ctrl + K
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(500);
  await page.keyboard.type("loyer");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/achat-ou-location");
  check(page.url().endsWith("/simulateurs/achat-ou-location"), "recherche Ctrl + K et navigation au clavier");

  // Abonnements
  await page.goto(`${BASE}/simulateurs/cout-abonnements`, { waitUntil: "networkidle" });
  await page.getByRole("switch", { name: /Inclure Salle de sport/ }).click();
  check((await page.getByText(/Économies en résiliant 1 abonnement/).count()) > 0, "désactivation d'un abonnement");

  // Cas impossibles
  await page.goto(`${BASE}/simulateurs/objectif-epargne`, { waitUntil: "networkidle" });
  await page.getByText("En combien de temps", { exact: true }).click();
  await textbox(page, "Versement mensuel").fill("0");
  await textbox(page, "Rendement annuel estimé").fill("0");
  await page.waitForTimeout(300);
  check((await page.getByText("Objectif impossible").count()) > 0, "objectif d'épargne impossible signalé");

  check(pageErrors.length === 0, `aucune erreur JavaScript (${pageErrors.join(" | ")})`);
} finally {
  await browser.close();
}

console.log(failures === 0 ? "\nTous les tests fonctionnels sont passés." : `\n${failures} échec(s).`);
process.exit(failures === 0 ? 0 : 1);
