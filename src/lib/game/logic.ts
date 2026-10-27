import type { TeamScore } from "./types";

export class GameLogic {
  teams: TeamScore[];
  private onChange: (() => void) | null;

  constructor(onChange: (() => void) | null = null, teamNames: string[] = []) {
    this.onChange = null;
    this.teams = [];
    for (const name of teamNames) this.addTeam(name);
    this.onChange = onChange;
  }

  setOnChangeCallback(callback: () => void): void {
    this.onChange = callback;
  }

  addTeam(name: string): void {
    const trimmedName = name.trim();
    if (!trimmedName) throw new Error("Team name must not be empty.");
    if (this.teams.some((team) => team.name === trimmedName)) {
      throw new Error("Team name must be unique.");
    }
    this.teams = [...this.teams, { name: trimmedName, score: 0 }];
    this.notifyChange();
  }

  addPointsToTeam(name: string, points: number): void {
    const team = this.teams.find((candidate) => candidate.name === name);
    if (!team) throw new Error(`Team "${name}" was not found.`);
    if (!Number.isFinite(points) || !Number.isFinite(team.score + points)) {
      throw new Error("Points must be finite.");
    }
    team.score += points;
    this.notifyChange();
  }

  resetPoints(): void {
    this.teams = this.teams.map((team) => ({ ...team, score: 0 }));
    this.notifyChange();
  }

  resetTeams(): void {
    this.teams = [];
    this.notifyChange();
  }

  finalScores(): TeamScore[] {
    return [...this.teams].sort(
      (a, b) => b.score - a.score || a.name.localeCompare(b.name),
    );
  }

  private notifyChange(): void {
    this.onChange?.();
  }
}
