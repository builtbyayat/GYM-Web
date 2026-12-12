import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "../App";

describe("Gym+Premium App", () => {
  it("switches EN <-> Hinglish and re-translates active validation errors", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Submit empty enquiry form in EN
    await user.click(screen.getByRole("button", { name: "Send Enquiry" }));
    expect(screen.getByText("Name required")).toBeInTheDocument();
    expect(screen.getByText("Valid 10–15 digit phone required")).toBeInTheDocument();

    // Toggle to Hinglish
    await user.click(screen.getByRole("button", { name: "Toggle language" }));
    expect(screen.getByText("Gym Tak Ka Rasta")).toBeInTheDocument();
    expect(screen.getByText("Naam zaroori hai")).toBeInTheDocument();
    expect(screen.getByText("Sahi 10–15 digit phone number daalein")).toBeInTheDocument();
  });

  it("updates Goal Finder recommendations and adds all recommended programs to drawer", async () => {
    const user = userEvent.setup();
    render(<App />);

    const selects = screen.getAllByLabelText("Goal");
    await user.selectOptions(selects[0], "muscle_gain");

    await user.click(screen.getByRole("button", { name: "Add Recommended to Enquiry" }));

    const dialog = screen.getByRole("dialog", { name: /Your Enquiry/i });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).queryByRole("tooltip")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
    expect(within(dialog).getByText("Strength Training")).toBeInTheDocument();
    expect(within(dialog).getByText("Personal Training")).toBeInTheDocument();
    expect(within(dialog).getByText("Nutrition Guidance")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("protects Business Settings with Owner PIN, validates URLs, persists to localStorage, and generates WhatsApp link", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Business Settings" }));

    // Wrong PIN rejected
    const settingsDialog = screen.getByRole("dialog", { name: /Business Settings/i });
    const pinInput = within(settingsDialog).getByLabelText("Owner Verification Required");
    await user.type(pinInput, "9999");
    await user.click(within(settingsDialog).getByRole("button", { name: "Unlock Settings" }));
    expect(within(settingsDialog).getByRole("alert")).toHaveTextContent("Incorrect PIN");

    // Correct PIN unlocks
    await user.clear(pinInput);
    await user.type(pinInput, "1234");
    await user.click(within(settingsDialog).getByRole("button", { name: "Unlock Settings" }));

    await user.type(within(settingsDialog).getByLabelText("Gym / Brand Name"), "Titan Fit");
    await user.type(within(settingsDialog).getByLabelText("Gym Address"), "MG Road, Bengaluru");
    await user.type(within(settingsDialog).getByLabelText(/WhatsApp Number/i), "+91 98765 43210");
    await user.type(within(settingsDialog).getByLabelText(/Instagram link/i), "javascript:alert(1)");

    await user.click(within(settingsDialog).getByRole("button", { name: "Save Business Details" }));
    expect(within(settingsDialog).getByText("Enter a valid https:// or http:// URL")).toBeInTheDocument();

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("router.project-osrm.org")) {
        return {
          ok: true,
          json: async () => ({
            routes: [
              {
                distance: 4200,
                duration: 720,
                geometry: {
                  coordinates: [
                    [77.6408, 12.9784],
                    [77.6066, 12.9756],
                  ],
                },
              },
            ],
          }),
        } as Response;
      }
      if (url.includes("Indiranagar")) {
        return {
          ok: true,
          json: async () => [{ lat: "12.9784", lon: "77.6408" }],
        } as Response;
      }
      return {
        ok: true,
        json: async () => [{ lat: "12.9756", lon: "77.6066" }],
      } as Response;
    });

    // Fix URL and save
    const instaInput = within(settingsDialog).getByLabelText(/Instagram link/i);
    await user.clear(instaInput);
    await user.type(instaInput, "https://instagram.com/titanfit");
    await user.click(within(settingsDialog).getByRole("button", { name: "Save Business Details" }));

    await waitFor(() => {
      expect(within(settingsDialog).getByText("Saved — updated across the site")).toBeInTheDocument();
    });
    const brandHomeLink = screen.getByRole("link", { name: "Titan Fit home" });
    expect(brandHomeLink).toHaveTextContent("T");
    expect(brandHomeLink).not.toHaveTextContent("TRAIN STRONG");
    expect(window.localStorage.getItem("gym_premium_business_settings")).toContain("Titan Fit");

    // Close Settings modal before testing route map & Enquiry Drawer
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Business Settings/i })).not.toBeInTheDocument();
    });

    // Calculate live route & km on the Route Map Card
    await user.type(screen.getByPlaceholderText("Enter your area or tap GPS"), "Indiranagar, Bengaluru");
    await user.click(screen.getByRole("button", { name: "Show Route" }));

    await waitFor(() => {
      expect(screen.getByText("4.2 km")).toBeInTheDocument();
      expect(screen.getByText("12 min")).toBeInTheDocument();
    });

    const openMapLink = screen.getByRole("link", { name: "Open Full Map" });
    expect(openMapLink).toHaveAttribute(
      "href",
      "https://www.google.com/maps/dir/?api=1&origin=12.9784,77.6408&destination=12.9756,77.6066"
    );
    fetchSpy.mockRestore();

    // Synced WhatsApp link in Enquiry Drawer
    await user.click(screen.getByRole("button", { name: /^Enquiry/i }));
    const drawer = screen.getByRole("dialog", { name: /Your Enquiry/i });
    await user.type(within(drawer).getByPlaceholderText("Name"), "Aarav");
    await user.type(within(drawer).getByPlaceholderText("Phone"), "9876543210");
    await user.selectOptions(within(drawer).getByLabelText("Goal"), "fat_loss");
    await user.click(within(drawer).getByRole("button", { name: "Save & Prepare Enquiry" }));

    const waLink = within(drawer).getByRole("link", { name: "Send via WhatsApp" });
    expect(waLink).toHaveAttribute("href", expect.stringContaining("https://wa.me/919876543210?text="));
    expect(waLink).toHaveAttribute("href", expect.stringContaining("Aarav"));
  }, 15000);

  it("filters programs via accessible tabs and submits reviews with proper toast", async () => {
    const user = userEvent.setup();
    render(<App />);

    const cardioTab = screen.getByRole("tab", { name: "Cardio" });
    await user.click(cardioTab);
    expect(cardioTab).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("Cardio Zone")).toBeInTheDocument();
    await waitFor(() => {
      expect(within(panel).queryByText("Strength Training")).not.toBeInTheDocument();
    });

    // Submit review
    const reviewSection = document.getElementById("reviews")!;
    await user.type(within(reviewSection).getByLabelText("Name"), "Riya");
    await user.type(within(reviewSection).getByLabelText("Message"), "Super clean cardio zone!");
    await user.click(within(reviewSection).getByRole("button", { name: "Submit Review" }));

    expect(screen.getByRole("status")).toHaveTextContent("Review submitted — thank you!");
    expect(within(reviewSection).getByText("Riya")).toBeInTheDocument();
    expect(within(reviewSection).getByText("1 reviews")).toBeInTheDocument();
  });

  it("displays Purpose & Business Benefit hover card and translates it live on EN <-> हिंग्लिश toggle", async () => {
    const user = userEvent.setup();
    render(<App />);

    const sendBtn = screen.getByRole("button", { name: "Send Enquiry" });
    await user.hover(sendBtn);

    const tooltipEn = screen.getByRole("tooltip");
    expect(tooltipEn).toHaveTextContent("Purpose:");
    expect(tooltipEn).toHaveTextContent("Business Benefit:");
    expect(tooltipEn).toHaveTextContent("Validates details, saves the lead");

    await user.unhover(sendBtn);

    const toggleBtn = screen.getByRole("button", { name: "Toggle language" });
    await user.click(toggleBtn);
    await user.unhover(toggleBtn);

    const sendBtnHi = screen.getByRole("button", { name: "Enquiry Bhejo" });
    await user.hover(sendBtnHi);

    await waitFor(() => {
      const activeTooltips = screen
        .getAllByRole("tooltip")
        .filter((el) => !el.hasAttribute("inert"));
      expect(activeTooltips).toHaveLength(1);
      expect(activeTooltips[0]).toHaveTextContent("Purpose:");
      expect(activeTooltips[0]).toHaveTextContent("Business Benefit:");
      expect(activeTooltips[0]).toHaveTextContent("Details validate karke lead save karta hai");
    });
  });

  it("formats clean EN and Hinglish WhatsApp enquiry messages without clunky placeholders", async () => {
    const user = userEvent.setup();
    render(<App />);

    const visitSection = document.getElementById("visit")!;
    await user.type(within(visitSection).getByLabelText("Name"), "SKYNT");
    await user.type(within(visitSection).getByLabelText("Phone"), "+916306882476");
    await user.selectOptions(within(visitSection).getByLabelText("Goal"), "general");
    await user.click(within(visitSection).getByRole("button", { name: "Send Enquiry" }));

    await waitFor(() => {
      expect(visitSection).toHaveTextContent("Hello GYM Team,");
      expect(visitSection).toHaveTextContent("I would like to enquire about joining your gym.");
      expect(visitSection).toHaveTextContent("*Name:* SKYNT");
      expect(visitSection).toHaveTextContent("*Phone:* +916306882476");
      expect(visitSection).toHaveTextContent("*Fitness Goal:* General Fitness");
    });
    expect(visitSection).not.toHaveTextContent("General enquiry");
    expect(visitSection).not.toHaveTextContent("Preferred time: —");

    await user.click(screen.getByRole("button", { name: "Toggle language" }));

    await waitFor(() => {
      expect(visitSection).toHaveTextContent("Mujhe aapke gym join karne ke baare me jaankari chahiye.");
      expect(visitSection).toHaveTextContent("*Naam:* SKYNT");
      expect(visitSection).toHaveTextContent("*Goal:* General Fitness");
    });
    expect(visitSection).not.toHaveTextContent("Preferred Time:");
  });
});
