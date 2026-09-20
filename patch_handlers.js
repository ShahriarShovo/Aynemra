const fs = require('fs');
let code = fs.readFileSync('E:/cvbuilder/app/builder/template-3/components/ResumeCanvas.tsx', 'utf8');

// 1. handleAddSectionFromModal
code = code.replace(
  /} else if \(type === 'industryExpertise' && \(\!data.industryExpertise \|\| data.industryExpertise.length === 0\)\) \{\s*up\(\{ industryExpertise: \[\{ id: nanoid\(\), label: '', level: 0.5 \}\] \}\);\s*\}/,
  \} else if (type === 'industryExpertise' && (!data.industryExpertise || data.industryExpertise.length === 0)) {
      up({ industryExpertise: [{ id: nanoid(), label: '', level: 0.5 }] });
    } else if (type === 'volunteering' && (!data.volunteering || data.volunteering.length === 0)) {
      up({ volunteering: [{ id: nanoid(), organization: 'Organization', title: 'Role', datePeriod: 'Date', description: 'Description' }] });
    } else if (type === 'interests' && (!data.interests || data.interests.length === 0)) {
      up({ interests: [{ id: nanoid(), icon: '?', text: 'Interest details' }] });
    } else if (type === 'myTime' && (!data.myTime || data.myTime.length === 0)) {
      up({ myTime: Array.from({ length: 6 }).map(() => ({ id: nanoid(), label: 'Activity / Initiative' })) });
    }\
);

// 2. getSectionLabel
code = code.replace(
  /industryExpertise: 'Industry Expertise',\s*\};/,
  \industryExpertise: 'Industry Expertise',
      volunteering: 'Volunteering',
      interests: 'Interests',
      myTime: 'My Time',
    };\
);

// 3. addEntryForSection
code = code.replace(
  /case 'industryExpertise':\s*up\(\{ industryExpertise: \[\.\.\.\(data\.industryExpertise \|\| \[\]\), \{ id: nanoid\(\), label: '', level: 0\.5 \}\] \}\);\s*break;\s*default:/,
  \case 'industryExpertise':
        up({ industryExpertise: [...(data.industryExpertise || []), { id: nanoid(), label: '', level: 0.5 }] });
        break;
      case 'volunteering':
        up({ volunteering: [...(data.volunteering || []), { id: nanoid(), organization: 'Organization', title: 'Role', datePeriod: 'Date', description: 'Description' }] });
        break;
      case 'interests':
        up({ interests: [...(data.interests || []), { id: nanoid(), icon: '?', text: 'Interest details' }] });
        break;
      case 'myTime':
        up({ myTime: [...(data.myTime || []), { id: nanoid(), label: 'Activity / Initiative' }] });
        break;
      default:\
);

// 4. standardSectionIds
code = code.replace(
  /const standardSectionIds = \['header', 'summary', 'experience', 'education', 'keyAchievements', 'skills', 'certification', 'projects', 'languages', 'strengths', 'industryExpertise'\];/,
  \const standardSectionIds = ['header', 'summary', 'experience', 'education', 'keyAchievements', 'skills', 'certification', 'projects', 'languages', 'strengths', 'industryExpertise', 'volunteering', 'interests', 'myTime'];\
);

// 5. renderers
code = code.replace(
  /industryExpertise: renderIndustryExpertise,\s*\};/,
  \industryExpertise: renderIndustryExpertise,
    volunteering: renderVolunteering,
    interests: renderInterests,
    myTime: renderMyTime,
  };\
);

fs.writeFileSync('E:/cvbuilder/app/builder/template-3/components/ResumeCanvas.tsx', code);
console.log('Fixed ResumeCanvas handlers perfectly!');
