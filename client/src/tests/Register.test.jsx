import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Register from "../components/Register";
import { useAuthUser } from "../security/AuthContext";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

jest.mock("../security/AuthContext");

describe("Register Component", () => {
  const mockNavigate = jest.fn();
  const mockRegister = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    require("react-router-dom").useNavigate.mockReturnValue(mockNavigate);
    useAuthUser.mockReturnValue({ register: mockRegister });
  });

  test("displays validation errors for empty fields", async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/all fields are required/i)
    ).toBeInTheDocument();
  });

  test("displays error for invalid email", async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "email.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "123456" },
    });
    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Colin" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/please enter a valid email address/i)
    ).toBeInTheDocument();
  });

  test("calls register and navigates on successful registration", async () => {
    mockRegister.mockResolvedValue();

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "colin@email.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "12345678" },
    });
    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Colin" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        "colin@email.com",
        "12345678",
        "Colin"
      );
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/app");
    });
  });

  test("displays error on registration failure", async () => {
    mockRegister.mockRejectedValue(new Error("Failed"));

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "abcdefgh" },
    });
    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "John" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText(/someone's already using that email/i)
    ).toBeInTheDocument();
  });

  test("clicking Back Home button navigates to home page", () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole("button", { name: /back home/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });
});
