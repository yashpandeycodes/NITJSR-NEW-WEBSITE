import type { DepartmentState, DepartmentTabId } from "@/types/department";

export interface DepartmentReadinessSection {
  id: DepartmentTabId;
  label: string;
  required: boolean;
  complete: boolean;
  missing: string[];
}

export interface DepartmentReadiness {
  sections: DepartmentReadinessSection[];
  completedCoreSections: number;
  totalCoreSections: number;
  percentage: number;
  optionalSectionsWithContent: number;
  totalOptionalSections: number;
  missingCoreItems: Array<{
    sectionId: DepartmentTabId;
    sectionLabel: string;
    message: string;
  }>;
}

export function getDepartmentReadiness(
  data: DepartmentState
): DepartmentReadiness {
  const currentHodExists = data.people.faculty.some(
    (faculty) => faculty.id === data.overview.hodFacultyId
  );

  const sections: DepartmentReadinessSection[] = [
    {
      id: "overview",
      label: "Department overview",
      required: true,
      complete: Boolean(
        data.overview.name.trim() &&
          data.overview.shortCode.trim() &&
          data.overview.slug.trim() &&
          data.overview.establishedYear.trim() &&
          data.overview.shortIntro.trim() &&
          data.overview.about.trim() &&
          data.overview.officeEmail.trim() &&
          data.overview.buildingAddress.trim() &&
          currentHodExists
      ),
      missing: [
        !data.overview.name.trim() && "Add a department name",
        !data.overview.shortCode.trim() && "Add a department code",
        !data.overview.slug.trim() && "Add a URL slug",
        !data.overview.establishedYear.trim() && "Add the established year",
        !data.overview.shortIntro.trim() && "Add a short introduction",
        !data.overview.about.trim() && "Add department details",
        !data.overview.officeEmail.trim() && "Add an office email",
        !data.overview.buildingAddress.trim() && "Add an office address",
        !currentHodExists && "Assign a current HOD",
      ].filter((item): item is string => Boolean(item)),
    },
    {
      id: "vision",
      label: "Vision & mission",
      required: true,
      complete: Boolean(
        data.visionMission.vision.trim() &&
          data.visionMission.missions.some((mission) =>
            mission.statement.trim()
          )
      ),
      missing: [
        !data.visionMission.vision.trim() && "Add a vision statement",
        !data.visionMission.missions.some((mission) =>
          mission.statement.trim()
        ) && "Add at least one mission",
      ].filter((item): item is string => Boolean(item)),
    },
    {
      id: "academics",
      label: "Academics & syllabus",
      required: true,
      complete:
        data.academics.programs.length > 0 &&
        data.academics.syllabi.length > 0,
      missing: [
        data.academics.programs.length === 0 && "Add an academic program",
        data.academics.syllabi.length === 0 && "Add a syllabus",
      ].filter((item): item is string => Boolean(item)),
    },
    {
      id: "people",
      label: "Faculty directory",
      required: true,
      complete: data.people.faculty.length > 0,
      missing:
        data.people.faculty.length === 0 ? ["Add at least one faculty member"] : [],
    },
    {
      id: "labs",
      label: "Labs & facilities",
      required: false,
      complete: data.labs.length > 0,
      missing: data.labs.length === 0 ? ["Add a lab or facility"] : [],
    },
    {
      id: "notices",
      label: "Notices & timetables",
      required: false,
      complete:
        data.notices.notices.length > 0 || data.notices.timetables.length > 0,
      missing:
        data.notices.notices.length === 0 &&
        data.notices.timetables.length === 0
          ? ["Add a notice or timetable"]
          : [],
    },
    {
      id: "research",
      label: "Research & gallery",
      required: false,
      complete:
        data.research.thrustAreas.length > 0 ||
        data.research.projects.length > 0 ||
        data.research.clubs.length > 0 ||
        data.research.gallery.length > 0,
      missing:
        data.research.thrustAreas.length === 0 &&
        data.research.projects.length === 0 &&
        data.research.clubs.length === 0 &&
        data.research.gallery.length === 0
          ? ["Add a research area, project, club, or gallery item"]
          : [],
    },
    {
      id: "alumni",
      label: "Alumni network",
      required: false,
      complete: data.alumni.directory.length > 0,
      missing:
        data.alumni.directory.length === 0 ? ["Add an alumni profile"] : [],
    },
  ];

  const coreSections = sections.filter((section) => section.required);
  const optionalSections = sections.filter((section) => !section.required);
  const completedCoreSections = coreSections.filter(
    (section) => section.complete
  ).length;

  return {
    sections,
    completedCoreSections,
    totalCoreSections: coreSections.length,
    percentage: Math.round(
      (completedCoreSections / coreSections.length) * 100
    ),
    optionalSectionsWithContent: optionalSections.filter(
      (section) => section.complete
    ).length,
    totalOptionalSections: optionalSections.length,
    missingCoreItems: coreSections.flatMap((section) =>
      section.missing.map((message) => ({
        sectionId: section.id,
        sectionLabel: section.label,
        message,
      }))
    ),
  };
}
