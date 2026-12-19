export interface TeamMemberProfile {
  id: string;
  name: string;
  role: string;
  qualification: string;
  photo: string;
  photoWebp: string;
  alt: string;
  initials: string;
  linkedin?: string;
}

export const TEAM_MEMBERS_DATA: TeamMemberProfile[] = [
  {
    id: "saad-nadaf",
    name: "Ar. Saad Nadaf",
    role: "Founder",
    qualification: "B.Arch, DCE",
    photo: "/images/team/saad.jpg",
    photoWebp: "/images/team/saad.webp",
    alt: "Ar. Saad Nadaf, Founder of SUNSHINE INFRA",
    initials: "SN",
    linkedin: "",
  },
  {
    id: "mehvish-nadaf",
    name: "Ar. Mehvish Nadaf",
    role: "Co-Founder",
    qualification: "B.Arch",
    photo: "/images/team/mehvish.jpg",
    photoWebp: "/images/team/mehvish.webp",
    alt: "Ar. Mehvish Nadaf, Co-Founder of SUNSHINE INFRA",
    initials: "MN",
    linkedin: "",
  },
  {
    id: "namira-tamboli",
    name: "Er. Namira Tamboli",
    role: "Design Engineer",
    qualification: "B.Arch, Landscape & Design Engineer, B.Tech (Civil)",
    photo: "/images/team/namira.jpg",
    photoWebp: "/images/team/namira.webp",
    alt: "Er. Namira Tamboli, Design Engineer of SUNSHINE INFRA",
    initials: "NT",
    linkedin: "",
  },
];
