import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ReviewDetail from "../components/ReviewDetail";
import * as fetchModule from "../security/fetchWithAuth";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../security/fetchWithAuth");

const mockReview = {
  albumTitle: "Bossanova",
  artistName: "Pixies",
  rating: "8.4",
  review: "Solid but not their best work.",
  favoriteSong: "Dig for Fire",
  genre: "Alternative Rock",
  releaseDate: "1990-08-13",
  createdAt: "2025-04-18T00:00:00Z",
  smallImage: "bossanova_small.jpg",
  medImage: "bossanova_med.jpg",
  largeImage: "bossanova_large.jpg",
};

describe("ReviewDetail Component", () => {
  beforeEach(() => {
    fetchModule.fetchGetWithAuth.mockResolvedValue(mockReview);
  });

  test("renders review details after loading", async () => {
    render(
      <MemoryRouter initialEntries={["/reviews/123"]}>
        <Routes>
          <Route path="/reviews/:reviewId" element={<ReviewDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading review details/i)).toBeInTheDocument();

    await screen.findByText(/"Bossanova" by Pixies/i);

    expect(
      screen.getByText("Solid but not their best work.")
    ).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(screen.getByText("Dig for Fire")).toBeInTheDocument();
  });

  test("switches to edit mode when Edit Review button is clicked", async () => {
    render(
      <MemoryRouter initialEntries={["/reviews/123"]}>
        <Routes>
          <Route path="/reviews/:reviewId" element={<ReviewDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText(/"Bossanova" by Pixies/i);

    fireEvent.click(screen.getByText(/Edit Review/i));

    expect(
      screen.getByRole("button", { name: /Save Changes/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Rating/i).tagName).toBe("SELECT");
    expect(screen.getByLabelText(/Review/i).tagName).toBe("TEXTAREA");
  });

  test("deletes review and navigates away when confirmed", async () => {
    fetchModule.fetchWithAuth.mockResolvedValueOnce({ ok: true });

    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/reviews/123"]}>
        <Routes>
          <Route path="/reviews/:reviewId" element={<ReviewDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText(/"Bossanova" by Pixies/i);

    fireEvent.click(screen.getByText(/Delete Review/i));

    await screen.findByText(/"Bossanova" by Pixies/i);

    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to delete this review?"
    );
    expect(fetchModule.fetchWithAuth).toHaveBeenCalledWith(
      expect.stringContaining("/reviews/123"),
      expect.objectContaining({ method: "DELETE" })
    );
    expect(alertSpy).toHaveBeenCalledWith("Review deleted successfully.");
    expect(mockNavigate).toHaveBeenCalledWith("/app");
  });

  test("does not delete review when confirmation is cancelled", async () => {
    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(false);
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/reviews/123"]}>
        <Routes>
          <Route path="/reviews/:reviewId" element={<ReviewDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText(/"Bossanova" by Pixies/i);

    fireEvent.click(screen.getByText(/Delete Review/i));

    await screen.findByText(/"Bossanova" by Pixies/i);

    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to delete this review?"
    );
    expect(fetchModule.fetchWithAuth).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test("cancels out of edit mode when Cancel button is clicked", async () => {
    render(
      <MemoryRouter initialEntries={["/reviews/123"]}>
        <Routes>
          <Route path="/reviews/:reviewId" element={<ReviewDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await screen.findByText(/"Bossanova" by Pixies/i);
    expect(
      screen.getByText("Solid but not their best work.")
    ).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Edit Review/i));

    expect(
      screen.getByRole("button", { name: /Save Changes/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Rating/i).tagName).toBe("SELECT");

    fireEvent.click(screen.getByText(/Cancel/i));

    expect(
      screen.getByText("Solid but not their best work.")
    ).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(screen.getByText("Dig for Fire")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Save Changes/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Cancel/i })
    ).not.toBeInTheDocument();
  });
});
