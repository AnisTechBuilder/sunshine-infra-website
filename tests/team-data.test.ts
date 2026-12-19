import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TEAM_MEMBERS_DATA } from "@/data/team";

describe("Team data array (Task 1)", () => {
  it("contains exact studio members, roles, qualifications, and blank linkedin field", () => {
    expect(TEAM_MEMBERS_DATA).toHaveLength(3);

    expect(TEAM_MEMBERS_DATA[0]).toMatchObject({
      name: "Ar. Saad Nadaf",
      role: "Founder",
      qualification: "B.Arch, DCE",
      alt: "Ar. Saad Nadaf, Founder of SUNSHINE INFRA",
      linkedin: "",
    });
    expect(TEAM_MEMBERS_DATA[1]).toMatchObject({
      name: "Ar. Mehvish Nadaf",
      role: "Co-Founder",
      qualification: "B.Arch",
      alt: "Ar. Mehvish Nadaf, Co-Founder of SUNSHINE INFRA",
      linkedin: "",
    });
    expect(TEAM_MEMBERS_DATA[2]).toMatchObject({
      name: "Er. Namira Tamboli",
      role: "Design Engineer",
      qualification: "B.Arch, Landscape & Design Engineer, B.Tech (Civil)",
      alt: "Er. Namira Tamboli, Design Engineer of SUNSHINE INFRA",
      linkedin: "",
    });
  });

  it("has both optimized WebP and JPG fallback assets on disk in public/images/team", () => {
    for (const member of TEAM_MEMBERS_DATA) {
      const jpgPath = path.join(process.cwd(), "public", member.photo.replace(/^\//, ""));
      const webpPath = path.join(process.cwd(), "public", member.photoWebp.replace(/^\//, ""));
      expect(fs.existsSync(jpgPath)).toBe(true);
      expect(fs.existsSync(webpPath)).toBe(true);
    }
  });
});
