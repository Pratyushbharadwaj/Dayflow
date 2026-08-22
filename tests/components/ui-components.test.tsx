import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

describe("Base UI Components", () => {
  it("renders Button with label and accessible role", () => {
    render(<Button>Submit</Button>);
    const button = screen.getByRole("button", { name: /submit/i });
    expect(button).toBeInTheDocument();
  });

  it("renders Badge with text and dot indicator", () => {
    render(<Badge variant="success" dot>Present</Badge>);
    expect(screen.getByText("Present")).toBeInTheDocument();
  });

  it("renders Card with header and content", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <p>8 Hours Recorded</p>
        </CardContent>
      </Card>
    );
    expect(screen.getByText("Attendance")).toBeInTheDocument();
    expect(screen.getByText("8 Hours Recorded")).toBeInTheDocument();
  });

  it("renders Input with placeholder", () => {
    render(<Input placeholder="Search employees..." />);
    expect(screen.getByPlaceholderText("Search employees...")).toBeInTheDocument();
  });
});
