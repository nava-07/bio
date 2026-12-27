import mongoose from 'mongoose';

const settingSchema = mongoose.Schema(
  {
    name: { type: String, required: true, default: '' },
    heroText: { type: String, default: '' },
    aboutText: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    contactAddress: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },

    // About Me Dynamic Fields
    yearsExp: { type: String, default: '' },
    projectsCount: { type: String, default: '' },
    achievementsCount: { type: String, default: '' },
    frontendSkills: { type: String, default: '' },
    backendSkills: { type: String, default: '' },
    databaseSkills: { type: String, default: '' },
    designSkills: { type: String, default: '' },

    // Sticky Note Fields
    stickyNoteEnabled: { type: Boolean, default: false },
    stickyNoteText: { type: String, default: '' },

    // Section Titles and Descriptions
    aboutTitle: { type: String, default: '' },
    aboutDescription: { type: String, default: '' },
    skillsTitle: { type: String, default: '' },
    skillsDescription: { type: String, default: '' },
    projectsTitle: { type: String, default: '' },
    projectsDescription: { type: String, default: '' },
    educationTitle: { type: String, default: '' },
    educationDescription: { type: String, default: '' },
    experienceTitle: { type: String, default: '' },
    experienceDescription: { type: String, default: '' },
    servicesTitle: { type: String, default: '' },
    servicesDescription: { type: String, default: '' },
    contactTitle: { type: String, default: '' },
    contactDescription: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model('Setting', settingSchema);
export default Setting;
