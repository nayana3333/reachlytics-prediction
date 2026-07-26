import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SimulationTable } from "@/components/dashboard/SimulationTable";
import { Simulation } from "@/lib/types";

function makeSimulation(overrides: Partial<Simulation> = {}): Simulation {
  return {
    id: "sim-1",
    video_id: "video-1",
    target_audience: "gamers and esports enthusiasts",
    persona_count: 100,
    round_count: 5,
    status: "completed",
    progress_stage: "completed",
    error_message: null,
    transcript_ai_source: "fallback",
    content_analysis_ai_source: "fallback",
    personas_ai_source: "fallback",
    reasons_ai_source: "fallback",
    virality_score: 46.28,
    predicted_reach: 24,
    like_rate: 0.75,
    comment_rate: 0.04,
    share_rate: 0,
    cascade_depth: 3,
    final_verdict: "Strong in-demo, no breakout",
    created_at: new Date().toISOString(),
    ...overrides
  };
}

describe("SimulationTable", () => {
  it("shows an empty-state message when there are no simulations", () => {
    render(<SimulationTable simulations={[]} />);

    expect(screen.getByText(/No simulations yet/)).toBeInTheDocument();
  });

  it("renders a row per simulation with audience, status, score, and verdict", () => {
    render(<SimulationTable simulations={[makeSimulation()]} />);

    expect(screen.getByText("gamers and esports enthusiasts")).toBeInTheDocument();
    expect(screen.getByText("completed")).toBeInTheDocument();
    expect(screen.getByText("46.28")).toBeInTheDocument();
    expect(screen.getByText("Strong in-demo, no breakout")).toBeInTheDocument();
  });

  it("falls back to a dash when score or verdict is missing", () => {
    render(
      <SimulationTable
        simulations={[makeSimulation({ virality_score: null, final_verdict: null, status: "queued" })]}
      />
    );

    const dashes = screen.getAllByText("-");
    expect(dashes.length).toBe(2);
  });
});
