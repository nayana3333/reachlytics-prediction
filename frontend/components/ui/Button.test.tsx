import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("renders its children and calls onClick when enabled", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Run report</Button>);

    const button = screen.getByRole("button", { name: "Run report" });
    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).not.toBeDisabled();
  });

  it("disables the button and shows a spinner while loading", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <Button onClick={onClick} loading>
        Running...
      </Button>
    );

    const button = screen.getByRole("button", { name: /Running/ });
    expect(button).toBeDisabled();
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("respects an explicit disabled prop independent of loading", () => {
    render(<Button disabled>Create account</Button>);
    expect(screen.getByRole("button", { name: "Create account" })).toBeDisabled();
  });
});
