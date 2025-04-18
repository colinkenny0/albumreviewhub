import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CreateReview from "../components/CreateReview";
import * as fetchModule from "../security/fetchWithAuth";

jest.mock("../security/fetchWithAuth", () => ({
  fetchPostWithAuth: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

describe("CreateReview Component", () => {
  const mockNavigate = jest.fn();

  beforeAll(() => {
    jest.spyOn(window, "alert").mockImplementation(() => {});
  });

  beforeEach(() => {
    global.fetch = jest.fn();
    jest.clearAllMocks();
    require("react-router-dom").useNavigate.mockReturnValue(mockNavigate);
  });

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

  test("searchSpotify gets Spotify token and album data", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ access_token: "mocked_token" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          albums: {
            items: [
              {
                name: "Mock Album",
                artists: [{ name: "Mock Artist" }],
                release_date: "2025-04-16",
                images: [
                  { url: "large.jpg" },
                  { url: "med.jpg" },
                  { url: "small.jpg" },
                ],
              },
            ],
          },
        }),
      });
    render(
      <MemoryRouter>
        <CreateReview />
      </MemoryRouter>
    );
    fireEvent.change(screen.getByLabelText(/artist/i), {
      target: { value: "Mock Artist" },
    });
    fireEvent.change(screen.getByLabelText(/album name/i), {
      target: { value: "Mock Album" },
    });
    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/is this the correct album/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByText("Mock Album")).toBeInTheDocument();
    expect(screen.getByText(/mock artist/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /album cover/i })).toHaveAttribute(
      "src",
      "med.jpg"
    );
  });

  test("confirming album pre-fills the form with album data", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ access_token: "mocked_token" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          albums: {
            items: [
              {
                name: "Test Album",
                artists: [{ name: "Test Artist" }],
                release_date: "2025-03-15",
                images: [
                  { url: "large.png" },
                  { url: "med.png" },
                  { url: "small.png" },
                ],
              },
            ],
          },
        }),
      });

    render(
      <MemoryRouter>
        <CreateReview />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/artist/i), {
      target: { value: "Test Artist" },
    });
    fireEvent.change(screen.getByLabelText(/album name/i), {
      target: { value: "Test Album" },
    });
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/is this the correct album/i)
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /^yes$/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/genre/i)).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/album title/i)).toHaveValue("Test Album");
    expect(screen.getByLabelText(/artist/i)).toHaveValue("Test Artist");
    expect(screen.getByLabelText(/release date/i)).toHaveValue("2025-03-15");

    expect(screen.getByRole("img", { name: /album cover/i })).toHaveAttribute(
      "src",
      "med.png"
    );
  });

  test("submit review manually and call fetchPostWithAuth", async () => {
    fetchModule.fetchPostWithAuth.mockResolvedValueOnce({ ok: true });

    render(
      <MemoryRouter>
        <CreateReview />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /enter manually/i }));

    fireEvent.change(screen.getByLabelText(/album title/i), {
      target: { value: "RENAISSANCE" },
    });
    fireEvent.change(screen.getByLabelText(/artist/i), {
      target: { value: "Beyonce" },
    });
    fireEvent.change(screen.getByLabelText(/release date/i), {
      target: { value: "2022-06-06" },
    });
    fireEvent.change(screen.getByLabelText(/genre/i), {
      target: { value: "Dance" },
    });
    fireEvent.change(screen.getByLabelText(/rating/i), {
      target: { value: "9.5" },
    });
    fireEvent.change(screen.getByLabelText(/review/i), {
      target: { value: "Wow!" },
    });
    fireEvent.change(screen.getByLabelText(/favorite song/i), {
      target: { value: "HEATED" },
    });

    fireEvent.click(screen.getByRole("button", { name: /post review/i }));

    await waitFor(() => {
      expect(fetchModule.fetchPostWithAuth).toHaveBeenCalledWith(
        expect.stringContaining("/reviews"),
        expect.objectContaining({
          title: "RENAISSANCE",
          artist: "Beyonce",
          genre: "Dance",
          releaseDate: "2022-06-06",
          rating: 9.5,
          review: "Wow!",
          favoriteSong: "HEATED",
          smallImage: "",
          medImage: "",
          largeImage: "",
        })
      );
    });
    expect(window.alert).toHaveBeenCalledWith("Review posted!");
    expect(mockNavigate).toHaveBeenCalledWith("/app");
  });
});
