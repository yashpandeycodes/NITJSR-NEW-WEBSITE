export type PublishStatus = "Published" | "Draft";

export type DirectoryStatus = "Published" | "Draft" | "Archived";

export type DepartmentAdminRole =
  | "HOD"
  | "Department Admin"
  | "Faculty Coordinator";

export interface DepartmentAdminAccess {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  role: DepartmentAdminRole;
  status: "Active" | "Revoked";
}

export interface DepartmentDirectoryEntry {
  id: string;
  name: string;
  shortCode: string;
  slug: string;
  category: DepartmentCategory;
  establishedYear: string;
  status: DirectoryStatus;
  admins: DepartmentAdminAccess[];
}

export interface AdminAccessLog {
  id: string;
  timestamp: string;
  actor: string;
  departmentCode: string;
  action: string;
  details: string;
}

export type DepartmentCategory = "Engineering" | "Science" | "Humanities";

export type DegreeLevel =
  | "B.Tech"
  | "M.Tech"
  | "Dual Degree"
  | "MCA"
  | "M.Sc"
  | "Ph.D.";

export type AlumniDegree =
  | "B.Tech"
  | "M.Tech"
  | "MCA"
  | "M.Sc"
  | "Ph.D."
  | "B.E./B.Sc. Engg.";

export type FacultyType =
  | "Regular"
  | "Adjunct"
  | "Visiting"
  | "Emeritus"
  | "Former";

export type ScholarProgram = "Ph.D." | "M.Tech";

export type ScholarStatus = "Ongoing" | "Awarded";

export type LabCategory = "UG Teaching Lab" | "PG / Research Lab";

export type NoticeCategory = "Notice" | "Event" | "Seminar" | "Recruitment";

export type GalleryCategory = "Student Achievement" | "Faculty Award" | "Event";

export type CareerTrack =
  | "Industry"
  | "Higher Studies"
  | "Academia"
  | "Entrepreneurship"
  | "Govt/PSU";

export type AccreditingBody = "NBA" | "NAAC";

export type OutcomeKind = "PEO" | "PO" | "PSO";

export type DepartmentTabId =
  | "overview"
  | "vision"
  | "academics"
  | "labs"
  | "people"
  | "notices"
  | "research"
  | "alumni";

export interface UploadedFile {
  name: string;
  url: string;
  size?: string;
}

/* Tab 1: Overview & HOD */
export interface DepartmentOverview {
  name: string;
  shortCode: string;
  slug: string;
  category: DepartmentCategory;
  establishedYear: string;
  status: PublishStatus;
  heroBanner: UploadedFile | null;
  logo: UploadedFile | null;
  shortIntro: string;
  about: string;
  history: string;
  hodFacultyId: string;
  hodMessage: string;
  officeEmail: string;
  officePhone: string;
  fax: string;
  buildingAddress: string;
}

/* Tab 2: Vision, Mission & NBA */
export interface MissionItem {
  id: string;
  code: string;
  statement: string;
}

export interface ProgramOutcomeItem {
  id: string;
  kind: OutcomeKind;
  program: string;
  code: string;
  statement: string;
}

export interface AccreditationRecord {
  id: string;
  programName: string;
  body: AccreditingBody;
  status: "Accredited" | "In Progress" | "Expired";
  validityPeriod: string;
  remarks?: string;
}

export interface VisionMissionData {
  vision: string;
  missions: MissionItem[];
  outcomes: ProgramOutcomeItem[];
  accreditations: AccreditationRecord[];
}

/* Tab 3: Academics & Syllabus */
export interface ProgramOffered {
  id: string;
  degreeLevel: DegreeLevel;
  title: string;
  specialization: string;
  duration: string;
  sanctionedIntake: number;
  admissionThrough: string;
  overview: string;
}

export type SubjectNature = "Theory" | "Laboratory" | "Sessional";

export interface SyllabusModule {
  id: string;
  title: string;
  topics: string;
  hours: number;
}

export interface CourseDetails {
  modules: SyllabusModule[];
  objectives: string[];
  outcomes: string[];
  essentialReadings: string[];
  supplementaryReadings: string[];
}

export interface CourseItem {
  id: string;
  semester: number;
  code: string;
  title: string;
  ltp: string;
  credits: number;
  subjectNature: SubjectNature;
  type: "Core" | "Elective";
  coordinator: string;
  details: CourseDetails;
}

export interface SyllabusRecord {
  id: string;
  batch: string;
  program: string;
  pdfFile: UploadedFile | null;
  courses: CourseItem[];
}

export interface AcademicsData {
  programs: ProgramOffered[];
  syllabi: SyllabusRecord[];
}

