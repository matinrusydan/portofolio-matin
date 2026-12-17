import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { CertificateForm } from "@/components/admin/CertificateForm";
import { ContactForm } from "@/components/sections/contact-section";

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/lib/file-storage", () => ({
  saveFile: vi.fn().mockResolvedValue("mock-image-path"),
  deleteFile: vi.fn().mockResolvedValue(undefined),
}));

const mockFetch = vi.fn();
global.fetch = mockFetch as unknown as typeof fetch;

describe("Form Submission Audit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("ProjectForm", () => {
    it("should trigger handleFormSubmit with valid data", async () => {
      const mockOnSubmit = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();

      render(<ProjectForm onSubmit={mockOnSubmit} />);

      await user.type(screen.getByLabelText(/title/i), "Test Project");
      await user.type(
        screen.getByLabelText(/description/i),
        "Test Description",
      );

      await user.type(screen.getByPlaceholderText(/add technology/i), "React");
      await user.click(screen.getByRole("button", { name: /add technology/i }));

      await user.click(screen.getByRole("button", { name: /create project/i }));

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(expect.any(FormData));
      });

      const submittedFormData = mockOnSubmit.mock.calls[0]?.[0] as FormData;
      expect(submittedFormData.get("title")).toBe("Test Project");
      expect(submittedFormData.get("isActive")).toBe("true");
      expect(submittedFormData.get("techStack")).toBe(
        JSON.stringify(["React"]),
      );
    });

    it("should show validation error for empty techStack", async () => {
      const mockOnSubmit = vi.fn();
      const user = userEvent.setup();

      render(<ProjectForm onSubmit={mockOnSubmit} />);

      await user.type(screen.getByLabelText(/title/i), "Test Project");
      await user.type(
        screen.getByLabelText(/description/i),
        "Test Description",
      );

      await user.click(screen.getByRole("button", { name: /create project/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/at least one technology is required/i),
        ).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe("CertificateForm", () => {
    it("should trigger handleFormSubmit with valid data", async () => {
      const mockOnSubmit = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();

      render(<CertificateForm onSubmit={mockOnSubmit} />);

      await user.type(
        screen.getByLabelText(/certificate title/i),
        "Test Certificate",
      );
      await user.type(screen.getByLabelText(/issuer/i), "Test Issuer");

      await user.click(
        screen.getByRole("button", { name: /create certificate/i }),
      );

      expect(mockOnSubmit).toHaveBeenCalledWith(expect.any(FormData));
    });
  });

  describe("ContactForm", () => {
    it("should trigger onSubmit with valid data", async () => {
      const user = userEvent.setup();

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({}),
      });

      render(<ContactForm />);

      await user.type(screen.getByLabelText(/name/i), "Test User");
      await user.type(screen.getByLabelText(/email/i), "test@example.com");
      await user.type(
        screen.getByLabelText(/message/i),
        "This is a test message with enough characters",
      );

      await user.click(screen.getByRole("button", { name: /submit/i }));

      expect(mockFetch).toHaveBeenCalledWith("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          message: "This is a test message with enough characters",
        }),
      });
    });
  });
});
