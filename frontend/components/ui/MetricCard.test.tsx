import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MetricCard } from "@/components/ui/MetricCard";

describe("MetricCard", () => {
  it("renders the label and value", () => {
    render(<MetricCard label="Virality score" value="46.28" />);

    expect(screen.getByText("Virality score")).toBeInTheDocument();
    expect(screen.getByText("46.28")).toBeInTheDocument();
  });

  it("applies the accent tone class when tone is accent", () => {
    render(<MetricCard label="Reach" value="24" tone="accent" />);

    expect(screen.getByText("24")).toHaveClass("text-accent");
  });

  it("applies the warning tone class when tone is warning", () => {
    render(<MetricCard label="Reach" value="24" tone="warning" />);

    expect(screen.getByText("24")).toHaveClass("text-warning");
  });

  it("applies neither tone class by default", () => {
    render(<MetricCard label="Reach" value="24" />);

    const value = screen.getByText("24");
    expect(value).not.toHaveClass("text-accent");
    expect(value).not.toHaveClass("text-warning");
  });
});
