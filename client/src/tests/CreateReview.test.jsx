import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CreateReview from "../components/CreateReview";
import * as fetchModule from "../security/fetchWithAuth";

jest.mock("../security/fetchWithAuth", () => ({
  fetchPostWithAuth: jest.fn(),
}));

describe("CreateReview", () => {
  test("renders artist and album search form", () => {
    render(
      <MemoryRouter>
        <CreateReview />
      </MemoryRouter>
    );
    expect(screen.getByLabelText(/artist/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/album name/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /search/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /enter manually/i })
    ).toBeInTheDocument();
  });

  test("switches to manual entry mode when 'Enter Manually' is clicked", () => {
    render(
      <MemoryRouter>
        <CreateReview />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole("button", { name: /enter manually/i }));
    expect(screen.getByLabelText(/album title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/genre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/rating/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /post review/i })
    ).toBeInTheDocument();
  });
});
