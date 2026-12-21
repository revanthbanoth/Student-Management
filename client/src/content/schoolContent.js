// Single content file for Campus Nexus School Website & Portal.
// IMPORTANT: Entries marked [SAMPLE] are placeholders — replace them with your real school details and photos before launch.
import campusImg from '../assets/school/campus.jpg';
import libraryImg from '../assets/school/library.jpg';
import scienceLabImg from '../assets/school/science-lab.jpg';
import sportsImg from '../assets/school/sports.jpg';
import artsImg from '../assets/school/arts.jpg';
import eventsImg from '../assets/school/events.jpg';

export const schoolContent = {
  isSample: true,
  name: 'Campus Nexus High School', // [SAMPLE]
  shortName: 'Campus Nexus',
  tagline: 'A calm, welcoming school where every student is known.', // [SAMPLE]
  academicYear: '2026–2027',
  admissionsNotice: 'Admissions enquiry open for 2026–2027', // [SAMPLE]
  phone: '+91 40 0000 0000', // [SAMPLE]
  email: 'admissions@example-school.edu', // [SAMPLE]
  address: 'Campus Road, City – 500001', // [SAMPLE]
  mapUrl: 'https://maps.google.com/?q=Campus+Road', // [SAMPLE]
  officeHours: 'Monday to Saturday, 8:30 AM – 3:30 PM', // [SAMPLE]

  hero: {
    eyebrow: 'Academic Year 2026–2027',
    headlineLine1: 'Where every child',
    headlineLine2: 'is known by',
    headlineHighlight: 'name',
    subtitle:
      'Explore our school curriculum, daily schedule, campus activities, and upcoming calendar — or sign in to the school portal.', // [SAMPLE]
    primaryCta: 'Admissions',
    secondaryCta: 'Portal Login',
    photos: [
      { src: campusImg, alt: 'Main school building exterior with courtyard and trees', label: 'Main Campus Building [SAMPLE reference photo]' },
      { src: libraryImg, alt: 'Sunlit school library and wooden reading room', label: 'Library & Reading Room [SAMPLE reference photo]' },
      { src: scienceLabImg, alt: 'Clean school science laboratory with benches and microscopes', label: 'Science Laboratory [SAMPLE reference photo]' }
    ]
  },

  notices: [
    'Admissions enquiry open for Academic Year 2026–2027 — contact the school office.', // [SAMPLE]
    'Portal accounts for students, teachers, and office staff are active online.', // [SAMPLE]
    'Office hours: Monday to Saturday, 8:30 AM – 3:30 PM.' // [SAMPLE]
  ],

  about: {
    heading: 'About Our School',
    paragraphs: [
      '[SAMPLE] Write a short paragraph introducing your school — when it opened, the grades you offer, and what matters most in your classrooms.',
      '[SAMPLE] Describe how teachers, families, and students work together throughout the year across academics, sports, and community activities.'
    ],
    principalMessage: {
      heading: 'A Note from the Principal',
      quote:
        '[SAMPLE] Replace this space with a real welcome message from your school principal explaining the values and daily habits you encourage in students.',
      author: 'Principal Name [Replace before launch]',
      role: 'Principal',
      photo: libraryImg // [SAMPLE reference photo] Replace with a real photo of your principal before launch
    }
  },

  // [SAMPLE] Replace with your actual school counts before launch.
  numbers: [
    { value: 0, suffix: '', label: 'Students Enrolled (set real number)' },
    { value: 0, suffix: '', label: 'Teachers & Staff (set real number)' },
    { value: 0, suffix: '', label: 'Classrooms & Sections (set real number)' },
    { value: 0, suffix: '', label: 'Years Serving Families (set real number)' }
  ],

  academics: [
    {
      id: 'primary',
      label: 'Primary School',
      grades: 'Grades 1–5',
      summary: '[SAMPLE] Building strong foundations in reading, writing, numeracy, curiosity, and kindness.',
      highlights: ['Languages & Reading', 'Foundational Mathematics', 'Environmental Studies', 'Art, Music & Play']
    },
    {
      id: 'middle',
      label: 'Middle School',
      grades: 'Grades 6–8',
      summary: '[SAMPLE] Encouraging independent thinking, steady study habits, and hands-on projects.',
      highlights: ['Mathematics & Reasoning', 'Integrated Sciences', 'Social Studies', 'Computer Fundamentals']
    },
    {
      id: 'high',
      label: 'High School',
      grades: 'Grades 9–10',
      summary: '[SAMPLE] Focused preparation for board examinations alongside balanced sports and club life.',
      highlights: ['Physics, Chemistry & Biology', 'Algebra & Geometry', 'Languages & Literature', 'Exam Readiness & Mentoring']
    }
  ],

  dayTimeline: [
    { time: '8:30 AM', title: 'Morning Assembly', detail: 'Attendance, announcements, and a calm start to the day.' },
    { time: '9:00 AM', title: 'Core Lessons (Periods 1–3)', detail: 'Languages, mathematics, and science sessions.' },
    { time: '11:15 AM', title: 'Short Break', detail: 'Refreshments and time outdoors with classmates.' },
    { time: '11:35 AM', title: 'Afternoon Classes (Periods 4–5)', detail: 'Social studies, labs, and guided practice.' },
    { time: '1:10 PM', title: 'Lunch Break', detail: 'Shared lunch hour in the dining area and courtyard.' },
    { time: '1:50 PM', title: 'Period 6 & Activities', detail: 'Sports, library, arts, or homework review.' },
    { time: '3:00 PM', title: 'Home Time', detail: 'Safe dispersal with class teachers and school staff.' }
  ],

  // [SAMPLE] Reference school photos — replace with your real school photography before launch.
  gallery: [
    { id: 'g1', category: 'sports', title: 'School Playground & Athletics', alt: 'School sports field and running track', src: sportsImg },
    { id: 'g2', category: 'science', title: 'Science Lab Practical Session', alt: 'School science laboratory benches and microscopes', src: scienceLabImg },
    { id: 'g3', category: 'arts', title: 'Art & Craft Classroom', alt: 'Art classroom with wooden easels and watercolor supplies', src: artsImg },
    { id: 'g4', category: 'events', title: 'Annual Day Gathering', alt: 'School auditorium opening onto a wooden courtyard stage', src: eventsImg },
    { id: 'g5', category: 'sports', title: 'Campus Courtyard & Walkways', alt: 'School campus courtyard with green lawns and walkways', src: campusImg },
    { id: 'g6', category: 'science', title: 'Library & Reading Room', alt: 'Quiet school library with tall arched windows', src: libraryImg }
  ],

  events: [
    { dateLabel: 'TBD', title: 'Parent–Teacher Meeting [SAMPLE]', detail: 'Replace with your upcoming PTM date and timing.' },
    { dateLabel: 'TBD', title: 'Term Examination Schedule [SAMPLE]', detail: 'Dates are also published inside the school portal.' },
    { dateLabel: 'TBD', title: 'Annual Sports & Cultural Day [SAMPLE]', detail: 'Replace with your real school calendar events.' }
  ],

  // Kept EMPTY on purpose — these sections stay hidden until you add real achievements and real parent quotes.
  achievements: [],
  parentVoices: [],

  admissionsSteps: [
    { step: '01', title: 'Enquiry', detail: 'Call or email the school office with your child’s name and grade.' },
    { step: '02', title: 'Campus Visit', detail: 'Meet the admissions desk and walk through our classrooms.' },
    { step: '03', title: 'Documents & Form', detail: 'Submit the completed form along with birth certificate and previous records.' },
    { step: '04', title: 'Welcome & Portal Setup', detail: 'Receive class section details and student portal login credentials.' }
  ]
};