/* Tab 4: Labs & Facilities */
export interface LabRecord {
  id: string;
  name: string;
  roomNumber: string;
  category: LabCategory;
  facultyInChargeId: string;
  technicianName: string;
  description: string;
  majorExperiments: string;
  equipmentList: string[];
  equipmentPdf: UploadedFile | null;
  photos: UploadedFile[];
}

/* Tab 5: People */
export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  email: string;
  phone: string;
  specialization: string;
  type: FacultyType;
  displayOrder: number;
  photoUrl?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  designation: string;
  email: string;
  phone: string;
  assignedLocation: string;
  photo: UploadedFile | null;
}

export interface ResearchScholar {
  id: string;
  name: string;
  rollNo: string;
  program: ScholarProgram;
  researchArea: string;
  supervisorName: string;
  joiningYear: string;
  status: ScholarStatus;
  email: string;
  photo: UploadedFile | null;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  designation: string;
}

export interface CommitteeRecord {
  id: string;
  name: string;
  term: string;
  description?: string;
  members: CommitteeMember[];
}

export interface PeopleData {
  faculty: FacultyMember[];
  staff: StaffMember[];
  scholars: ResearchScholar[];
  committees: CommitteeRecord[];
}

/* Tab 6: Notices & Timetables */
export interface NoticeItem {
  id: string;
  title: string;
  category: NoticeCategory;
  publishDate: string;
  expiryDate: string;
  attachmentType: "pdf" | "link" | "none";
  pdfFile: UploadedFile | null;
  externalLink: string;
  isNew: boolean;
  isPinned: boolean;
}

export interface TimetableItem {
  id: string;
  title: string;
  session: string;
  programYear: string;
  pdfFile: UploadedFile | null;
  isActive: boolean;
}

export interface NoticesData {
  notices: NoticeItem[];
  timetables: TimetableItem[];
}

/* Tab 7: Research, Clubs & Gallery */
export interface ThrustArea {
  id: string;
  title: string;
  description: string;
}

export type ProjectType = "Sponsored" | "Consultancy";

export type ProjectStatus = "Ongoing" | "Completed";

export interface ResearchProject {
  id: string;
  title: string;
  type: ProjectType;
  agency: string;
  pi: string;
  coPis?: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  source: "Synced from Faculty" | "Department Entry";
}

export interface DepartmentStats {
  manualOverride: boolean;
  ugStudentsCount: number;
  pgStudentsCount: number;
  doctoralStudentsCount: number;
  facultyCount: number;
  publicationsCount: number;
  patentsCount: number;
  sponsoredProjectsCount: number;
  consultancyProjectsCount: number;
}

export interface ClubRecord {
  id: string;
  name: string;
  logo: UploadedFile | null;
  facultyAdvisor: string;
  description: string;
  socialLink: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  date: string;
  category: GalleryCategory;
  description: string;
  image: UploadedFile | null;
}

export interface ResearchData {
  thrustAreas: ThrustArea[];
  stats: DepartmentStats;
  autoStats: {
    ugStudentsCount: number;
    pgStudentsCount: number;
    publicationsCount: number;
    patentsCount: number;
  };
  projects: ResearchProject[];
  clubs: ClubRecord[];
  gallery: GalleryItem[];
}

/* Tab 8: Alumni Network */
export interface AlumniRecord {
  id: string;
  fullName: string;
  photo: UploadedFile | null;
  degree: AlumniDegree;
  graduationYear: string;
  rollNo: string;
  careerTrack: CareerTrack;
  currentRole: string;
  currentOrganization: string;
  currentLocation: string;
  previousOrganizations: string[];
  bio: string;
  linkedInUrl: string;
  scholarUrl: string;
  email: string;
  phone: string;
  showContactPublicly: boolean;
  isNotable: boolean;
  displayOrder: number;
  status: PublishStatus;
}

export interface AlumniTestimonial {
  id: string;
  alumnusName: string;
  batch: string;
  quote: string;
  date: string;
  showOnDepartmentPage: boolean;
}

export interface PendingAlumniUpdate {
  id: string;
  alumniId: string;
  alumnusName: string;
  batch: string;
  submittedDate: string;
  oldRole: string;
  newRole: string;
  oldOrganization: string;
  newOrganization: string;
  oldLocation: string;
  newLocation: string;
  note?: string;
}

export interface AlumniData {
  directory: AlumniRecord[];
  testimonials: AlumniTestimonial[];
  pendingUpdates: PendingAlumniUpdate[];
}

export interface DepartmentState {
  overview: DepartmentOverview;
  visionMission: VisionMissionData;
  academics: AcademicsData;
  labs: LabRecord[];
  people: PeopleData;
  notices: NoticesData;
  research: ResearchData;
  alumni: AlumniData;
}
