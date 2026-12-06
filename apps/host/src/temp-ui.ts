/**
 * TEMPORARY TEST UI helpers.
 *
 * Production appearance depends on the Unchartable SVG Skin Pack.
 * This module must remain an obviously temporary harness and must not invent
 * a competing BiscuitBox skin format, manifest, or token contract.
 */

export const TEMP_UI_BANNER =
  "TEMPORARY TEST UI — not a production skin. Unchartable SVG Skin Pack required before any production UI. Do not treat this layout as a skin contract.";

export interface TempDesktopElements {
  readonly root: HTMLElement;
  readonly launcher: HTMLElement;
  readonly workspace: HTMLElement;
  readonly activity: HTMLElement;
}

export function renderTempDesktopShell(target: HTMLElement): TempDesktopElements {
  target.replaceChildren();

  const banner = document.createElement("div");
  banner.className = "bb-temp-banner";
  banner.setAttribute("role", "status");
  banner.textContent = TEMP_UI_BANNER;

  const shell = document.createElement("main");
  shell.className = "bb-temp-shell";
  shell.dataset.tempUi = "true";
  shell.dataset.skinContract = "none";

  const heading = document.createElement("h1");
  heading.textContent = "BiscuitBox";

  const lead = document.createElement("p");
  lead.className = "bb-temp-lead";
  lead.textContent =
    "Phase 0 scaffold host. Launcher, Chatbot placeholder, and activity panel use a disposable harness look only.";

  const layout = document.createElement("div");
  layout.className = "bb-temp-layout";

  const launcherPanel = document.createElement("section");
  launcherPanel.className = "bb-temp-panel";
  const launcherTitle = document.createElement("h2");
  launcherTitle.textContent = "Launcher (temp)";
  const launcher = document.createElement("div");
  launcher.className = "bb-temp-launcher";
  launcherPanel.append(launcherTitle, launcher);

  const workspacePanel = document.createElement("section");
  workspacePanel.className = "bb-temp-panel";
  const workspaceTitle = document.createElement("h2");
  workspaceTitle.textContent = "Workspace (temp)";
  const workspace = document.createElement("div");
  workspace.id = "bb-temp-workspace";
  workspacePanel.append(workspaceTitle, workspace);

  const activityPanel = document.createElement("section");
  activityPanel.className = "bb-temp-panel";
  activityPanel.style.gridColumn = "1 / -1";
  const activityTitle = document.createElement("h2");
  activityTitle.textContent = "Activity (temp)";
  const activity = document.createElement("div");
  activity.className = "bb-temp-activity";
  activity.setAttribute("aria-live", "polite");
  activity.textContent =
    "No command bus yet (Phase 1). This panel is a labelled placeholder.";
  activityPanel.append(activityTitle, activity);

  layout.append(launcherPanel, workspacePanel, activityPanel);

  const footnote = document.createElement("p");
  footnote.className = "bb-temp-footnote";
  footnote.textContent =
    "Skin ownership: Unchartable. Host owns layout/interaction later; this file owns neither.";

  shell.append(heading, lead, layout, footnote);
  target.append(banner, shell);

  return { root: shell, launcher, workspace, activity };
}

export function appendActivityLine(
  activity: HTMLElement,
  line: string,
): void {
  const stamp = new Date().toISOString();
  const next = `[${stamp}] ${line}`;
  activity.textContent =
    activity.textContent && !activity.textContent.startsWith("No command bus")
      ? `${activity.textContent}\n${next}`
      : next;
}
