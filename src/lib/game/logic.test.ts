import { describe, expect, it, vi } from "vitest";
import { GameLogic } from "./logic";

describe("GameLogic", () => {
  it("adds teams and notifies subscribers", () => {
    const onChange = vi.fn();
    const game = new GameLogic(onChange);

    game.addTeam("  Team A  ");

    expect(game.teams).toEqual([{ name: "Team A", score: 0 }]);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("awards points and orders final scores by score then name", () => {
    const game = new GameLogic(null, ["Beta", "Alpha"]);

    game.addPointsToTeam("Beta", 100);
    game.addPointsToTeam("Alpha", 100);

    expect(game.finalScores()).toEqual([
      { name: "Alpha", score: 100 },
      { name: "Beta", score: 100 },
    ]);
  });

  it("throws for an unknown team", () => {
    const game = new GameLogic();

    expect(() => game.addPointsToTeam("Missing", 100)).toThrow(
      'Team "Missing" was not found.',
    );
  });

  it("resets scores and teams", () => {
    const game = new GameLogic(null, ["Team A"]);
    game.addPointsToTeam("Team A", 200);

    game.resetPoints();
    expect(game.finalScores()).toEqual([{ name: "Team A", score: 0 }]);

    game.resetTeams();
    expect(game.teams).toEqual([]);
  });
});

describe("GameLogic validation", () => {
  it("rejects duplicate trimmed names without changing the teams", () => {
    const game = new GameLogic(null, ["Alpha"]);
    expect(() => game.addTeam(" Alpha ")).toThrow("unique");
    expect(game.teams).toEqual([{ name: "Alpha", score: 0 }]);
    expect(() => new GameLogic(null, ["Alpha", " Alpha "])).toThrow("unique");
  });

  it("rejects non-finite points without corrupting scores", () => {
    const game = new GameLogic(null, ["Alpha"]);
    for (const points of [NaN, Infinity, -Infinity]) {
      expect(() => game.addPointsToTeam("Alpha", points)).toThrow("finite");
    }
    expect(game.teams[0]?.score).toBe(0);
  });
});
